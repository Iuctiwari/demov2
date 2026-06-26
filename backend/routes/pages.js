const express = require('express');
const db      = require('../db');
const { protect } = require('../middleware/auth');
const router  = express.Router();

// GET all pages (public)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pages WHERE status = ? ORDER BY sort_order ASC', ['published']);
    res.json({ success: true, data: rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// GET all pages admin
router.get('/admin/all', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pages ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// GET single page by id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pages WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    // get sections too
    const [sections] = await db.query('SELECT * FROM page_sections WHERE page_id = ? ORDER BY sort_order ASC', [rows[0].id]);
    res.json({ success: true, data: { ...rows[0], sections } });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// GET page by slug (public)
router.get('/slug/:slug', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM pages WHERE slug = ?', [req.params.slug]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    const [sections] = await db.query('SELECT * FROM page_sections WHERE page_id = ? AND is_active = 1 ORDER BY sort_order ASC', [rows[0].id]);
    res.json({ success: true, data: { ...rows[0], sections } });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// CREATE page
router.post('/', protect, async (req, res) => {
  try {
    const { title, slug, content, status, template, meta_title, meta_desc } = req.body;
    if (!title || !slug) return res.status(400).json({ success: false, message: 'Title and slug required' });
    const [r] = await db.query(
      'INSERT INTO pages (title, slug, content, status, template, meta_title, meta_desc) VALUES (?,?,?,?,?,?,?)',
      [title, slug, content||null, status||'draft', template||'default', meta_title||null, meta_desc||null]
    );
    res.status(201).json({ success: true, message: 'Page created', id: r.insertId });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(400).json({ success: false, message: 'Slug already exists' });
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// UPDATE page
router.put('/:id', protect, async (req, res) => {
  try {
    const { title, slug, content, status, template, meta_title, meta_desc } = req.body;
    await db.query(
      'UPDATE pages SET title=?, slug=?, content=?, status=?, template=?, meta_title=?, meta_desc=?, updated_at=NOW() WHERE id=?',
      [title, slug, content||null, status||'draft', template||'default', meta_title||null, meta_desc||null, req.params.id]
    );
    res.json({ success: true, message: 'Page updated' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// DELETE page
router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM pages WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Page deleted' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// ─── SECTIONS ────────────────────────────────────────────────

// GET sections for a page
router.get('/:id/sections', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM page_sections WHERE page_id = ? ORDER BY sort_order ASC', [req.params.id]);
    res.json({ success: true, data: rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// CREATE section
router.post('/:id/sections', protect, async (req, res) => {
  try {
    const { section_type, section_title, content, background_color, background_image, sort_order } = req.body;
    const [r] = await db.query(
      'INSERT INTO page_sections (page_id, section_type, section_title, content, background_color, background_image, sort_order) VALUES (?,?,?,?,?,?,?)',
      [req.params.id, section_type, section_title||null, JSON.stringify(content||{}), background_color||null, background_image||null, sort_order||0]
    );
    res.status(201).json({ success: true, message: 'Section created', id: r.insertId });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// UPDATE section
router.put('/:id/sections/:sid', protect, async (req, res) => {
  try {
    const { section_type, section_title, content, background_color, background_image, sort_order, is_active } = req.body;
    await db.query(
      'UPDATE page_sections SET section_type=?, section_title=?, content=?, background_color=?, background_image=?, sort_order=?, is_active=?, updated_at=NOW() WHERE id=? AND page_id=?',
      [section_type, section_title||null, JSON.stringify(content||{}), background_color||null, background_image||null, sort_order||0, is_active??1, req.params.sid, req.params.id]
    );
    res.json({ success: true, message: 'Section updated' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// DELETE section
router.delete('/:id/sections/:sid', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM page_sections WHERE id = ? AND page_id = ?', [req.params.sid, req.params.id]);
    res.json({ success: true, message: 'Section deleted' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// REORDER sections
router.post('/:id/sections/reorder', protect, async (req, res) => {
  try {
    const { order } = req.body; // array of { id, sort_order }
    await Promise.all(order.map(o => db.query('UPDATE page_sections SET sort_order=? WHERE id=?', [o.sort_order, o.id])));
    res.json({ success: true, message: 'Reordered' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;