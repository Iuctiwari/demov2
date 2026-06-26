const express  = require('express');
const slugify  = require('slugify');
const db       = require('../db');
const { protect } = require('../middleware/auth');
const router   = express.Router();

router.get('/admin/all', protect, async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT b.*, u.name as author_name FROM blogs b LEFT JOIN users u ON b.author_id = u.id ORDER BY b.created_at DESC`);
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/admin/:id', protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.*, u.name as author_name
       FROM blogs b
       LEFT JOIN users u ON b.author_id = u.id
       WHERE b.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Blog not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/', async (req, res) => {
  try {
    const { featured, search, limit } = req.query;
    let query = `SELECT b.*, u.name as author_name FROM blogs b LEFT JOIN users u ON b.author_id = u.id WHERE b.status = 'published'`;
    const params = [];
    if (featured) { query += ' AND b.is_featured = 1'; }
    if (search)   { query += ' AND b.title LIKE ?'; params.push('%' + search + '%'); }
    query += ' ORDER BY b.published_at DESC, b.created_at DESC';
    if (limit)    { query += ' LIMIT ?'; params.push(parseInt(limit)); }
    const [rows] = await db.query(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.get('/slug/:slug', async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT b.*, u.name as author_name FROM blogs b LEFT JOIN users u ON b.author_id = u.id WHERE b.slug = ?`, [req.params.slug]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Blog not found' });
    await db.query('UPDATE blogs SET views = views + 1 WHERE slug = ?', [req.params.slug]);
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.post('/', protect, async (req, res) => {
  try {
    const { title, excerpt, content, featured_image, status, is_featured, meta_title, meta_desc, og_image, tags } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Title is required' });
    let slug = slugify(title, { lower: true, strict: true });
    const [ex] = await db.query('SELECT id FROM blogs WHERE slug = ?', [slug]);
    if (ex.length > 0) slug = slug + '-' + Date.now();
    const finalStatus = status || 'published';
    const published_at = finalStatus === 'published' ? new Date() : null;
    await db.query(
      `INSERT INTO blogs (title, slug, excerpt, content, featured_image, status, is_featured, meta_title, meta_desc, og_image, author_id, tags, published_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [title, slug, excerpt||null, content||null, featured_image||null, finalStatus, is_featured?1:0, meta_title||null, meta_desc||null, og_image||null, req.user.id, JSON.stringify(tags||[]), published_at]
    );
    res.status(201).json({ success: true, message: 'Blog created' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const [ex] = await db.query('SELECT * FROM blogs WHERE id = ?', [req.params.id]);
    if (ex.length === 0) return res.status(404).json({ success: false, message: 'Blog not found' });
    const { title, excerpt, content, featured_image, status, is_featured, meta_title, meta_desc, og_image, tags } = req.body;
    const published_at = status === 'published' && ex[0].status !== 'published' ? new Date() : ex[0].published_at;
    await db.query(
      `UPDATE blogs SET title=?, excerpt=?, content=?, featured_image=?, status=?, is_featured=?, meta_title=?, meta_desc=?, og_image=?, tags=?, published_at=? WHERE id=?`,
      [title||ex[0].title, excerpt||null, content||null, featured_image||ex[0].featured_image, status||ex[0].status, is_featured?1:0, meta_title||null, meta_desc||null, og_image||null, JSON.stringify(tags||[]), published_at, req.params.id]
    );
    res.json({ success: true, message: 'Blog updated' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM blogs WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Blog deleted' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;
