'use client';
import { useEffect, useState } from 'react';
import API from '../../../lib/api';
import { Plus, Edit, Trash2, Briefcase, X, Save } from 'lucide-react';

export default function ServicesPage() {
  const [items, setItems]        = useState([]);
  const [loading, setLoading]    = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]    = useState(null);
  const [saving, setSaving]      = useState(false);
  const [error, setError]        = useState('');

  const empty = { title: '', slug: '', short_desc: '', description: '', icon_class: '', image: '', sort_order: 0, is_active: 1 };
  const [form, setForm] = useState(empty);
  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const fetch = async () => {
    try { const r = await API.get('/services/admin/all'); setItems(r.data.data || []); } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const openAdd  = () => { setEditing(null); setForm(empty); setError(''); setShowModal(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({ title: item.title||'', slug: item.slug||'', short_desc: item.short_desc||'', description: item.description||'', icon_class: item.icon_class||'', image: item.image||'', sort_order: item.sort_order||0, is_active: item.is_active??1 });
    setError(''); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) await API.put(`/services/${editing.id}`, form);
      else await API.post('/services', form);
      setShowModal(false); fetch();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this service?')) return;
    try { await API.delete(`/services/${id}`); setItems(p => p.filter(i => i.id !== id)); } catch (e) { alert('Failed.'); }
  };

  const inputCls = "w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600";
  const Label = ({ c }) => <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{c}</label>;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Services</h1>
          <p className="text-gray-500 text-sm mt-0.5">{items.length} services</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus size={15} /> Add Service
        </button>
      </div>

      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? <div className="py-20 text-center text-gray-500 text-sm">Loading...</div>
        : items.length === 0 ? (
          <div className="flex flex-col items-center py-20">
            <Briefcase size={36} className="text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">No services yet</p>
            <button onClick={openAdd} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Add Service</button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Service</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden md:table-cell">Short Description</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {items.map(item => (
                <tr key={item.id} className="hover:bg-white/[0.02] transition">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                        <Briefcase size={14} className="text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-200">{item.title}</p>
                        <p className="text-xs text-gray-500 font-mono">{item.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <p className="text-xs text-gray-500 truncate max-w-[250px]">{item.short_desc || '—'}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${item.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-500/10 text-gray-400'}`}>
                      {item.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition"><Edit size={14} /></button>
                      <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-[#1a1d27] border border-white/[0.08] rounded-xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] sticky top-0 bg-[#1a1d27]">
              <h2 className="text-sm font-semibold text-white">{editing ? 'Edit Service' : 'Add Service'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white"><X size={16} /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">{error}</div>}
              <div><Label c="Title *" /><input required value={form.title} onChange={e => { set('title', e.target.value); if (!editing) set('slug', slugify(e.target.value)); }} placeholder="e.g. Custom Manufacturing" className={inputCls} /></div>
              <div><Label c="Slug *" /><input required value={form.slug} onChange={e => set('slug', e.target.value)} className={`${inputCls} font-mono`} /></div>
              <div><Label c="Short Description" /><textarea value={form.short_desc} onChange={e => set('short_desc', e.target.value)} rows={2} placeholder="Brief summary..." className={`${inputCls} resize-none`} /></div>
              <div><Label c="Full Description" /><textarea value={form.description} onChange={e => set('description', e.target.value)} rows={4} placeholder="Full service details..." className={`${inputCls} resize-none`} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label c="Icon Class" /><input value={form.icon_class} onChange={e => set('icon_class', e.target.value)} placeholder="e.g. fa-cog" className={inputCls} /></div>
                <div><Label c="Sort Order" /><input type="number" value={form.sort_order} onChange={e => set('sort_order', e.target.value)} className={inputCls} /></div>
              </div>
              <div><Label c="Image URL" /><input value={form.image} onChange={e => set('image', e.target.value)} placeholder="/uploads/service.jpg" className={inputCls} /></div>
              <div className="flex items-center justify-between py-2">
                <span className="text-xs text-gray-400">Active</span>
                <button type="button" onClick={() => set('is_active', form.is_active ? 0 : 1)} className={`relative w-10 h-5 rounded-full transition-colors ${form.is_active ? 'bg-blue-600' : 'bg-gray-700'}`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm transition">Cancel</button>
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