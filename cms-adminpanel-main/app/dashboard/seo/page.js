'use client';
import { useEffect, useState } from 'react';
import API from '../../../lib/api';
import { Save, Search, Globe } from 'lucide-react';

const pages = [
  { id: 'homepage',  label: 'Homepage' },
  { id: 'about',     label: 'About Us' },
  { id: 'products',  label: 'Products' },
  { id: 'services',  label: 'Services' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'blog',      label: 'Blog' },
  { id: 'gallery',   label: 'Gallery' },
  { id: 'contact',   label: 'Contact' },
];

export default function SeoPage() {
  const [activePage, setActivePage] = useState('homepage');
  const [data, setData]             = useState({});
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [saved, setSaved]           = useState(false);

  const [form, setForm] = useState({
    meta_title: '', meta_desc: '', og_title: '',
    og_description: '', og_image: '', robots: 'index, follow',
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get('/settings/seo');
        const map = {};
        (res.data.data || []).forEach(row => { map[row.page_identifier] = row; });
        setData(map);
        if (map[activePage]) setForm(map[activePage]);
      } catch (e) {}
      setLoading(false);
    };
    fetch();
  }, []);

  const switchPage = (pid) => {
    setActivePage(pid);
    setSaved(false);
    if (data[pid]) {
      setForm({
        meta_title:    data[pid].meta_title    || '',
        meta_desc:     data[pid].meta_desc     || '',
        og_title:      data[pid].og_title      || '',
        og_description:data[pid].og_description|| '',
        og_image:      data[pid].og_image      || '',
        robots:        data[pid].robots        || 'index, follow',
      });
    } else {
      setForm({ meta_title: '', meta_desc: '', og_title: '', og_description: '', og_image: '', robots: 'index, follow' });
    }
  };

  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const handleSave = async () => {
    setSaving(true); setSaved(false);
    try {
      await API.post('/settings/seo', { page_identifier: activePage, ...form });
      setData(p => ({ ...p, [activePage]: { page_identifier: activePage, ...form } }));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) { alert('Failed to save SEO settings.'); }
    setSaving(false);
  };

  const inputCls  = "t-input-field";
  const Label = ({ children, hint }) => (
    <div className="mb-1.5">
      <label className="block text-xs font-semibold t-secondary uppercase tracking-wider">{children}</label>
      {hint && <p className="text-xs t-muted mt-0.5">{hint}</p>}
    </div>
  );

  const metaTitleLen = form.meta_title?.length || 0;
  const metaDescLen  = form.meta_desc?.length || 0;

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold t-primary flex items-center gap-2">
            <Search size={18} /> SEO Settings
          </h1>
          <p className="t-secondary text-sm mt-0.5">Manage meta tags and Open Graph data per page</p>
        </div>
        <button onClick={handleSave} disabled={saving || loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Save size={14} /> {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Page SEO'}
        </button>
      </div>

      {saved && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-sm px-4 py-3 rounded-lg">
          SEO settings saved for {pages.find(p => p.id === activePage)?.label}!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">

        {/* Page list */}
        <div className="t-card border rounded-xl p-2 space-y-0.5 h-fit">
          {pages.map(p => (
            <button key={p.id} onClick={() => switchPage(p.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm transition text-left
                ${activePage === p.id ? 'bg-blue-600 text-white' : 't-secondary hover:t-primary hover:bg-black/5'}`}>
              <Globe size={13} className="flex-shrink-0" />
              {p.label}
              {data[p.id]?.meta_title && activePage !== p.id && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
              )}
            </button>
          ))}
        </div>

        {/* SEO form */}
        <div className="lg:col-span-3 space-y-4">
          {loading ? (
            <div className="t-card border rounded-xl py-20 text-center t-secondary text-sm">Loading...</div>
          ) : (
            <>
              {/* Google preview */}
              <div className="t-card border rounded-xl p-5">
                <p className="text-xs font-semibold t-muted uppercase tracking-wider mb-3">Google Preview</p>
                <div className="space-y-0.5">
                  <p className="text-blue-600 text-base font-medium truncate">
                    {form.meta_title || `${pages.find(p => p.id === activePage)?.label} — Your Site`}
                  </p>
                  <p className="text-xs text-emerald-700">https://yoursite.com/{activePage === 'homepage' ? '' : activePage}</p>
                  <p className="text-sm t-secondary line-clamp-2">
                    {form.meta_desc || 'No meta description set. Add one below to improve click-through rates.'}
                  </p>
                </div>
              </div>

              {/* Meta fields */}
              <div className="t-card border rounded-xl p-5 space-y-4">
                <h2 className="text-sm font-semibold t-primary">Meta Tags</h2>

                <div>
                  <Label hint="50-60 characters recommended">Meta Title</Label>
                  <input value={form.meta_title} onChange={e => set('meta_title', e.target.value)}
                    placeholder="Page title for search engines..." className={inputCls} />
                  <p className={`text-xs mt-1 ${metaTitleLen > 60 ? 'text-red-500' : 't-muted'}`}>
                    {metaTitleLen}/60 characters
                  </p>
                </div>

                <div>
                  <Label hint="150-160 characters recommended">Meta Description</Label>
                  <textarea value={form.meta_desc} onChange={e => set('meta_desc', e.target.value)}
                    rows={3} placeholder="Page description shown in search results..."
                    className={`${inputCls} resize-none`} />
                  <p className={`text-xs mt-1 ${metaDescLen > 160 ? 'text-red-500' : 't-muted'}`}>
                    {metaDescLen}/160 characters
                  </p>
                </div>

                <div>
                  <Label>Robots</Label>
                  <select value={form.robots} onChange={e => set('robots', e.target.value)} className={inputCls}>
                    <option value="index, follow">Index, Follow (default)</option>
                    <option value="noindex, follow">No Index, Follow</option>
                    <option value="index, nofollow">Index, No Follow</option>
                    <option value="noindex, nofollow">No Index, No Follow</option>
                  </select>
                </div>
              </div>

              {/* OG fields */}
              <div className="t-card border rounded-xl p-5 space-y-4">
                <h2 className="text-sm font-semibold t-primary">Open Graph (Social Sharing)</h2>
                <p className="text-xs t-muted -mt-2">Controls how this page appears when shared on Facebook, LinkedIn, WhatsApp etc.</p>

                <div>
                  <Label>OG Title</Label>
                  <input value={form.og_title} onChange={e => set('og_title', e.target.value)}
                    placeholder="Leave blank to use Meta Title" className={inputCls} />
                </div>

                <div>
                  <Label>OG Description</Label>
                  <textarea value={form.og_description} onChange={e => set('og_description', e.target.value)}
                    rows={2} placeholder="Leave blank to use Meta Description"
                    className={`${inputCls} resize-none`} />
                </div>

                <div>
                  <Label hint="Recommended: 1200x630px">OG Image URL</Label>
                  <input value={form.og_image} onChange={e => set('og_image', e.target.value)}
                    placeholder="/uploads/og-homepage.jpg" className={inputCls} />
                  {form.og_image && (
                    <div className="mt-2 rounded-lg overflow-hidden border t-border aspect-video w-48">
                      <img src={form.og_image.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${form.og_image}` : form.og_image}
                        className="w-full h-full object-cover"
                        onError={e => e.target.style.display = 'none'} />
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
