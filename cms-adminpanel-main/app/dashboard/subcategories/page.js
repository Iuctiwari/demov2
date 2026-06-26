'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import API from '../../../lib/api';
import { Plus, Edit, Trash2, Layers3, X, Save } from 'lucide-react';

export default function SubcategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const empty = {
    name: '',
    slug: '',
    parent_id: '',
    description: '',
    image: '',
    meta_title: '',
    meta_desc: '',
    sort_order: 0,
    is_active: 1,
  };
  const [form, setForm] = useState(empty);

  const fetchData = async () => {
    try {
      const res = await API.get('/categories/admin/all');
      setCategories(res.data.data || []);
    } catch (_) {
      setCategories([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const slugify = (value) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const parentCategories = useMemo(
    () => categories.filter((item) => !item.parent_id),
    [categories]
  );
  const subcategories = useMemo(
    () => categories.filter((item) => item.parent_id),
    [categories]
  );
  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((item) => [String(item.id), item])),
    [categories]
  );

  const openAdd = () => {
    setEditing(null);
    setForm({
      ...empty,
      parent_id: parentCategories[0]?.id || '',
    });
    setError('');
    setShowModal(true);
  };

  const openEdit = (subcategory) => {
    setEditing(subcategory);
    setForm({
      name: subcategory.name || '',
      slug: subcategory.slug || '',
      parent_id: subcategory.parent_id || '',
      description: subcategory.description || '',
      image: subcategory.image || '',
      meta_title: subcategory.meta_title || '',
      meta_desc: subcategory.meta_desc || '',
      sort_order: subcategory.sort_order || 0,
      is_active: subcategory.is_active ?? 1,
    });
    setError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.parent_id) {
      setError('Please select which category this subcategory belongs to.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      if (editing) {
        await API.put(`/categories/${editing.id}`, form);
      } else {
        await API.post('/categories', form);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save subcategory.');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this subcategory?')) return;
    try {
      await API.delete(`/categories/${id}`);
      setCategories((prev) => prev.filter((item) => item.id !== id));
    } catch (_) {
      alert('Failed to delete.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Subcategories</h1>
          <p className="text-gray-500 text-sm mt-0.5">Each subcategory is linked to a parent category</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/categories"
            className="flex items-center gap-2 border border-white/10 text-gray-200 hover:text-white hover:bg-white/5 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            View Categories
          </Link>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Plus size={15} /> Add Subcategory
          </button>
        </div>
      </div>

      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-gray-500 text-sm">Loading subcategories...</div>
        ) : subcategories.length === 0 ? (
          <div className="flex flex-col items-center py-20">
            <Layers3 size={36} className="text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">No subcategories yet</p>
            <button onClick={openAdd} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition">
              Add Subcategory
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Subcategory</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Belongs To</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden md:table-cell">Slug</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {subcategories.map((subcategory) => (
                <tr key={subcategory.id} className="hover:bg-white/[0.02] transition">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                        <Layers3 size={13} className="text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-200">{subcategory.name}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{subcategory.description || 'No description'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-gray-300">{categoryMap[String(subcategory.parent_id)]?.name || 'Unknown category'}</span>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span className="text-xs font-mono text-gray-500 bg-white/5 px-2 py-1 rounded">{subcategory.slug}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      subcategory.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-500/10 text-gray-400'
                    }`}>
                      {subcategory.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => openEdit(subcategory)} className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => handleDelete(subcategory.id)} className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition">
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

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 overflow-y-auto">
          <div className="bg-[#1a1d27] border border-white/[0.08] rounded-xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-hidden my-6">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <h2 className="text-sm font-semibold text-white">{editing ? 'Edit Subcategory' : 'Add Subcategory'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto max-h-[calc(90vh-72px)]">
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-3 py-2 rounded-lg">{error}</div>}

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Parent Category *</label>
                <select
                  required
                  value={form.parent_id}
                  onChange={(e) => set('parent_id', e.target.value)}
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="">Select category</option>
                  {parentCategories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Subcategory Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => {
                    set('name', e.target.value);
                    set('slug', slugify(e.target.value));
                  }}
                  placeholder="e.g. PVC Tarpaulin"
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Slug *</label>
                <input
                  required
                  value={form.slug}
                  onChange={(e) => set('slug', e.target.value)}
                  placeholder="auto-generated"
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  rows={3}
                  placeholder="Short subcategory description..."
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Sort Order</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => set('sort_order', e.target.value)}
                    className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex items-center justify-between mt-6">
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
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 text-gray-400 hover:text-white text-sm transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition"
                >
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
