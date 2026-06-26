const express  = require('express');
const slugify  = require('slugify');
const db       = require('../db');
const { protect } = require('../middleware/auth');
const router   = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM product_categories WHERE is_active = 1 ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/admin/all', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM product_categories ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/:slug', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM product_categories WHERE slug = ?', [req.params.slug]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const {
      name,
      slug: requestedSlug,
      parent_id,
      description,
      image,
      meta_title,
      meta_desc,
      sort_order,
      is_active
    } = req.body;

    if (!name) return res.status(400).json({ success: false, message: 'Name is required' });

    let slug = slugify(requestedSlug || name, { lower: true, strict: true });
    const [ex] = await db.query('SELECT id FROM product_categories WHERE slug = ?', [slug]);
    if (ex.length > 0) slug = `${slug}-${Date.now()}`;

    const [result] = await db.query(
      'INSERT INTO product_categories (name, slug, parent_id, description, image, meta_title, meta_desc, sort_order, is_active) VALUES (?,?,?,?,?,?,?,?,?)',
      [name, slug, parent_id || null, description || null, image || null, meta_title || null, meta_desc || null, sort_order || 0, is_active !== undefined ? is_active : 1]
    );
    const [rows] = await db.query('SELECT * FROM product_categories WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Category created', data: rows[0] || { id: result.insertId, name, slug } });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { name, slug: requestedSlug, parent_id, description, image, meta_title, meta_desc, sort_order, is_active } = req.body;

    let slug = slugify(requestedSlug || name || '', { lower: true, strict: true });
    if (!slug) {
      const [currentRows] = await db.query('SELECT slug FROM product_categories WHERE id = ?', [req.params.id]);
      slug = currentRows[0]?.slug || '';
    }

    if (slug) {
      const [existing] = await db.query(
        'SELECT id FROM product_categories WHERE slug = ? AND id <> ? LIMIT 1',
        [slug, req.params.id]
      );
      if (existing.length > 0) slug = `${slug}-${Date.now()}`;
    }

    await db.query(
      'UPDATE product_categories SET name=?, slug=?, parent_id=?, description=?, image=?, meta_title=?, meta_desc=?, sort_order=?, is_active=? WHERE id=?',
      [name, slug || null, parent_id || null, description || null, image || null, meta_title || null, meta_desc || null, sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id]
    );
    res.json({ success: true, message: 'Category updated' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM product_categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;
