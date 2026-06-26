const express = require('express');
const db      = require('../db');
const { protect } = require('../middleware/auth');
const router  = express.Router();

// GET all settings
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM site_settings');
    res.json({ success: true, data: rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// GET site settings (for frontend navbar)
router.get('/site', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM site_settings');
    // Convert to object format for frontend
    const settings = {};
    rows.forEach(row => {
      settings[row.setting_key] = row.setting_value;
    });
    // Also include header settings for convenience
    const [headerRows] = await db.query('SELECT * FROM header_settings LIMIT 1');
    if (headerRows.length > 0) {
      settings.logo_url = settings.logo_url || headerRows[0].logo_url;
      settings.site_phone = settings.site_phone || headerRows[0].phone_number;
    }
    res.json({ success: true, data: settings });
  } catch (e) {
    console.error('Site settings error:', e);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// UPDATE a setting
router.put('/', protect, async (req, res) => {
  try {
    const { key, value } = req.body;
    const [existing] = await db.query('SELECT id FROM site_settings WHERE setting_key = ? LIMIT 1', [key]);
    if (existing.length) {
      await db.query('UPDATE site_settings SET setting_value = ? WHERE setting_key = ?', [value, key]);
    } else {
      await db.query(
        'INSERT INTO site_settings (setting_key, setting_value, setting_group) VALUES (?,?,?)',
        [key, value ?? '', 'general']
      );
    }
    res.json({ success: true, message: 'Setting updated' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// GET header settings
router.get('/header', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM header_settings LIMIT 1');
    res.json({ success: true, data: rows[0] || {} });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// UPDATE header settings
router.put('/header', protect, async (req, res) => {
  try {
    const { logo_url, logo_alt, is_sticky, bg_color, text_color, cta_text, cta_url, phone_number, show_phone } = req.body;
    const [existing] = await db.query('SELECT id FROM header_settings LIMIT 1');
    if (existing.length) {
      await db.query(
        'UPDATE header_settings SET logo_url=?, logo_alt=?, is_sticky=?, bg_color=?, text_color=?, cta_text=?, cta_url=?, phone_number=?, show_phone=? WHERE id=?',
        [logo_url, logo_alt, is_sticky?1:0, bg_color, text_color, cta_text, cta_url, phone_number, show_phone?1:0, existing[0].id]
      );
    } else {
      await db.query(
        'INSERT INTO header_settings (logo_url, logo_alt, is_sticky, bg_color, text_color, cta_text, cta_url, phone_number, show_phone) VALUES (?,?,?,?,?,?,?,?,?)',
        [logo_url, logo_alt, is_sticky?1:0, bg_color||'#ffffff', text_color||'#000000', cta_text, cta_url, phone_number, show_phone?1:0]
      );
    }
    res.json({ success: true, message: 'Header updated' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// GET footer settings
router.get('/footer', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM footer_settings LIMIT 1');
    res.json({ success: true, data: rows[0] || {} });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// UPDATE footer settings
router.put('/footer', protect, async (req, res) => {
  try {
    const { footer_logo, about_text, copyright_text, bg_color, text_color, show_social } = req.body;
    const [existing] = await db.query('SELECT id FROM footer_settings LIMIT 1');
    if (existing.length) {
      await db.query(
        'UPDATE footer_settings SET footer_logo=?, about_text=?, copyright_text=?, bg_color=?, text_color=?, show_social=? WHERE id=?',
        [footer_logo, about_text, copyright_text, bg_color, text_color, show_social?1:0, existing[0].id]
      );
    } else {
      await db.query(
        'INSERT INTO footer_settings (footer_logo, about_text, copyright_text, bg_color, text_color, show_social) VALUES (?,?,?,?,?,?)',
        [footer_logo, about_text, copyright_text, bg_color||'#0f172a', text_color||'#ffffff', show_social?1:0]
      );
    }
    res.json({ success: true, message: 'Footer updated' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// GET SEO settings
router.get('/seo', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM seo_settings');
    res.json({ success: true, data: rows });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

// UPSERT SEO settings
router.post('/seo', protect, async (req, res) => {
  try {
    const { page_identifier, meta_title, meta_desc, og_title, og_description, og_image, robots } = req.body;
    const [existing] = await db.query('SELECT id FROM seo_settings WHERE page_identifier = ?', [page_identifier]);
    if (existing.length) {
      await db.query(
        'UPDATE seo_settings SET meta_title=?, meta_desc=?, og_title=?, og_description=?, og_image=?, robots=? WHERE page_identifier=?',
        [meta_title, meta_desc, og_title, og_description, og_image, robots, page_identifier]
      );
    } else {
      await db.query(
        'INSERT INTO seo_settings (page_identifier, meta_title, meta_desc, og_title, og_description, og_image, robots) VALUES (?,?,?,?,?,?,?)',
        [page_identifier, meta_title, meta_desc, og_title, og_description, og_image, robots]
      );
    }
    res.json({ success: true, message: 'SEO settings saved' });
  } catch (e) { res.status(500).json({ success: false, message: 'Server error' }); }
});

module.exports = router;
