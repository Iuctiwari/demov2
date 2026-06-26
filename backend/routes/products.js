const express = require('express');
const slugify = require('slugify');
const db = require('../db');
const { protect } = require('../middleware/auth');

const router = express.Router();

let ensureSchemaPromise = null;

function safePathname(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';

  if (/^https?:\/\//i.test(raw)) {
    try {
      return new URL(raw).pathname || '';
    } catch (_) {
      return '';
    }
  }

  return raw.startsWith('/') ? raw : `/${raw}`;
}

function uploadLookupKey(value) {
  const pathname = safePathname(value);
  if (!pathname) return '';
  return pathname
    .replace(/^\/+/, '/')
    .replace(/^\/public\/uploads\//i, '/uploads/')
    .replace(/^\/api\/uploads\//i, '/uploads/')
    .replace(/^\/uploads\//i, '/uploads/');
}

function isUploadReference(value) {
  return /^\/uploads\//i.test(uploadLookupKey(value));
}

function extractStoredName(value) {
  const normalized = uploadLookupKey(value);
  if (!normalized) return '';
  return normalized.split('/').pop() || '';
}

function safeJSON(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch (_) {
    return fallback;
  }
}

function normalizeList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || '').trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    const parsed = safeJSON(value, null);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => String(item || '').trim()).filter(Boolean);
    }

    return value
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

async function ensureProductSchema() {
  if (ensureSchemaPromise) return ensureSchemaPromise;

  ensureSchemaPromise = (async () => {
    const [productColumns] = await db.query(
      `SELECT COLUMN_NAME
       FROM INFORMATION_SCHEMA.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products'`
    );

    const names = new Set(productColumns.map((column) => column.COLUMN_NAME));

    if (!names.has('subcategory_id')) {
      await db.query('ALTER TABLE products ADD COLUMN subcategory_id INT NULL AFTER category_id');
    }

    if (!names.has('variations')) {
      await db.query('ALTER TABLE products ADD COLUMN variations LONGTEXT NULL AFTER specifications');
    }

    if (!names.has('price')) {
      await db.query('ALTER TABLE products ADD COLUMN price VARCHAR(120) NULL AFTER sku');
    }

    if (!names.has('size_option')) {
      await db.query('ALTER TABLE products ADD COLUMN size_option VARCHAR(255) NULL AFTER price');
    }

    if (!names.has('weight_option')) {
      await db.query('ALTER TABLE products ADD COLUMN weight_option VARCHAR(255) NULL AFTER size_option');
    }
  })().catch((error) => {
    ensureSchemaPromise = null;
    throw error;
  });

  return ensureSchemaPromise;
}

function parseProduct(product) {
  if (!product) return product;
  product.specifications = safeJSON(product.specifications, {});
  product.features = safeJSON(product.features, []);
  product.applications = safeJSON(product.applications, []);
  product.variations = normalizeList(product.variations);
  return product;
}

async function attachImages(products) {
  if (!products.length) return products;

  const productIds = products.map((product) => product.id);
  const placeholders = productIds.map(() => '?').join(',');
  const [allImages] = await db.query(
    `SELECT * FROM product_images WHERE product_id IN (${placeholders}) ORDER BY product_id ASC, is_primary DESC, sort_order ASC, id ASC`,
    productIds
  );

  const imagesByProduct = allImages.reduce((acc, image) => {
    if (!acc[image.product_id]) acc[image.product_id] = [];
    acc[image.product_id].push(image);
    return acc;
  }, {});

  const rawRefs = new Set();
  products.forEach((product) => {
    if (product?.featured_image) rawRefs.add(product.featured_image);
  });
  allImages.forEach((image) => {
    if (image?.image_url) rawRefs.add(image.image_url);
  });

  const uploadPaths = [...rawRefs]
    .map((value) => uploadLookupKey(value))
    .filter(Boolean)
    .filter((value) => /^\/uploads\//i.test(value));

  let mediaMap = new Map();
  if (uploadPaths.length) {
    const storedNames = [...new Set(uploadPaths.map((value) => extractStoredName(value)).filter(Boolean))];
    if (storedNames.length) {
      const placeholders = storedNames.map(() => '?').join(',');
      const [mediaRows] = await db.query(
        `SELECT file_path, file_url, stored_name
         FROM media
         WHERE stored_name IN (${placeholders})`,
        storedNames
      );

      mediaMap = mediaRows.reduce((acc, media) => {
        const keys = [media.file_path, media.file_url, media.stored_name]
          .map((value) => String(value || '').trim())
          .filter(Boolean);
        keys.forEach((key) => {
          acc.set(key, media.file_url || media.file_path || key);
          acc.set(uploadLookupKey(key), media.file_url || media.file_path || key);
          acc.set(extractStoredName(key), media.file_url || media.file_path || key);
        });
        return acc;
      }, new Map());
    }
  }

  function resolveMediaUrl(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw) && !isUploadReference(raw)) return raw;

    const candidates = [
      raw,
      uploadLookupKey(raw),
      extractStoredName(raw)
    ].filter(Boolean);

    for (const candidate of candidates) {
      if (mediaMap.has(candidate)) return mediaMap.get(candidate);
    }

    return raw;
  }

  products.forEach((product) => {
    product.featured_image = resolveMediaUrl(product.featured_image);
    product.images = (imagesByProduct[product.id] || []).map((image) => ({
      ...image,
      image_url: resolveMediaUrl(image.image_url)
    }));
    parseProduct(product);
  });

  return products;
}

