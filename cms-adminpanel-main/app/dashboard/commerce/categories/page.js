'use client';

import { useEffect, useMemo, useState } from 'react';
import API from '../../../../lib/api';
import { Edit, FolderTree, Plus, Save, Search, Tag, Trash2, X } from 'lucide-react';

const emptyForm = {
  name: '',
  slug: '',
  parent_id: '',
  description: '',
  sort_order: 0,
  is_active: 1
};

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
      <p className="text-[11px] uppercase tracking-wider text-gray-500">{label}</p>
      <p className="text-lg font-bold text-white mt-1">{value}</p>
      {hint ? <p className="text-xs text-gray-500 mt-1">{hint}</p> : null}
    </div>
  );
}

function CategoryModal({ open, editing, categories, form, setForm, saving, error, onClose, onSubmit }) {
  if (!open) return null;

  const parentOptions = categories.filter((item) => !item.parent_id && item.id !== editing?.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-white/[0.08] bg-[#151922] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div>
            <h3 className="text-white font-semibold">{editing ? 'Edit Commerce Category' : 'Add Commerce Category'}</h3>
            <p className="text-xs text-gray-500 mt-1">Dedicated category manager for the Commerce Suite module.</p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-white transition">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4">
          {error ? <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</div> : null}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((previous) => ({ ...previous, name: e.target.value, slug: slugify(e.target.value) }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Slug</span>
              <input
                required
                value={form.slug}
                onChange={(e) => setForm((previous) => ({ ...previous, slug: e.target.value }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Parent Category</span>
              <select
                value={form.parent_id}
                onChange={(e) => setForm((previous) => ({ ...previous, parent_id: e.target.value }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              >
                <option value="">None</option>
                {parentOptions.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Sort Order</span>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm((previous) => ({ ...previous, sort_order: e.target.value }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              />
            </label>
          </div>

          <label className="space-y-1.5 block">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Description</span>
            <textarea
              value={form.description}
              onChange={(e) => setForm((previous) => ({ ...previous, description: e.target.value }))}
              rows={4}
              className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500 resize-none"
            />
          </label>

          <label className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0f1117] px-3 py-3">
            <div>
              <p className="text-sm font-medium text-gray-200">Active Category</p>
              <p className="text-xs text-gray-500 mt-1">Inactive categories remain in admin but can be hidden from commerce flows.</p>
            </div>
            <button
              type="button"
              onClick={() => setForm((previous) => ({ ...previous, is_active: previous.is_active ? 0 : 1 }))}
              className={`relative h-6 w-11 rounded-full transition ${form.is_active ? 'bg-blue-600' : 'bg-gray-700'}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </label>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 transition">
              <Save size={14} /> {saving ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CommerceCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [catalog, setCatalog] = useState({ items: [], grouped: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedParentId, setSelectedParentId] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function fetchData() {
    setLoading(true);
    try {
      const [categoryRes, catalogRes] = await Promise.all([
        API.get('/categories'),
        API.get('/admin/product-display/catalog/list')
      ]);
      setCategories(categoryRes.data?.data || []);
      setCatalog(catalogRes.data?.data || { items: [], grouped: [] });
    } catch (_) {
      setCategories([]);
      setCatalog({ items: [], grouped: [] });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  const parents = useMemo(
    () => categories.filter((item) => !item.parent_id),
    [categories]
  );

  const children = useMemo(
    () => categories.filter((item) => item.parent_id),
    [categories]
  );

  const productCounts = useMemo(() => {
    const counts = new Map();
    (catalog.items || []).forEach((item) => {
      if (item.category_id) counts.set(`category:${item.category_id}`, (counts.get(`category:${item.category_id}`) || 0) + 1);
      if (item.subcategory_id) counts.set(`subcategory:${item.subcategory_id}`, (counts.get(`subcategory:${item.subcategory_id}`) || 0) + 1);
    });
    return counts;
  }, [catalog.items]);

  const filteredParents = useMemo(() => parents.filter((item) => {
    const matchesSelected = !selectedParentId || String(item.id) === String(selectedParentId);
    const matchesSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.slug.toLowerCase().includes(search.toLowerCase());
    return matchesSelected && matchesSearch;
  }), [parents, search, selectedParentId]);

  const inactiveCount = useMemo(
    () => categories.filter((item) => !item.is_active).length,
    [categories]
  );

  function openAdd(parentId = '') {
    setEditing(null);
    setForm({ ...emptyForm, parent_id: parentId });
    setError('');
    setShowModal(true);
  }

  function openEdit(item) {
    setEditing(item);
    setForm({
      name: item.name || '',
      slug: item.slug || '',
      parent_id: item.parent_id || '',
      description: item.description || '',
      sort_order: item.sort_order || 0,
      is_active: item.is_active ?? 1
    });
    setError('');
    setShowModal(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await API.put(`/categories/${editing.id}`, form);
      } else {
        await API.post('/categories', form);
      }
      setShowModal(false);
      await fetchData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this category? Products in it may become uncategorized.')) return;
    try {
      await API.delete(`/categories/${id}`);
      await fetchData();
    } catch (_) {
      alert('Failed to delete category.');
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Commerce Categories</h2>
          <p className="text-sm text-gray-500 mt-1">
            Separate category control center with tree view, product counts and subcategory management.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={fetchData} className="rounded-xl border border-white/10 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition">
            Refresh
          </button>
          <button type="button" onClick={() => openAdd('')} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white transition">
            <Plus size={15} /> Add Category
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <StatCard label="Main Categories" value={parents.length} hint="Top-level commerce groups" />
        <StatCard label="Subcategories" value={children.length} hint="Nested drill-down buckets" />
        <StatCard label="Inactive" value={inactiveCount} hint="Review and reactivate when needed" />
        <StatCard label="Mapped Products" value={(catalog.items || []).length} hint="Products currently visible in catalog data" />
      </div>

      <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_220px_180px] gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search category name or slug..."
              className="w-full rounded-xl bg-[#11151f] border border-white/[0.08] pl-9 pr-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={selectedParentId}
            onChange={(e) => setSelectedParentId(e.target.value)}
            className="rounded-xl bg-[#11151f] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
          >
            <option value="">All parent categories</option>
            {parents.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedParentId('');
            }}
            className="rounded-xl border border-white/10 px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-[1fr_320px] gap-5">
        <div className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] py-24 text-center text-sm text-gray-500">Loading categories...</div>
          ) : filteredParents.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] py-24 text-center">
              <FolderTree size={36} className="text-gray-700 mx-auto mb-3" />
              <p className="text-gray-300 font-medium">No categories found</p>
              <p className="text-sm text-gray-500 mt-1">Create a category or clear filters.</p>
            </div>
          ) : (
            filteredParents.map((parent) => {
              const subRows = children.filter((item) => String(item.parent_id) === String(parent.id));
              return (
                <div key={parent.id} className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] overflow-hidden">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.06] px-5 py-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl border border-blue-500/20 bg-blue-500/10 flex items-center justify-center">
                          <Tag size={16} className="text-blue-300" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-white">{parent.name}</h3>
                          <p className="text-xs text-gray-500 mt-1">{parent.slug} · {productCounts.get(`category:${parent.id}`) || 0} products</p>
                        </div>
                      </div>
                      {parent.description ? <p className="text-sm text-gray-500 mt-3 max-w-3xl">{parent.description}</p> : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => openAdd(parent.id)} className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300 hover:bg-emerald-500/15 transition">
                        Add Subcategory
                      </button>
                      <button type="button" onClick={() => openEdit(parent)} className="rounded-xl border border-white/10 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition">
                        <span className="inline-flex items-center gap-2"><Edit size={14} /> Edit</span>
                      </button>
                      <button type="button" onClick={() => handleDelete(parent.id)} className="rounded-xl border border-red-500/20 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition">
                        <span className="inline-flex items-center gap-2"><Trash2 size={14} /> Delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-3">
                    {subRows.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/[0.08] bg-[#11151f] px-4 py-5 text-sm text-gray-500">
                        No subcategories yet. Add one for deeper product grouping.
                      </div>
                    ) : (
                      subRows.map((item) => (
                        <div key={item.id} className="rounded-xl border border-white/[0.06] bg-[#11151f] px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-medium text-gray-200">{item.name}</p>
                            <p className="text-xs text-gray-500 mt-1">{item.slug} · {productCounts.get(`subcategory:${item.id}`) || 0} products</p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-full px-2 py-1 text-[11px] ${item.is_active ? 'bg-emerald-500/10 text-emerald-300' : 'bg-gray-500/10 text-gray-400'}`}>
                              {item.is_active ? 'Active' : 'Inactive'}
                            </span>
                            <button type="button" onClick={() => openEdit(item)} className="rounded-lg px-2.5 py-1.5 text-xs text-gray-300 hover:text-white hover:bg-white/[0.04] transition">
                              Edit
                            </button>
                            <button type="button" onClick={() => handleDelete(item.id)} className="rounded-lg px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition">
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
            <h3 className="text-sm font-semibold text-white">Category Distribution</h3>
            <p className="text-xs text-gray-500 mt-1">Live product load per main category from the commerce catalog API.</p>
            <div className="mt-4 space-y-3">
              {parents.length === 0 ? (
                <p className="text-sm text-gray-500">No categories created yet.</p>
              ) : (
                parents.map((item) => (
                  <div key={item.id} className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-gray-200">{item.name}</p>
                      <span className="text-xs text-gray-500">{productCounts.get(`category:${item.id}`) || 0} products</span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2">
                      {children.filter((child) => String(child.parent_id) === String(item.id)).length} subcategories
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
            <h3 className="text-sm font-semibold text-white">Admin Guidance</h3>
            <p className="text-xs text-gray-500 mt-1">Recommended workflow for category-first commerce management.</p>
            <div className="mt-4 space-y-3 text-sm text-gray-400">
              <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">Create main categories first, then attach subcategories for product drill-down.</div>
              <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">Use product counts to spot empty groups and rebalance catalog structure.</div>
              <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">Keep inactive categories for future reuse instead of deleting where possible.</div>
            </div>
          </div>
        </div>
      </div>

      <CategoryModal
        open={showModal}
        editing={editing}
        categories={categories}
        form={form}
        setForm={setForm}
        saving={saving}
        error={error}
        onClose={() => setShowModal(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
