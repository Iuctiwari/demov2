'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../../../lib/api';
import { ArrowLeft, Save } from 'lucide-react';

export default function NewPagePage() {
  return <PageForm />;
}

export function PageForm({ page }) {
  const router = useRouter();
  const isEdit = !!page;
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const [form, setForm] = useState({
    title:      page?.title      || '',
    slug:       page?.slug       || '',
    content:    page?.content    || '',
    status:     page?.status     || 'draft',
    template:   page?.template   || 'default',
    meta_title: page?.meta_title || '',
    meta_desc:  page?.meta_desc  || '',
  });

  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      if (isEdit) {
        await API.put(`/pages/${page.id}`, form);
        router.push(`/dashboard/pages/${page.id}/edit`);
      } else {
        const res = await API.post('/pages', form);
        router.push(`/dashboard/pages/${res.data.id}/edit`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save.');
    }
    setLoading(false);
  };

  const inputCls = "t-input-field";
  const Label = ({ children }) => (
    <label className="block text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">{children}</label>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 rounded-lg t-secondary hover:t-primary hover:bg-black/5 transition">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-xl font-bold t-primary">{isEdit ? 'Page Settings' : 'Add New Page'}</h1>
          <p className="t-secondary text-sm mt-0.5">{isEdit ? 'Update page info then use the Section Builder below' : 'Create page then build sections'}</p>
        </div>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <div className="t-card border rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold t-primary">Page Info</h2>
              <div>
                <Label>Title *</Label>
                <input required value={form.title}
                  onChange={e => { set('title', e.target.value); if (!isEdit) set('slug', slugify(e.target.value)); }}
                  placeholder="e.g. About Us" className={inputCls} />
              </div>
              <div>
                <Label>Slug *</Label>
                <input required value={form.slug} onChange={e => set('slug', e.target.value)}
                  placeholder="about-us" className={`${inputCls} font-mono`} />
                <p className="text-xs t-muted mt-1">yoursite.com/{form.slug}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Status</Label>
                  <select value={form.status} onChange={e => set('status', e.target.value)} className={inputCls}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div>
                  <Label>Template</Label>
                  <select value={form.template} onChange={e => set('template', e.target.value)} className={inputCls}>
                    <option value="default">Default</option>
                    <option value="home">Home</option>
                    <option value="products">Products</option>
                    <option value="contact">Contact</option>
                    <option value="full-width">Full Width</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="t-card border rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold t-primary">SEO</h2>
              <div>
                <Label>Meta Title</Label>
                <input value={form.meta_title} onChange={e => set('meta_title', e.target.value)}
                  placeholder="Leave blank to use page title" className={inputCls} />
              </div>
              <div>
                <Label>Meta Description</Label>
                <textarea value={form.meta_desc} onChange={e => set('meta_desc', e.target.value)}
                  rows={2} className={`${inputCls} resize-none`} />
              </div>
            </div>
          </div>
          <div>
            <div className="t-card border rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold t-primary">Save Page</h2>
              <p className="text-xs t-muted">After saving, you'll be taken to the Section Builder where you can add Hero, About, Products sections and more.</p>
              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition">
                <Save size={14} /> {loading ? 'Saving...' : isEdit ? 'Update Info' : 'Save & Build Sections'}
              </button>
              {isEdit && (
                <a href={`/dashboard/pages/${page.id}/edit`}
                  className="w-full flex items-center justify-center gap-2 border t-border t-secondary hover:t-primary py-2.5 rounded-lg text-sm transition">
                  Go to Section Builder
                </a>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}