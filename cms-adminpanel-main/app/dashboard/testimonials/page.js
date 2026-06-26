'use client';
import { useEffect, useState } from 'react';
import API from '../../../lib/api';
import { Plus, Edit, Trash2, Star, X, Save } from 'lucide-react';

export default function TestimonialsPage() {
  const [items, setItems]        = useState([]);
  const [loading, setLoading]    = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]    = useState(null);
  const [saving, setSaving]      = useState(false);
  const [error, setError]        = useState('');

  const empty = { client_name: '', designation: '', company: '', message: '', rating: 5, avatar: '', is_featured: 0, is_active: 1, sort_order: 0 };
  const [form, setForm] = useState(empty);
  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const fetch = async () => {
    try { const r = await API.get('/testimonials/admin/all'); setItems(r.data.data || []); } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const openAdd  = () => { setEditing(null); setForm(empty); setError(''); setShowModal(true); };
  const openEdit = (item) => {
    setEditing(item);
    setForm({ client_name: item.client_name||'', designation: item.designation||'', company: item.company||'', message: item.message||'', rating: item.rating||5, avatar: item.avatar||'', is_featured: item.is_featured||0, is_active: item.is_active??1, sort_order: item.sort_order||0 });
    setError(''); setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) await API.put(`/testimonials/${editing.id}`, form);
      else await API.post('/testimonials', form);
      setShowModal(false); fetch();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this testimonial?')) return;
    try { await API.delete(`/testimonials/${id}`); setItems(p => p.filter(i => i.id !== id)); } catch (e) { alert('Failed.'); }
  };

  const inputCls = "w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600";
  const Label = ({ c }) => <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{c}</label>;

  const Stars = ({ count }) => (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={12} className={i <= count ? 'text-amber-400 fill-amber-400' : 'text-gray-700'} />
      ))}
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Testimonials</h1>
          <p className="text-gray-500 text-sm mt-0.5">{items.length} reviews</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus size={15} /> Add Testimonial
        </button>
      </div>

      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? <div className="py-20 text-center text-gray-500 text-sm">Loading...</div>
        : items.length === 0 ? (
          <div className="flex flex-col items-center py-20">
            <Star size={36} className="text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">No testimonials yet</p>
            <button onClick={openAdd} className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">Add Testimonial</button>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {items.map(item => (
              <div key={item.id} className="flex items-start gap-4 px-5 py-4 hover:bg-white/[0.02] transition">
                <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 overflow-hidden flex-shrink-0">
                  {item.avatar
                    ? <img src={item.avatar.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${item.avatar}` : item.avatar} className="w-full h-full object-cover" alt="" />
                    : <div className="w-full h-full flex items-center justify-center text-sm font-bold text-gray-500">{item.client_name?.[0]}</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-gray-200">{item.client_name}</p>
                    {item.designation && <span className="text-xs text-gray-500">{item.designation}</span>}
                    {item.company && <span className="text-xs text-gray-600">@ {item.company}</span>}
                  </div>
                  <Stars count={item.rating} />
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.message}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs px-2 py-1 rounded-full ${item.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-500/10 text-gray-400'}`}>
                    {item.is_active ? 'Active' : 'Hidden'}
                  </span>
                  <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition"><Edit size={14} /></button>
                  <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="bg-[#1a1d27] border border-white/[0.08] rounded-xl w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] sticky top-0 bg-[#1a1d27]">
              <h2 className="text-sm font-semibold text-white">{editing ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white"><X size={16} /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">{error}</div>}
              <div className="grid grid-cols-2 gap-3">
                <div><Label c="Client Name *" /><input required value={form.client_name} onChange={e => set('client_name', e.target.value)} placeholder="John Smith" className={inputCls} /></div>
                <div><Label c="Company" /><input value={form.company} onChange={e => set('company', e.target.value)} placeholder="ABC Corp" className={inputCls} /></div>
              </div>
              <div><Label c="Designation" /><input value={form.designation} onChange={e => set('designation', e.target.value)} placeholder="e.g. CEO" className={inputCls} /></div>
              <div>
                <Label c="Rating" />
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(i => (
                    <button key={i} type="button" onClick={() => set('rating', i)}
                      className={`p-1 rounded transition ${i <= form.rating ? 'text-amber-400' : 'text-gray-700 hover:text-amber-400'}`}>
                      <Star size={20} className={i <= form.rating ? 'fill-amber-400' : ''} />
                    </button>
                  ))}
                  <span className="text-xs text-gray-500 self-center ml-1">{form.rating}/5</span>
                </div>
              </div>
              <div><Label c="Message *" /><textarea required value={form.message} onChange={e => set('message', e.target.value)} rows={4} placeholder="Client review..." className={`${inputCls} resize-none`} /></div>
              <div><Label c="Avatar URL" /><input value={form.avatar} onChange={e => set('avatar', e.target.value)} placeholder="/uploads/avatar.jpg" className={inputCls} /></div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400">Featured</span>
                  <button type="button" onClick={() => set('is_featured', form.is_featured ? 0 : 1)} className={`relative w-10 h-5 rounded-full transition-colors ${form.is_featured ? 'bg-amber-500' : 'bg-gray-700'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_featured ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400">Active</span>
                  <button type="button" onClick={() => set('is_active', form.is_active ? 0 : 1)} className={`relative w-10 h-5 rounded-full transition-colors ${form.is_active ? 'bg-blue-600' : 'bg-gray-700'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </div>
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
