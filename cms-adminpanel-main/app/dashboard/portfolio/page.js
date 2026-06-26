'use client';
import { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, Briefcase, X, Save, Star, Image as ImageIcon } from 'lucide-react';

export default function PortfolioPage() {
  const [items, setItems]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem]   = useState(null);
  const [uploading, setUploading] = useState(false);
  const fileRef                   = useRef();

  const API = process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api');
  const getToken = () => localStorage.getItem('token');
  const authHeaders = () => ({ 'Authorization': 'Bearer ' + getToken(), 'Content-Type': 'application/json' });

  const blank = {
    title: '', description: '', full_content: '', client: '',
    project_date: '', image: '', category: '', tags: '',
    project_url: '', is_featured: false, sort_order: 0, is_active: 1,
  };
  const [form, setForm] = useState(blank);

  useEffect(() => { fetchItems(); }, []);

  async function fetchItems() {
    try {
      const res  = await fetch(`${API}/api/portfolio/admin/all`, { headers: authHeaders() });
      const data = await res.json();
      if (data.success) setItems(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  function openAdd() {
    setEditItem(null);
    setForm(blank);
    setShowModal(true);
  }

  function openEdit(item) {
    setEditItem(item);
    setForm({
      title: item.title||'', description: item.description||'',
      full_content: item.full_content||'', client: item.client||'',
      project_date: item.project_date ? item.project_date.split('T')[0] : '',
      image: item.image||'', category: item.category||'',
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
      project_url: item.project_url||'',
      is_featured: !!item.is_featured, sort_order: item.sort_order||0, is_active: item.is_active,
    });
    setShowModal(true);
  }

  async function uploadImage(file) {
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('alt_text', form.title || 'portfolio image');
    try {
      const res  = await fetch(`${API}/api/media/upload`, { method: 'POST', headers: { 'Authorization': 'Bearer ' + getToken() }, body: fd });
      const data = await res.json();
      if (data.success) setForm(f => ({ ...f, image: data.data.url }));
    } catch (e) { alert('Upload failed'); }
    finally { setUploading(false); }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title) return alert('Title is required');
    setSaving(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        is_active: form.is_active ? 1 : 0,
        is_featured: form.is_featured ? 1 : 0,
      };
      const method = editItem ? 'PUT' : 'POST';
      const url    = editItem ? `${API}/api/portfolio/${editItem.id}` : `${API}/api/portfolio`;
      const res    = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(payload) });
      const data   = await res.json();
      if (data.success) { setShowModal(false); fetchItems(); }
      else alert(data.message);
    } catch (e) { alert('Error saving'); }
    finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this portfolio item?')) return;
    try {
      await fetch(`${API}/api/portfolio/${id}`, { method: 'DELETE', headers: authHeaders() });
      fetchItems();
    } catch (e) { alert('Error deleting'); }
  }

  async function toggleFeatured(item) {
    try {
      await fetch(`${API}/api/portfolio/${item.id}`, {
        method: 'PUT', headers: authHeaders(),
        body: JSON.stringify({ ...item, tags: item.tags||[], gallery_images: item.gallery_images||[], is_featured: item.is_featured ? 0 : 1 }),
      });
      fetchItems();
    } catch (e) { console.error(e); }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold t-primary">Portfolio</h1>
          <p className="t-secondary text-sm mt-0.5">{items.length} projects</p>
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus size={16} /> Add Project
        </button>
      </div>

      {/* Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="t-card border rounded-xl h-64 animate-pulse bg-gray-100 dark:bg-white/5" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="t-card border rounded-xl flex flex-col items-center py-20">
          <Briefcase size={36} className="t-muted mb-3" />
          <p className="t-secondary font-medium">No portfolio projects yet</p>
          <button onClick={openAdd} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Add Project</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map(item => (
            <div key={item.id} className="t-card border rounded-xl overflow-hidden group hover:border-blue-500 transition shadow-sm">
              {/* Image Container */}
              <div className="h-44 bg-gray-100 dark:bg-white/5 relative overflow-hidden">
                {item.image ? (
                  <img src={item.image.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${item.image}` : item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center t-muted"><Briefcase size={32} /></div>
                )}
                <div className="absolute top-2 right-2 flex gap-1">
                  {item.is_featured ? (
                    <span className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wider">
                      <Star size={10} fill="currentColor" /> Featured
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Info Area */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-semibold t-primary truncate flex-1">{item.title}</h3>
                  <span className="text-[10px] t-muted uppercase tracking-widest bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded ml-2">{item.category || 'General'}</span>
                </div>
                {item.client && <p className="text-xs t-secondary italic">Client: {item.client}</p>}
                
                <p className="text-xs t-muted mt-2 line-clamp-2 min-h-[32px]">{item.description || 'No description provided.'}</p>

                {/* Footer Actions */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t t-border">
                   <div className="flex gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 t-secondary hover:text-blue-600 transition"><Edit size={16} /></button>
                      <button onClick={() => toggleFeatured(item)} className={`p-1.5 transition ${item.is_featured ? 'text-yellow-500' : 't-secondary'}`}><Star size={16} fill={item.is_featured ? "currentColor" : "none"} /></button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 t-secondary hover:text-red-600 transition"><Trash2 size={16} /></button>
                   </div>
                   <div className={`w-2 h-2 rounded-full ${item.is_active ? 'bg-green-500' : 'bg-red-500'}`} title={item.is_active ? 'Active' : 'Hidden'}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="t-card border rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b t-border sticky top-0" style={{backgroundColor:'var(--bg-card)'}}>
              <h2 className="text-sm font-semibold t-primary">{editItem ? 'Edit Portfolio Project' : 'New Project'}</h2>
              <button onClick={() => setShowModal(false)} className="t-secondary hover:t-primary transition"><X size={18} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">

              {/* Image Upload Area */}
              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-2">Cover Image</label>
                {form.image ? (
                  <div className="relative w-full h-44 bg-gray-100 dark:bg-white/5 rounded-lg overflow-hidden border t-border">
                    <img src={form.image.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${form.image}` : form.image} alt="preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setForm(f => ({ ...f, image: '' }))}
                      className="absolute top-2 right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center transition hover:bg-red-700 shadow-lg">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div onClick={() => fileRef.current.click()}
                    className="border-2 border-dashed t-border hover:border-blue-500 rounded-lg p-8 text-center cursor-pointer transition bg-gray-50 dark:bg-white/5">
                    {uploading ? (
                      <div className="flex flex-col items-center"><div className="w-5 h-5 border-2 border-blue-600 border-t-transparent animate-spin rounded-full mb-2"></div><p className="t-secondary text-xs">Uploading...</p></div>
                    ) : (
                      <><ImageIcon className="mx-auto t-muted mb-2" size={24} /><p className="t-secondary text-xs">Click to upload project cover</p></>
                    )}
                  </div>
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden"
                  onChange={e => e.target.files[0] && uploadImage(e.target.files[0])} />
              </div>

              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Project Title *</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required
                  className="t-input-field" placeholder="Polyester Yarn Project X" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Client</label>
                  <input value={form.client} onChange={e => setForm(f => ({ ...f, client: e.target.value }))}
                    className="t-input-field" placeholder="Client name" />
                </div>
                <div>
                  <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Category</label>
                  <input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="t-input-field" placeholder="e.g. Industrial, Yarn" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Project Date</label>
                  <input type="date" value={form.project_date} onChange={e => setForm(f => ({ ...f, project_date: e.target.value }))}
                    className="t-input-field" />
                </div>
                <div>
                  <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Project URL</label>
                  <input value={form.project_url} onChange={e => setForm(f => ({ ...f, project_url: e.target.value }))}
                    className="t-input-field" placeholder="https://..." />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Short Teaser</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={2} className="t-input-field resize-none" placeholder="Brief project overview" />
              </div>

              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Full Case Study Content</label>
                <textarea value={form.full_content} onChange={e => setForm(f => ({ ...f, full_content: e.target.value }))}
                  rows={4} className="t-input-field resize-none" placeholder="Detailed project description..." />
              </div>

              <div>
                <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Search Tags (comma separated)</label>
                <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                  className="t-input-field" placeholder="polyester, eco-friendly, yarn" />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-white/5 rounded-lg border t-border">
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.is_featured} onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-xs font-medium t-secondary">Featured</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={!!form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked ? 1 : 0 }))}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                    <span className="text-xs font-medium t-secondary">Active</span>
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium t-secondary">Sort:</label>
                  <input type="number" value={form.sort_order} onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value)||0 }))}
                    className="w-16 t-input-field text-center py-1" />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t t-border">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border t-border t-secondary hover:t-primary transition text-sm">Cancel</button>
                <button type="submit" disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition shadow-lg">
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
