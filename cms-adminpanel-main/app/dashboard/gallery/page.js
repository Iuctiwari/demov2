'use client';
import { useEffect, useState } from 'react';
import API from '../../../lib/api';
import { Plus, Edit, Trash2, Film, X, Save } from 'lucide-react';

export default function GalleryPage() {
  const [items, setItems]        = useState([]);
  const [loading, setLoading]    = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]    = useState(null);
  const [saving, setSaving]      = useState(false);
  const [error, setError]        = useState('');

  const empty = { title: '', description: '', image: '', thumbnail: '', category: 'general', sort_order: 0, is_active: 1 };
  const [form, setForm] = useState(empty);
  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const fetch = async () => {
    try { const r = await API.get('/gallery/admin/all'); setItems(r.data.data || []); } catch(e) {}
    setLoading(false);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd  = () => { setEditing(null); setForm(empty); setError(''); setShowModal(true); };
  const openEdit = (item) => { setEditing(item); setForm({ title: item.title||'', description: item.description||'', image: item.image||'', thumbnail: item.thumbnail||'', category: item.category||'general', sort_order: item.sort_order||0, is_active: item.is_active??1 }); setError(''); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) await API.put(`/gallery/${editing.id}`, form);
      else await API.post('/gallery', form);
      setShowModal(false); fetch();
    } catch (err) { setError(err.response?.data?.message || 'Failed.'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete?')) return;
    try { await API.delete(`/gallery/${id}`); setItems(p => p.filter(i => i.id !== id)); } catch(e) {}
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold t-primary">Gallery</h1>
          <p className="t-secondary text-sm mt-0.5">{items.length} images</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus size={15} /> Add Image
        </button>
      </div>

      {loading ? <div className="py-20 text-center t-secondary text-sm">Loading...</div>
      : items.length === 0 ? (
        <div className="t-card border rounded-xl flex flex-col items-center py-20">
          <Film size={36} className="t-muted mb-3" />
          <p className="t-secondary font-medium">No gallery images yet</p>
          <button onClick={openAdd} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Add Image</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {items.map(item => (
            <div key={item.id} className="t-card border rounded-xl overflow-hidden group">
              <div className="aspect-square bg-gray-100 dark:bg-white/5 relative">
                {item.image
                  ? <img src={item.image.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${item.image}` : item.image} className="w-full h-full object-cover" alt={item.title} />
                  : <div className="w-full h-full flex items-center justify-center"><Film size={24} className="t-muted" /></div>
                }
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                  <button onClick={() => openEdit(item)} className="p-2 bg-white/20 hover:bg-blue-600 rounded-lg text-white transition"><Edit size={13} /></button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 bg-white/20 hover:bg-red-600 rounded-lg text-white transition"><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="px-3 py-2">
                <p className="text-xs font-medium t-primary truncate">{item.title || 'Untitled'}</p>
                <p className="text-xs t-muted mt-0.5">{item.category}</p>
              </div>
            </div>
          ))}
          <button onClick={openAdd} className="t-card border rounded-xl aspect-square flex flex-col items-center justify-center gap-2 hover:border-blue-500 transition cursor-pointer">
            <Plus size={20} className="t-muted" />
            <span className="text-xs t-muted">Add Image</span>
          </button>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="t-card border rounded-xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 t-border border-b sticky top-0" style={{backgroundColor:'var(--bg-card)'}}>
              <h2 className="text-sm font-semibold t-primary">{editing ? 'Edit Image' : 'Add Image'}</h2>
              <button onClick={() => setShowModal(false)} className="t-secondary hover:t-primary"><X size={16} /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">{error}</div>}
              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Image URL *</label>
                <input required value={form.image} onChange={e => set('image', e.target.value)} placeholder="/uploads/photo.jpg" className="t-input-field" />
                {form.image && (
                  <div className="mt-2 rounded-lg overflow-hidden border t-border aspect-video">
                    <img src={form.image.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${form.image}` : form.image} className="w-full h-full object-cover" onError={e => e.target.style.display='none'} />
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Title</label>
                <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Image title..." className="t-input-field" />
              </div>
              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Category</label>
                <input value={form.category} onChange={e => set('category', e.target.value)} placeholder="general" className="t-input-field" />
              </div>
              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Description</label>
                <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={2} className="t-input-field resize-none" />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Sort Order</label>
                  <input type="number" value={form.sort_order} onChange={e => set('sort_order', e.target.value)} className="t-input-field w-24" />
                </div>
                <div className="flex items-center gap-3 mt-4">
                  <span className="text-xs t-secondary">Active</span>
                  <button type="button" onClick={() => set('is_active', form.is_active ? 0 : 1)} className={`relative w-10 h-5 rounded-full transition-colors ${form.is_active ? 'bg-blue-600' : 'bg-gray-400'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 rounded-lg border t-border t-secondary hover:t-primary text-sm transition">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition">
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
