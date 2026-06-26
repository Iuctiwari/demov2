'use client';
import { useEffect, useState } from 'react';
import API from '../../../lib/api';
import { Plus, Edit, Trash2, Menu, X, Save, ChevronRight, GripVertical, AlertCircle } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const MAX_MENU_ITEMS = 8;

function SortableMenuItem({ item, index, getChildren, openEditItem, handleDeleteItem, isChild = false, parentId = null }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: String(item.id), data: { item, index, isChild, parentId } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  const children = getChildren(item.id);

  return (
    <div ref={setNodeRef} style={style}>
      <div className={`flex items-center gap-3 px-5 py-3 hover:bg-black/5 transition group ${isChild ? '' : ''}`}>
        {!isChild && (
          <button {...attributes} {...listeners} className="p-1 rounded t-muted hover:t-primary cursor-grab active:cursor-grabbing">
            <GripVertical size={14} />
          </button>
        )}
        {isChild && <ChevronRight size={12} className="t-muted flex-shrink-0 ml-6" />}
        <div className="flex-1 min-w-0 flex items-center gap-3">
          <span className={`${isChild ? 'text-sm t-secondary' : 'text-sm font-medium t-primary'}`}>{item.label}</span>
          <span className="text-xs font-mono t-muted bg-black/5 px-2 py-0.5 rounded">{item.url}</span>
          {children.length > 0 && !isChild && (
            <span className="text-xs t-muted flex items-center gap-1">
              <ChevronRight size={11} /> {children.length} sub
            </span>
          )}
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0
          ${item.is_active ? 'bg-emerald-500/10 text-emerald-600' : 'bg-gray-500/10 t-muted'}`}>
          {item.is_active ? 'Active' : 'Hidden'}
        </span>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={() => openEditItem(item)} className="p-1.5 rounded t-muted hover:text-blue-500 transition"><Edit size={13} /></button>
          <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 rounded t-muted hover:text-red-500 transition"><Trash2 size={13} /></button>
        </div>
      </div>
      {children.map(child => (
        <SortableMenuItem
          key={child.id}
          item={child}
          index={0}
          getChildren={getChildren}
          openEditItem={openEditItem}
          handleDeleteItem={handleDeleteItem}
          isChild={true}
          parentId={item.id}
        />
      ))}
    </div>
  );
}

export default function MenusPage() {
  const [menus, setMenus]        = useState([]);
  const [pages, setPages]        = useState([]);
  const [loading, setLoading]    = useState(true);
  const [activeMenu, setActive]  = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem]     = useState(null);
  const [saving, setSaving]      = useState(false);
  const [error, setError]        = useState('');
  const [draggingId, setDraggingId] = useState(null);

  const emptyItem = { menu_id: '', parent_id: null, label: '', custom_label: '', url: '/', target: '_self', icon_class: '', sort_order: 0, is_active: 1, font_family: '', text_color: '', hover_color: '', animation: 'none' };

  const fontOptions = [
    { value: '', label: 'Default' },
    { value: 'Rubik', label: 'Rubik' },
    { value: 'Inter', label: 'Inter' },
    { value: 'Poppins', label: 'Poppins' },
    { value: 'Montserrat', label: 'Montserrat' },
    { value: 'Playfair Display', label: 'Playfair Display' },
    { value: 'Oswald', label: 'Oswald' },
    { value: 'Roboto', label: 'Roboto' },
    { value: 'Bebas Neue', label: 'Bebas Neue' }
  ];

  const animationOptions = [
    { value: 'none', label: 'None' },
    { value: 'underline', label: 'Underline' },
    { value: 'fade', label: 'Fade In' },
    { value: 'slide-up', label: 'Slide Up' },
    { value: 'slide-down', label: 'Slide Down' }
  ];
  const [itemForm, setItemForm]  = useState(emptyItem);
  const setF = (f, v) => setItemForm(p => ({ ...p, [f]: v }));

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchMenus = async () => {
    try {
      const res = await API.get('/menus/admin/all');
      setMenus(res.data.data || []);
      if (res.data.data?.length && !activeMenu) setActive(res.data.data[0]);
    } catch (e) {}
  };

  const fetchPages = async () => {
    try {
      const res = await API.get('/pages');
      setPages(res.data.data || res.data || []);
    } catch (e) {}
  };

  useEffect(() => {
    Promise.all([fetchMenus(), fetchPages()]).then(() => setLoading(false));
  }, []);

  const openAddItem = () => {
    setEditingItem(null);
    setItemForm({ ...emptyItem, menu_id: activeMenu?.id || '' });
    setError('');
    setShowItemModal(true);
  };

  const openEditItem = (item) => {
    setEditingItem(item);
    setItemForm({
      menu_id:     item.menu_id,
      parent_id:   item.parent_id || null,
      label:       item.label || '',
      custom_label: item.label || '',
      url:         item.url || '/',
      target:      item.target || '_self',
      icon_class:  item.icon_class || '',
      sort_order:  item.sort_order || 0,
      is_active:   item.is_active ?? 1,
      font_family: item.font_family || '',
      text_color:  item.text_color || '',
      hover_color: item.hover_color || '',
      animation:   item.animation || 'none',
    });
    setError('');
    setShowItemModal(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const finalLabel = itemForm.label === '__custom__'
        ? String(itemForm.custom_label || '').trim()
        : itemForm.label;
      const payload = {
        ...itemForm,
        label: finalLabel,
      };

      if (editingItem) {
        await API.put(`/menus/item/${editingItem.id}`, payload);
      } else {
        await API.post('/menus/item', { ...payload, menu_id: activeMenu.id });
      }
      setShowItemModal(false);
      fetchMenus();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save.');
    }
    setSaving(false);
  };

  const handleDeleteItem = async (id) => {
    if (!confirm('Delete this menu item? Its children will also be removed.')) return;
    try {
      await API.delete(`/menus/item/${id}`);
      fetchMenus();
    } catch (e) { alert('Failed to delete.'); }
  };

  const topItems    = activeMenu?.items?.filter(i => !i.parent_id).sort((a, b) => a.sort_order - b.sort_order) || [];
  const getChildren = (pid) => activeMenu?.items?.filter(i => i.parent_id === pid).sort((a, b) => a.sort_order - b.sort_order) || [];

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = topItems.findIndex(i => String(i.id) === active.id);
    const newIndex = topItems.findIndex(i => String(i.id) === over.id);
    
    const newTopItems = arrayMove(topItems, oldIndex, newIndex);
    
    // Update local state immediately for smooth UX
    const updatedMenu = { ...activeMenu, items: [...newTopItems, ...activeMenu.items.filter(i => i.parent_id)] };
    setMenus(menus.map(m => m.id === activeMenu.id ? updatedMenu : m));
    setActive(updatedMenu);

    // Save new sort orders to backend
    try {
      const updates = newTopItems.map((item, idx) => ({
        id: item.id,
        sort_order: idx
      }));
      await API.patch('/menus/items/reorder', { menu_id: activeMenu.id, items: updates });
    } catch (e) {
      console.error('Failed to save order:', e);
    }
  };

  const inputCls = "w-full t-input-field";
  const Label = ({ c }) => <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">{c}</label>;
  const pageTitleSet = new Set(pages.map((page) => page.title));
  const selectedLabelValue = itemForm.label === '__custom__'
    ? '__custom__'
    : (pageTitleSet.has(itemForm.label) ? itemForm.label : (itemForm.label ? '__custom__' : ''));

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      <div>
        <h1 className="text-xl font-bold t-primary">Menus</h1>
        <p className="t-secondary text-sm mt-0.5">Manage navigation menus and links</p>
      </div>

      {/* Menu tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {menus.map(m => (
          <button key={m.id} onClick={() => setActive(m)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition border capitalize
              ${activeMenu?.id === m.id
                ? 'bg-blue-600 text-white border-blue-600'
                : 't-card t-border t-secondary hover:t-primary'}`}>
            {m.name}
            <span className="ml-2 text-xs opacity-60">({m.items?.length || 0})</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center t-secondary text-sm">Loading menus...</div>
      ) : !activeMenu ? (
        <div className="t-card border rounded-xl flex flex-col items-center py-20">
          <Menu size={36} className="t-muted mb-3" />
          <p className="t-secondary font-medium">No menus found</p>
        </div>
      ) : (
        <div className="t-card border rounded-xl overflow-hidden">
          {/* Menu header */}
          <div className="flex items-center justify-between px-5 py-4 t-border border-b">
            <div>
              <p className="text-sm font-semibold t-primary">{activeMenu.name}</p>
              <p className="text-xs t-muted capitalize mt-0.5">Location: {activeMenu.location}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs ${topItems.length >= MAX_MENU_ITEMS ? 'text-red-400' : 't-muted'}`}>
                {topItems.length}/{MAX_MENU_ITEMS} items
              </span>
              <button 
                onClick={openAddItem}
                disabled={topItems.length >= MAX_MENU_ITEMS}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 py-1.5 rounded-lg text-xs font-medium transition">
                <Plus size={13} /> Add Item
              </button>
            </div>
          </div>

          {/* Menu items */}
          {topItems.length === 0 ? (
            <div className="flex flex-col items-center py-14">
              <p className="t-secondary text-sm">No menu items yet</p>
              <button onClick={openAddItem} className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                Add First Item
              </button>
            </div>
          ) : (
            <div className="divide-y" style={{borderColor:'var(--border)'}}>
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={(e) => setDraggingId(e.active.id)}
                onDragEnd={(e) => { setDraggingId(null); handleDragEnd(e); }}
              >
                <SortableContext items={topItems.map(i => String(i.id))} strategy={verticalListSortingStrategy}>
                  {topItems.map((item, index) => (
                    <SortableMenuItem
                      key={item.id}
                      item={item}
                      index={index}
                      getChildren={getChildren}
                      openEditItem={openEditItem}
                      handleDeleteItem={handleDeleteItem}
                    />
                  ))}
                </SortableContext>
                <DragOverlay>
                  {draggingId ? (
                    <div className="bg-blue-50/50 border-2 border-blue-400 rounded-lg px-5 py-3 shadow-lg">
                      <span className="text-sm font-medium">{topItems.find(i => String(i.id) === draggingId)?.label}</span>
                    </div>
                  ) : null}
                </DragOverlay>
              </DndContext>
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Item Modal */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 overflow-y-auto">
          <div className="t-card border rounded-xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-4 t-border border-b">
              <h2 className="text-sm font-semibold t-primary">{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</h2>
              <button onClick={() => setShowItemModal(false)} className="t-secondary hover:t-primary"><X size={16} /></button>
            </div>
            <form onSubmit={handleSaveItem} className="p-5 space-y-4 overflow-y-auto max-h-[calc(90vh-72px)]">
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">{error}</div>}

              {!editingItem && topItems.length >= MAX_MENU_ITEMS && !itemForm.parent_id && (
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 text-xs px-3 py-2 rounded-lg flex items-center gap-2">
                  <AlertCircle size={14} />
                  Maximum {MAX_MENU_ITEMS} top-level menu items allowed. Add as a submenu item instead.
                </div>
              )}

              <div>
                <Label c="Label *" />
                <select 
                  value={selectedLabelValue} 
                  onChange={e => {
                    const selected = e.target.value;
                    setF('label', selected);
                    if (selected === '__custom__') return;
                    // Auto-fill URL based on page selection
                    const selectedPage = pages.find(p => p.title === selected);
                    if (selectedPage) {
                      setF('url', `/${selectedPage.slug}`);
                    }
                  }}
                  className={inputCls}
                >
                  <option value="">— Select a page or enter custom —</option>
                  {pages.map(page => (
                    <option key={page.id} value={page.title}>{page.title} (/{page.slug})</option>
                  ))}
                  <option value="__custom__">Custom label...</option>
                </select>
                {selectedLabelValue === '__custom__' && (
                  <input 
                    required 
                    value={itemForm.custom_label || ''} 
                    onChange={e => setF('custom_label', e.target.value)}
                    placeholder="Enter custom label" 
                    className={`${inputCls} mt-2`} 
                  />
                )}
              </div>

              <div>
                <Label c="URL *" />
                <input required value={itemForm.url} onChange={e => setF('url', e.target.value)}
                  placeholder="/about" className={inputCls} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label c="Open in" />
                  <select value={itemForm.target} onChange={e => setF('target', e.target.value)} className={inputCls}>
                    <option value="_self">Same tab</option>
                    <option value="_blank">New tab</option>
                  </select>
                </div>
                <div>
                  <Label c="Sort Order" />
                  <input type="number" value={itemForm.sort_order} onChange={e => setF('sort_order', e.target.value)} className={inputCls} />
                </div>
              </div>

              <div>
                <Label c="Parent Item (for submenu)" />
                <select 
                  value={itemForm.parent_id || ''} 
                  onChange={e => setF('parent_id', e.target.value || null)} 
                  className={inputCls}
                  disabled={!editingItem && topItems.length >= MAX_MENU_ITEMS && !itemForm.parent_id}
                >
                  <option value="">— Top level (no parent) —</option>
                  {topItems.filter(i => !editingItem || i.id !== editingItem.id).map(i => (
                    <option key={i.id} value={i.id}>{i.label}</option>
                  ))}
                </select>
                {!editingItem && topItems.length >= MAX_MENU_ITEMS && !itemForm.parent_id && (
                  <p className="text-xs text-amber-600 mt-1">Max {MAX_MENU_ITEMS} top items reached. Select a parent to add as submenu.</p>
                )}
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                <p className="text-xs font-semibold t-secondary uppercase tracking-wider mb-3">Styling Options</p>
                
                <div className="space-y-4">
                  <div>
                    <Label c="Font Family" />
                    <select value={itemForm.font_family} onChange={e => setF('font_family', e.target.value)} className={inputCls}>
                      {fontOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label c="Text Color" />
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={itemForm.text_color || '#000000'} 
                          onChange={e => setF('text_color', e.target.value)}
                          className="w-10 h-10 rounded cursor-pointer border t-border"
                        />
                        <input 
                          type="text" 
                          value={itemForm.text_color} 
                          onChange={e => setF('text_color', e.target.value)}
                          placeholder="#000000"
                          className={`${inputCls} flex-1`}
                        />
                      </div>
                    </div>
                    <div>
                      <Label c="Hover Color" />
                      <div className="flex gap-2">
                        <input 
                          type="color" 
                          value={itemForm.hover_color || '#000000'} 
                          onChange={e => setF('hover_color', e.target.value)}
                          className="w-10 h-10 rounded cursor-pointer border t-border"
                        />
                        <input 
                          type="text" 
                          value={itemForm.hover_color} 
                          onChange={e => setF('hover_color', e.target.value)}
                          placeholder="#3b82f6"
                          className={`${inputCls} flex-1`}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label c="Hover Animation" />
                    <select value={itemForm.animation} onChange={e => setF('animation', e.target.value)} className={inputCls}>
                      {animationOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                    <p className="text-xs t-muted mt-1">
                      {itemForm.animation === 'underline' && 'Shows an underline on hover'}
                      {itemForm.animation === 'fade' && 'Fades the menu item in/out'}
                      {itemForm.animation === 'slide-up' && 'Slides up from bottom on hover'}
                      {itemForm.animation === 'slide-down' && 'Slides down from top on hover'}
                      {itemForm.animation === 'none' && 'No hover animation'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-xs t-secondary">Active</span>
                <button type="button" onClick={() => setF('is_active', itemForm.is_active ? 0 : 1)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${itemForm.is_active ? 'bg-blue-600' : 'bg-gray-400'}`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${itemForm.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowItemModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border t-border t-secondary text-sm transition hover:t-primary">Cancel</button>
                <button type="submit" disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition">
                  <Save size={13} /> {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
