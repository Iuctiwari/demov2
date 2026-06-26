'use client';
import { useEffect, useState } from 'react';
import API from '../../../lib/api';
import { Plus, Edit, Trash2, Sliders, X, Save, Eye, EyeOff } from 'lucide-react';

export default function SlidersPage() {
  const [sliders, setSliders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing]    = useState(null);
  const [saving, setSaving]      = useState(false);
  const [error, setError]        = useState('');

  const empty = { title: '', subtitle: '', image: '', button_text: '', button_url: '', sort_order: 0, is_active: 1 };
  const [form, setForm] = useState(empty);
  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const fetch = async () => {
    try { const r = await API.get('/sliders/admin/all'); setSliders(r.data.data || []); } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setEditing(null); setForm(empty); setError(''); setShowModal(true); };
  const openEdit = (s) => { setEditing(s); setForm({ title: s.title||'', subtitle: s.subtitle||'', image: s.image||'', button_text: s.button_text||'', button_url: s.button_url||'', sort_order: s.sort_order||0, is_active: s.is_active??1 }); setError(''); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) await API.put(`/sliders/${editing.id}`, form);
      else await API.post('/sliders', form);
      setShowModal(false); fetch();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save.'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this slider?')) return;
    try { await API.delete(`/sliders/${id}`); setSliders(p => p.filter(s => s.id !== id)); } catch (e) { alert('Failed.'); }
  };

  const inputCls = "w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600";
  const Label = ({ c }) => <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{c}</label>;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Sliders</h1>
          <p className="text-gray-500 text-sm mt-0.5">Homepage banner slides</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Plus size={15} /> Add Slide
        </button>
      </div>

      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? <div className="py-20 text-center text-gray-500 text-sm">Loading...</div>
        : sliders.length === 0 ? (
          <div className="flex flex-col items-center py-20">
            <Sliders size={36} className="text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">No slides yet</p>
            <button onClick={openAdd} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition">Add Slide</button>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {sliders.map(s => (
              <div key={s.id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition">
                <div className="w-20 h-12 rounded-lg bg-white/5 border border-white/10 overflow-hidden flex-shrink-0">
                  {s.image
                    ? <img src={s.image.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${s.image}` : s.image} className="w-full h-full object-cover" alt="" />
                    : <div className="w-full h-full flex items-center justify-center"><Sliders size={14} className="text-gray-600" /></div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-200 truncate">{s.title || 'Untitled Slide'}</p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">{s.subtitle || 'No subtitle'}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs px-2 py-1 rounded-full ${s.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-500/10 text-gray-400'}`}>
                    {s.is_active ? 'Active' : 'Hidden'}
                  </span>
                  <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition"><Edit size={14} /></button>
                  <button onClick={() => handleDelete(s.id)} className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition"><Trash2 size={14} /></button>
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
              <h2 className="text-sm font-semibold text-white">{editing ? 'Edit Slide' : 'Add Slide'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition"><X size={16} /></button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">{error}</div>}
              <div><Label c="Title" /><input value={form.title} onChange={e => set('title', e.target.value)} placeholder="Slide headline..." className={inputCls} /></div>
              <div><Label c="Subtitle" /><textarea value={form.subtitle} onChange={e => set('subtitle', e.target.value)} rows={2} placeholder="Supporting text..." className={`${inputCls} resize-none`} /></div>
              <div><Label c="Image URL *" /><input required value={form.image} onChange={e => set('image', e.target.value)} placeholder="/uploads/slide1.jpg" className={inputCls} />
                {form.image && <div className="mt-2 rounded-lg overflow-hidden border border-white/10 aspect-video"><img src={form.image.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${form.image}` : form.image} className="w-full h-full object-cover" onError={e => e.target.style.display='none'} /></div>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label c="Button Text" /><input value={form.button_text} onChange={e => set('button_text', e.target.value)} placeholder="e.g. View Products" className={inputCls} /></div>
                <div><Label c="Button URL" /><input value={form.button_url} onChange={e => set('button_url', e.target.value)} placeholder="/products" className={inputCls} /></div>
              </div>
              <div className="flex items-center justify-between">
                <div><Label c="Sort Order" /><input type="number" value={form.sort_order} onChange={e => set('sort_order', e.target.value)} className="w-24 bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500" /></div>
                <div className="flex items-center gap-3 mt-4">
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