function baseSelect() {
  return `SELECT
      p.*,
      pc.name AS category_name,
      pc.slug AS category_slug,
      sc.name AS subcategory_name,
      sc.slug AS subcategory_slug
    FROM products p
    LEFT JOIN product_categories pc ON p.category_id = pc.id
    LEFT JOIN product_categories sc ON p.subcategory_id = sc.id`;
}

router.get('/', async (req, res) => {
  try {
    await ensureProductSchema();

    const { category, featured, status, search, limit, subcategory } = req.query;
    let query = `${baseSelect()} WHERE 1=1`;
    const params = [];

    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    } else {
      query += " AND p.status = 'active'";
    }

    if (featured) {
      query += ' AND p.is_featured = 1';
    }

    if (category) {
      query += ' AND pc.slug = ?';
      params.push(category);
    }

    if (subcategory) {
      query += ' AND sc.slug = ?';
      params.push(subcategory);
    }

    if (search) {
      query += ' AND (p.name LIKE ? OR p.short_desc LIKE ? OR p.sku LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY p.sort_order ASC, p.created_at DESC';

    const parsedLimit = Number.parseInt(limit, 10);
    if (Number.isFinite(parsedLimit) && parsedLimit > 0) {
      query += ' LIMIT ?';
      params.push(parsedLimit);
    }

    const [products] = await db.query(query, params);
    await attachImages(products);

    res.json({ success: true, count: products.length, data: products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/admin/all', protect, async (req, res) => {
  try {
    await ensureProductSchema();
    const [products] = await db.query(`${baseSelect()} ORDER BY p.created_at DESC`);
    await attachImages(products);
    res.json({ success: true, data: products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/admin/item/:id', protect, async (req, res) => {
  try {
    await ensureProductSchema();
    const [products] = await db.query(`${baseSelect()} WHERE p.id = ? LIMIT 1`, [req.params.id]);
    if (!products.length) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await attachImages(products);
    res.json({ success: true, data: products[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/slug/:slug', async (req, res) => {
  try {
    await ensureProductSchema();
    const [rows] = await db.query(
      `${baseSelect()} WHERE p.slug = ? AND p.status = 'active' LIMIT 1`,
      [req.params.slug]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }

    await attachImages(rows);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    await ensureProductSchema();
    const [products] = await db.query(`${baseSelect()} WHERE p.slug = ? LIMIT 1`, [req.params.slug]);
    if (!products.length) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await attachImages(products);
    res.json({ success: true, data: products[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    await ensureProductSchema();

    const {
      name,
      slug: requestedSlug,
      category_id,
      subcategory_id,
      sku,
      price,
      size_option,
      weight_option,
      short_desc,
      description,
      specifications,
      features,
      applications,
      variations,
      featured_image,
      status,
      is_featured,
      sort_order,
      meta_title,
      meta_desc
    } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Product name is required' });
    }

    let slug = slugify(requestedSlug || name, { lower: true, strict: true });
    const [existing] = await db.query('SELECT id FROM products WHERE slug = ?', [slug]);
    if (existing.length > 0) {
      slug = `${slug}-${Date.now()}`;
    }

    await db.query(
      `INSERT INTO products
      (name, slug, category_id, subcategory_id, sku, price, size_option, weight_option, short_desc, description, specifications, variations, features, applications, featured_image, status, is_featured, sort_order, meta_title, meta_desc)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        name,
        slug,
        category_id || null,
        subcategory_id || null,
        sku || null,
        price || null,
        size_option || null,
        weight_option || null,
        short_desc || null,
        description || null,
        JSON.stringify(safeJSON(specifications, specifications || {})),
        JSON.stringify(normalizeList(variations)),
        JSON.stringify(safeJSON(features, features || [])),
        JSON.stringify(safeJSON(applications, applications || [])),
        featured_image || null,
        status || 'active',
        is_featured ? 1 : 0,
        sort_order || 0,
        meta_title || null,
        meta_desc || null
      ]
    );

    const [rows] = await db.query(`${baseSelect()} WHERE p.slug = ? LIMIT 1`, [slug]);
    await attachImages(rows);
    res.status(201).json({ success: true, message: 'Product created', data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    await ensureProductSchema();

    const [existing] = await db.query('SELECT * FROM products WHERE id = ?', [req.params.id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const current = existing[0];
    const {
      name,
      slug: requestedSlug,
      category_id,
      subcategory_id,
      sku,
      price,
      size_option,
      weight_option,
      short_desc,
      description,
      specifications,
      features,
      applications,
      variations,
      featured_image,
      status,
      is_featured,
      sort_order,
      meta_title,
      meta_desc
    } = req.body;

    let slug = slugify(requestedSlug || name || current.name || '', { lower: true, strict: true });
    if (!slug) {
      slug = current.slug;
    }

    if (slug) {
      const [slugMatch] = await db.query(
        'SELECT id FROM products WHERE slug = ? AND id <> ? LIMIT 1',
        [slug, req.params.id]
      );
      if (slugMatch.length > 0) {
        slug = `${slug}-${Date.now()}`;
      }
    }

    await db.query(
      `UPDATE products
       SET name=?, slug=?, category_id=?, subcategory_id=?, sku=?, price=?, size_option=?, weight_option=?, short_desc=?, description=?, specifications=?, variations=?, features=?, applications=?, featured_image=?, status=?, is_featured=?, sort_order=?, meta_title=?, meta_desc=?
       WHERE id=?`,
      [
        name || current.name,
        slug,
        category_id || null,
        subcategory_id || null,
        sku || null,
        price || null,
        size_option || null,
        weight_option || null,
        short_desc || null,
        description || null,
        JSON.stringify(safeJSON(specifications, specifications || {})),
        JSON.stringify(normalizeList(variations)),
        JSON.stringify(safeJSON(features, features || [])),
        JSON.stringify(safeJSON(applications, applications || [])),
        featured_image || null,
        status || current.status,
        is_featured ? 1 : 0,
        sort_order || 0,
        meta_title || null,
        meta_desc || null,
        req.params.id
      ]
    );

    const [rows] = await db.query(`${baseSelect()} WHERE p.id = ? LIMIT 1`, [req.params.id]);
    await attachImages(rows);
    res.json({ success: true, message: 'Product updated', data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await ensureProductSchema();
    const [existing] = await db.query('SELECT id FROM products WHERE id = ?', [req.params.id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await db.query('DELETE FROM product_images WHERE product_id = ?', [req.params.id]);
    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.post('/:id/images', protect, async (req, res) => {
  try {
    await ensureProductSchema();
    const { image_url, alt_text, is_primary, sort_order } = req.body;

    if (!image_url) {
      return res.status(400).json({ success: false, message: 'Image URL is required' });
    }

    if (is_primary) {
      await db.query('UPDATE product_images SET is_primary = 0 WHERE product_id = ?', [req.params.id]);
    }

    await db.query(
      'INSERT INTO product_images (product_id, image_url, alt_text, is_primary, sort_order) VALUES (?,?,?,?,?)',
      [req.params.id, image_url, alt_text || null, is_primary ? 1 : 0, sort_order || 0]
    );

    res.status(201).json({ success: true, message: 'Image added' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.delete('/:id/images/:imageId', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM product_images WHERE id = ? AND product_id = ?', [req.params.imageId, req.params.id]);
    res.json({ success: true, message: 'Image deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
