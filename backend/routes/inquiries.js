const express  = require('express');
const db       = require('../db');
const { protect } = require('../middleware/auth');
const router   = express.Router();

router.post('/', async (req, res) => {
  try {
    const { name, email, phone, company, subject, message, inquiry_type, product_id } = req.body;
    if (!name || !email || !message) return res.status(400).json({ success: false, message: 'Name, email and message are required' });
    await db.query(
      `INSERT INTO inquiries (name, email, phone, company, subject, message, inquiry_type, product_id, ip_address) VALUES (?,?,?,?,?,?,?,?,?)`,
      [name, email, phone||null, company||null, subject||null, message, inquiry_type||'general', product_id||null, req.ip]
    );
    res.status(201).json({ success: true, message: 'Inquiry submitted successfully!' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/', protect, async (req, res) => {
  try {
    const { status } = req.query;
    let q = 'SELECT * FROM inquiries';
    const p = [];
    if (status) { q += ' WHERE status = ?'; p.push(status); }
    q += ' ORDER BY created_at DESC';
    const [rows] = await db.query(q, p);
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM inquiries WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Not found' });
    if (rows[0].status === 'new') await db.query("UPDATE inquiries SET status = 'read' WHERE id = ?", [req.params.id]);
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const { status, admin_notes } = req.body;
    await db.query('UPDATE inquiries SET status=?, admin_notes=? WHERE id=?', [status, admin_notes, req.params.id]);
    res.json({ success: true, message: 'Inquiry updated' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM inquiries WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;