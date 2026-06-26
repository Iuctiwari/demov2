// routes/gallery.js
const express = require('express');
const db      = require('../db');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET all gallery images (Public)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let q = 'SELECT * FROM gallery WHERE is_active = 1';
    const p = [];
    if (category) { q += ' AND category = ?'; p.push(category); }
    q += ' ORDER BY sort_order ASC';
    const [rows] = await db.query(q, p);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET all gallery for admin (includes inactive)
router.get('/admin/all', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM gallery ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// CREATE gallery item (Admin)
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, image, thumbnail, category, sort_order } = req.body;
    if (!image) return res.status(400).json({ success: false, message: 'Image is required' });
    await db.query(
      'INSERT INTO gallery (title, description, image, thumbnail, category, sort_order) VALUES (?,?,?,?,?,?)',
      [title || null, description || null, image, thumbnail || null, category || 'general', sort_order || 0]
    );
    res.status(201).json({ success: true, message: 'Gallery item created' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// UPDATE gallery item (Admin)
router.put('/:id', protect, async (req, res) => {
  try {
    const { title, description, image, thumbnail, category, sort_order, is_active } = req.body;
    await db.query(
      'UPDATE gallery SET title=?, description=?, image=?, thumbnail=?, category=?, sort_order=?, is_active=? WHERE id=?',
      [title, description, image, thumbnail, category, sort_order, is_active ? 1 : 0, req.params.id]
    );
    res.json({ success: true, message: 'Gallery item updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// DELETE gallery item (Admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM gallery WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Gallery item deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;