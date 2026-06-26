const express  = require('express');
const slugify  = require('slugify');
const db       = require('../db');
const { protect } = require('../middleware/auth');
const router   = express.Router();

function safeJSON(v) { try { return typeof v === 'string' ? JSON.parse(v) : v; } catch { return v; } }

router.get('/admin/all', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM portfolio ORDER BY sort_order ASC');
    rows.forEach(r => { r.gallery_images = safeJSON(r.gallery_images); r.tags = safeJSON(r.tags); });
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM portfolio WHERE is_active = 1 ORDER BY sort_order ASC');
    rows.forEach(r => { r.gallery_images = safeJSON(r.gallery_images); r.tags = safeJSON(r.tags); });
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/:slug', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM portfolio WHERE slug = ?', [req.params.slug]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Not found' });
    rows[0].gallery_images = safeJSON(rows[0].gallery_images);
    rows[0].tags = safeJSON(rows[0].tags);
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, description, full_content, client, project_date, image, gallery_images, category, tags, project_url, is_featured, sort_order } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Title required' });
    let slug = slugify(title, { lower: true, strict: true });
    const [ex] = await db.query('SELECT id FROM portfolio WHERE slug = ?', [slug]);
    if (ex.length > 0) slug = slug + '-' + Date.now();
    await db.query(
      `INSERT INTO portfolio (title, slug, description, full_content, client, project_date, image, gallery_images, category, tags, project_url, is_featured, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [title, slug, description||null, full_content||null, client||null, project_date||null, image||null, JSON.stringify(gallery_images||[]), category||null, JSON.stringify(tags||[]), project_url||null, is_featured?1:0, sort_order||0]
    );
    res.status(201).json({ success: true, message: 'Portfolio item created' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { title, description, full_content, client, project_date, image, gallery_images, category, tags, project_url, is_featured, is_active, sort_order } = req.body;
    await db.query(
      `UPDATE portfolio SET title=?, description=?, full_content=?, client=?, project_date=?, image=?, gallery_images=?, category=?, tags=?, project_url=?, is_featured=?, is_active=?, sort_order=? WHERE id=?`,
      [title, description, full_content, client, project_date, image, JSON.stringify(gallery_images||[]), category, JSON.stringify(tags||[]), project_url, is_featured?1:0, is_active?1:0, sort_order, req.params.id]
    );
    res.json({ success: true, message: 'Updated' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM portfolio WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;