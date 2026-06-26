'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import API from '../../../lib/api';
import { Plus, Edit, Trash2, Tag, X, Save, Upload, ImagePlus } from 'lucide-react';

function previewMediaUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw) || /^data:/i.test(raw)) return raw;

  const api = (process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined'
    ? `${window.location.protocol}//${window.location.hostname}:5000/api`
    : 'http://localhost:5000/api'
  )).replace(/\/api\/?$/, '');

  return raw.startsWith('/') ? `${api}${raw}` : raw;
}

function normalizeMediaPath(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';

  try {
    const parsed = new URL(raw);
    if (parsed.pathname.startsWith('/uploads/')) return parsed.pathname;
    return raw;
  } catch (_) {
    return raw;
  }
}

function getUploadApiBase() {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || `${window.location.protocol}//${window.location.hostname}:5000/api`;
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [showModal, setShowModal]   = useState(false);
  const [editing, setEditing]       = useState(null);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState('');

  const empty = {
    name: '',
    slug: '',
    parent_id: '',
    description: '',
    image: '',
    meta_title: '',
    meta_desc: '',
    sort_order: 0,
    is_active: 1
  };
  const [form, setForm] = useState(empty);
  const [uploading, setUploading] = useState(false);

  const fetch = async () => {
    try {
      const res = await API.get('/categories/admin/all');
      setCategories(res.data.data || []);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const slugify = s => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const set = (f, v) => setForm(p => ({ ...p, [f]: v }));

  const uploadMediaFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('alt_text', file.name.replace(/\.[^/.]+$/, ''));
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
    const res = await fetch(`${getUploadApiBase().replace(/\/+$/, '')}/media/upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.success) {
      throw new Error(data?.message || 'Upload failed');
    }
    return normalizeMediaPath(data?.data?.url || '');
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const uploadedUrl = await uploadMediaFile(file);
      set('image', uploadedUrl);
    } catch (err) {
      setError(err.message || 'Failed to upload category image.');
    }
    setUploading(false);
    event.target.value = '';
  };

  const openAdd = () => {
    setEditing(null);
    setForm(empty);
    setError('');
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name, slug: cat.slug,
      parent_id: cat.parent_id || '',
      description: cat.description || '',
      image: cat.image || '',
      meta_title: cat.meta_title || '',
      meta_desc: cat.meta_desc || '',
      sort_order: cat.sort_order || 0,
      is_active: cat.is_active ?? 1,
    });
    setError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await API.put(`/categories/${editing.id}`, form);
      } else {
        await API.post('/categories', form);
      }
      setShowModal(false);
      fetch();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save.');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category? Products in it will be uncategorized.')) return;
    try {
      await API.delete(`/categories/${id}`);
      setCategories(p => p.filter(c => c.id !== id));
    } catch (e) { alert('Failed to delete.'); }
  };

  const parentOptions = categories.filter(cat => !cat.parent_id && cat.id !== editing?.id);
  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map(cat => [String(cat.id), cat])),
    [categories]
  );
  const orderedCategories = useMemo(() => {
    const parents = categories.filter(cat => !cat.parent_id);
    const children = categories.filter(cat => cat.parent_id);
    return parents.flatMap(parent => [
      parent,
      ...children.filter(child => String(child.parent_id) === String(parent.id))
    ]);
  }, [categories]);

  const openAddSubcategory = (parent) => {
    setEditing(null);
    setForm({
      ...empty,
      parent_id: parent.id
    });
    setError('');
    setShowModal(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Categories</h1>
          <p className="text-gray-500 text-sm mt-0.5">{categories.length} categories & subcategories</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/subcategories"
            className="flex items-center gap-2 border border-white/10 text-gray-200 hover:text-white hover:bg-white/5 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            View Subcategories
          </Link>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Plus size={15} /> Add Category
          </button>
        </div>
      </div>

      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-gray-500 text-sm">Loading...</div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center py-20">
            <Tag size={36} className="text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">No categories yet</p>
            <button onClick={openAdd} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition">
              Add Category
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Name</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden sm:table-cell">Slug</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden md:table-cell">Description</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {orderedCategories.map(cat => (
                <tr key={cat.id} className="hover:bg-white/[0.02] transition">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                        <Tag size={13} className="text-violet-400" />
                      </div>
                        <div className={cat.parent_id ? 'pl-4 border-l border-white/10' : ''}>
                          <span className="text-sm font-medium text-gray-200">{cat.name}</span>
                          {cat.parent_id ? (
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              Subcategory of {categoryMap[String(cat.parent_id)]?.name || 'Parent'}
                            </p>
                          ) : (
                            <p className="text-[11px] text-gray-500 mt-0.5">Main category</p>
                          )}
                        </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className="text-xs font-mono text-gray-500 bg-white/5 px-2 py-1 rounded">{cat.slug}</span>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span className="text-xs text-gray-500 truncate max-w-[200px] block">{cat.description || '—'}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium
                      ${cat.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-500/10 text-gray-400'}`}>
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      {!cat.parent_id ? (
                        <button onClick={() => openAddSubcategory(cat)} className="p-1.5 rounded-lg text-gray-500 hover:text-emerald-400 hover:bg-emerald-400/10 transition" title="Add subcategory">
                          <Plus size={14} />
                        </button>
                      ) : null}
                      <button onClick={() => openEdit(cat)} className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => handleDelete(cat.id)} className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 overflow-y-auto">
          <div className="bg-[#1a1d27] border border-white/[0.08] rounded-xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <h2 className="text-sm font-semibold text-white">{editing ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto max-h-[calc(90vh-72px)]">
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">{error}</div>}

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Name *</label>
                <input
                  required value={form.name}
                  onChange={e => { set('name', e.target.value); set('slug', slugify(e.target.value)); }}
                  placeholder="e.g. Polyester Yarn"
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Slug *</label>
                <input
                  required value={form.slug}
                  onChange={e => set('slug', e.target.value)}
                  placeholder="auto-generated"
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Parent Category</label>
                <select
                  value={form.parent_id}
                  onChange={e => set('parent_id', e.target.value)}
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="">None (Main Category)</option>
                  {parentOptions.map(option => (
                    <option key={option.id} value={option.id}>{option.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={e => set('description', e.target.value)}
                  rows={3}
                  placeholder="Short category description..."
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 resize-none"
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Category Image</label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs text-blue-400 hover:text-blue-300 transition">
                    <Upload size={13} />
                    {uploading ? 'Uploading...' : 'Upload'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    value={form.image}
                    onChange={e => set('image', e.target.value)}
                    placeholder="/uploads/category.jpg or https://..."
                    className="flex-1 bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                  />
                  <div className="w-10 h-10 rounded-lg border border-white/10 bg-[#0f1117] flex items-center justify-center overflow-hidden">
                    {form.image ? (
                      <img src={previewMediaUrl(form.image)} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImagePlus size={14} className="text-gray-600" />
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Meta Title</label>
                <input
                  value={form.meta_title}
                  onChange={e => set('meta_title', e.target.value)}
                  placeholder="SEO title for category page"
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Meta Description</label>
                <textarea
                  value={form.meta_desc}
                  onChange={e => set('meta_desc', e.target.value)}
                  rows={2}
                  placeholder="SEO description for category page"
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 resize-none"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Sort Order</label>
                  <input
                    type="number" value={form.sort_order}
                    onChange={e => set('sort_order', e.target.value)}
                    className="w-24 bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center gap-3 mt-4">
                  <span className="text-xs text-gray-400">Active</span>
                  <button
                    type="button"
                    onClick={() => set('is_active', form.is_active ? 0 : 1)}
                    className={`relative w-10 h-5 rounded-full transition-colors ${form.is_active ? 'bg-blue-600' : 'bg-gray-700'}`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm transition">
                  Cancel
                </button>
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
