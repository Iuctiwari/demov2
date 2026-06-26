const express  = require('express');
const slugify  = require('slugify');
const db       = require('../db');
const { protect } = require('../middleware/auth');
const router   = express.Router();

router.get('/admin/all', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM services ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/:slug', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM services WHERE slug = ?', [req.params.slug]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Service not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, short_desc, description, icon_class, image, sort_order } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Title is required' });
    let slug = slugify(title, { lower: true, strict: true });
    const [ex] = await db.query('SELECT id FROM services WHERE slug = ?', [slug]);
    if (ex.length > 0) slug = slug + '-' + Date.now();
    await db.query('INSERT INTO services (title, slug, short_desc, description, icon_class, image, sort_order) VALUES (?,?,?,?,?,?,?)',
      [title, slug, short_desc||null, description||null, icon_class||null, image||null, sort_order||0]);
    res.status(201).json({ success: true, message: 'Service created' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { title, short_desc, description, icon_class, image, sort_order, is_active } = req.body;
    await db.query('UPDATE services SET title=?, short_desc=?, description=?, icon_class=?, image=?, sort_order=?, is_active=? WHERE id=?',
      [title, short_desc, description, icon_class, image, sort_order, is_active?1:0, req.params.id]);
    res.json({ success: true, message: 'Service updated' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM services WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Service deleted' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;