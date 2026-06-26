'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../../../lib/api';
import { ArrowLeft, Save } from 'lucide-react';

export default function NewBlogPage() {
  return <BlogForm />;
}

export function BlogForm({ blog }) {
  const router = useRouter();
  const isEdit = !!blog;
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const initialTags = Array.isArray(blog?.tags)
    ? blog.tags.join(', ')
    : String(blog?.tags || '')
        .replace(/^\[|\]$/g, '')
        .replace(/"/g, '')
        .trim();

  const [form, setForm] = useState({
    title:          blog?.title          || '',
    slug:           blog?.slug           || '',
    excerpt:        blog?.excerpt        || '',
    content:        blog?.content        || '',
    featured_image: blog?.featured_image || '',
    tags:           initialTags,
    status:         blog?.status         || 'published',
    is_featured:    blog?.is_featured    || 0,
    meta_title:     blog?.meta_title     || '',
    meta_desc:      blog?.meta_desc      || '',
  });

  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        ...form,
        tags: String(form.tags || '')
          .split(',')
          .map(tag => tag.trim())
          .filter(Boolean),
      };

      if (isEdit) {
        await API.put(`/blogs/${blog.id}`, payload);
      } else {
        await API.post('/blogs', payload);
      }
      router.push('/dashboard/blogs');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save.');
    }
    setLoading(false);
  };

  const Label = ({ children }) => (
    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{children}</label>
  );

  const inputCls = "w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 transition";

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/8 transition">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">{isEdit ? 'Edit Post' : 'Write New Post'}</h1>
          <p className="text-gray-500 text-sm mt-0.5">Fill in the blog post details</p>
        </div>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">Post Content</h2>
              <div>
                <Label>Title *</Label>
                <input required value={form.title}
                  onChange={e => { set('title', e.target.value); if (!isEdit) set('slug', slugify(e.target.value)); }}
                  placeholder="Blog post title..." className={inputCls} />
              </div>
              <div>
                <Label>Slug *</Label>
                <input required value={form.slug} onChange={e => set('slug', e.target.value)}
                  placeholder="url-friendly-slug" className={`${inputCls} font-mono`} />
              </div>
              <div>
                <Label>Excerpt</Label>
                <textarea value={form.excerpt} onChange={e => set('excerpt', e.target.value)}
                  rows={2} placeholder="Short summary shown in blog listing..."
                  className={`${inputCls} resize-none`} />
              </div>
              <div>
                <Label>Category / Tags</Label>
                <input
                  value={form.tags}
                  onChange={e => set('tags', e.target.value)}
                  placeholder="Industry Insights, Product Updates"
                  className={inputCls}
                />
                <p className="text-xs text-gray-600 mt-1">Use comma separated values. First tag is used as the blog card label.</p>
              </div>
              <div>
                <Label>Content *</Label>
                <textarea required value={form.content} onChange={e => set('content', e.target.value)}
                  rows={14} placeholder="Write your full blog post here... (HTML supported)"
                  className={`${inputCls} resize-none font-mono text-xs leading-relaxed`} />
                <p className="text-xs text-gray-600 mt-1">HTML tags supported. Rich text editor can be added later.</p>
              </div>
            </div>

            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">SEO</h2>
              <div>
                <Label>Meta Title</Label>
                <input value={form.meta_title} onChange={e => set('meta_title', e.target.value)}
                  placeholder="Leave blank to use post title" className={inputCls} />
              </div>
              <div>
                <Label>Meta Description</Label>
                <textarea value={form.meta_desc} onChange={e => set('meta_desc', e.target.value)}
                  rows={2} placeholder="150-160 characters recommended"
                  className={`${inputCls} resize-none`} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">Publish</h2>
              <div>
                <Label>Status</Label>
                <select value={form.status} onChange={e => set('status', e.target.value)}
                  className={inputCls}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-white/[0.06]">
                <div>
                  <p className="text-sm text-gray-300 font-medium">Featured Post</p>
                  <p className="text-xs text-gray-600 mt-0.5">Highlight this post</p>
                </div>
                <button type="button" onClick={() => set('is_featured', form.is_featured ? 0 : 1)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${form.is_featured ? 'bg-blue-600' : 'bg-gray-700'}`}>
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_featured ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>
              <button type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition">
                <Save size={14} /> {loading ? 'Saving...' : isEdit ? 'Update Post' : 'Save Post'}
              </button>
            </div>

            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">Featured Image</h2>
              <input value={form.featured_image} onChange={e => set('featured_image', e.target.value)}
                placeholder="/uploads/blog-image.jpg" className={inputCls} />
              {form.featured_image && (
                <div className="rounded-lg overflow-hidden border border-white/10 aspect-video">
                  <img src={form.featured_image.startsWith('/') ? `${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${form.featured_image}` : form.featured_image}
                    className="w-full h-full object-cover" alt=""
                    onError={e => e.target.style.display = 'none'} />
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
