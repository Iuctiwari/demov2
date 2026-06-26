// routes/menus.js
const express = require('express');
const db      = require('../db');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET all menus for admin
router.get('/admin/all', protect, async (req, res) => {
  try {
    const [menus] = await db.query('SELECT * FROM menus');
    for (let menu of menus) {
      const [items] = await db.query(
        'SELECT * FROM menu_items WHERE menu_id = ? ORDER BY sort_order', [menu.id]
      );
      menu.items = items;
    }
    res.json({ success: true, data: menus });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ADD menu item (Admin)
router.post('/item', protect, async (req, res) => {
  try {
    const { menu_id, parent_id, label, url, page_id, target, icon_class, sort_order, font_family, text_color, hover_color, animation } = req.body;
    if (!menu_id || !label || !url) {
      return res.status(400).json({ success: false, message: 'menu_id, label and url required' });
    }
    await db.query(
      `INSERT INTO menu_items (menu_id, parent_id, label, url, page_id, target, icon_class, sort_order, font_family, text_color, hover_color, animation) 
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      [menu_id, parent_id || null, label, url, page_id || null, target || '_self', icon_class || null, sort_order || 0, 
       font_family || null, text_color || null, hover_color || null, animation || 'none']
    );
    res.status(201).json({ success: true, message: 'Menu item added' });
  } catch (err) {
    console.error('Add menu item error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// UPDATE menu item (Admin)
router.put('/item/:id', protect, async (req, res) => {
  try {
    const { parent_id, label, url, target, icon_class, sort_order, is_active, font_family, text_color, hover_color, animation } = req.body;
    await db.query(
      `UPDATE menu_items SET parent_id=?, label=?, url=?, target=?, icon_class=?, sort_order=?, is_active=?, 
       font_family=?, text_color=?, hover_color=?, animation=? WHERE id=?`,
      [parent_id || null, label, url, target, icon_class, sort_order, is_active ? 1 : 0, 
       font_family || null, text_color || null, hover_color || null, animation || 'none', req.params.id]
    );
    res.json({ success: true, message: 'Menu item updated' });
  } catch (err) {
    console.error('Update menu item error:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// DELETE menu item (Admin)
router.delete('/item/:id', protect, async (req, res) => {
  try {
    await db.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// REORDER menu items (Admin) - Bulk update sort_order
router.patch('/items/reorder', protect, async (req, res) => {
  try {
    const { menu_id, items } = req.body;
    if (!menu_id || !Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'menu_id and items array required' });
    }
    
    // Update each item's sort_order in a transaction
    const conn = await db.getConnection();
    await conn.beginTransaction();
    
    try {
      for (const item of items) {
        await conn.query(
          'UPDATE menu_items SET sort_order = ? WHERE id = ? AND menu_id = ?',
          [item.sort_order, item.id, menu_id]
        );
      }
      await conn.commit();
      conn.release();
      res.json({ success: true, message: 'Menu order updated' });
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET menu by location - MUST be last to avoid catching /admin/all and /item
// GET /api/menus/header  or  /api/menus/footer
router.get('/:location', async (req, res) => {
  try {
    const [menus] = await db.query(
      'SELECT * FROM menus WHERE location = ? AND is_active = 1 LIMIT 1',
      [req.params.location]
    );
    if (menus.length === 0) return res.json({ success: true, data: null });

    const menuId = menus[0].id;

    const [items] = await db.query(
      'SELECT * FROM menu_items WHERE menu_id = ? AND parent_id IS NULL AND is_active = 1 ORDER BY sort_order ASC',
      [menuId]
    );

    for (let item of items) {
      const [children] = await db.query(
        'SELECT * FROM menu_items WHERE parent_id = ? AND is_active = 1 ORDER BY sort_order ASC',
        [item.id]
      );
      item.children = children;
    }

    res.json({ success: true, data: { ...menus[0], items } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});   //////   5000 ///////

module.exports = router;
