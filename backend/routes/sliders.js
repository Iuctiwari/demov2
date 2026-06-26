const express  = require('express');
const db       = require('../db');
const { protect } = require('../middleware/auth');
const router   = express.Router();

router.get('/admin/all', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sliders ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sliders WHERE is_active = 1 ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, subtitle, image, mobile_image, button_text, button_url, button_style, overlay_opacity, text_align, is_active, sort_order } = req.body;
    if (!image) return res.status(400).json({ success: false, message: 'Image is required' });
    await db.query(
      `INSERT INTO sliders (title, subtitle, image, mobile_image, button_text, button_url, button_style, overlay_opacity, text_align, is_active, sort_order) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [title||null, subtitle||null, image, mobile_image||null, button_text||null, button_url||null, button_style||'primary', overlay_opacity||50, text_align||'center', is_active!==undefined?is_active:1, sort_order||0]
    );
    res.status(201).json({ success: true, message: 'Slider created' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { title, subtitle, image, mobile_image, button_text, button_url, button_style, overlay_opacity, text_align, is_active, sort_order } = req.body;
    await db.query(
      `UPDATE sliders SET title=?, subtitle=?, image=?, mobile_image=?, button_text=?, button_url=?, button_style=?, overlay_opacity=?, text_align=?, is_active=?, sort_order=? WHERE id=?`,
      [title, subtitle, image, mobile_image, button_text, button_url, button_style, overlay_opacity, text_align, is_active, sort_order, req.params.id]
    );
    res.json({ success: true, message: 'Slider updated' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM sliders WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Slider deleted' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;
