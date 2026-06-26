const express  = require('express');
const db       = require('../db');
const { protect } = require('../middleware/auth');
const router   = express.Router();

router.get('/admin/all', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM testimonials ORDER BY sort_order ASC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/', async (req, res) => {
  try {
    const { featured } = req.query;
    let query = 'SELECT * FROM testimonials WHERE is_active = 1';
    if (featured) query += ' AND is_featured = 1';
    query += ' ORDER BY sort_order ASC';
    const [rows] = await db.query(query);
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const { client_name, designation, company, message, rating, avatar, is_featured, sort_order } = req.body;
    if (!client_name || !message) return res.status(400).json({ success: false, message: 'Name and message required' });
    await db.query('INSERT INTO testimonials (client_name, designation, company, message, rating, avatar, is_featured, sort_order) VALUES (?,?,?,?,?,?,?,?)',
      [client_name, designation||null, company||null, message, rating||5, avatar||null, is_featured?1:0, sort_order||0]);
    res.status(201).json({ success: true, message: 'Testimonial created' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { client_name, designation, company, message, rating, avatar, is_featured, is_active, sort_order } = req.body;
    await db.query('UPDATE testimonials SET client_name=?, designation=?, company=?, message=?, rating=?, avatar=?, is_featured=?, is_active=?, sort_order=? WHERE id=?',
      [client_name, designation, company, message, rating, avatar, is_featured?1:0, is_active?1:0, sort_order, req.params.id]);
    res.json({ success: true, message: 'Testimonial updated' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM testimonials WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Testimonial deleted' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;