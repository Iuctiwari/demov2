'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import API from '../../../../lib/api';
import {
  CheckSquare,
  Edit,
  Eye,
  EyeOff,
  Layers3,
  Package,
  Plus,
  Search,
  Square,
  Star,
  Trash2
} from 'lucide-react';

function mediaPreviewUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;

  const api = (process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined'
    ? `${window.location.protocol}//${window.location.hostname}:5000/api`
    : 'http://localhost:5000/api'
  )).replace(/\/api\/?$/, '');

  return raw.startsWith('/') ? `${api}${raw}` : raw;
}

function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="py-24 text-center">
      <Icon size={36} className="text-gray-700 mx-auto mb-3" />
      <p className="text-gray-300 font-medium">{title}</p>
      <p className="text-sm text-gray-500 mt-1">{text}</p>
    </div>
  );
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

function QuickEditModal({ open, product, categories, onClose, onSave }) {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!product) {
      setForm(null);
      return;
    }
    setForm({
      name: product.name || '',
      price: product.price || '',
      sku: product.sku || '',
      category_id: product.category_id || '',
      subcategory_id: product.subcategory_id || '',
      status: product.status || 'active',
      is_featured: !!product.is_featured
    });
  }, [product]);

  if (!open || !form || !product) return null;

  const parentCategories = categories.filter((item) => !item.parent_id);
  const subcategories = categories.filter((item) => String(item.parent_id || '') === String(form.category_id || ''));

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...product,
        ...form,
        category_id: form.category_id || null,
        subcategory_id: form.subcategory_id || null,
        is_featured: form.is_featured ? 1 : 0
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-white/[0.08] bg-[#151922] shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <div>
            <h3 className="text-white font-semibold">Quick Edit Product</h3>
            <p className="text-xs text-gray-500 mt-1">Update high-frequency fields without leaving the list.</p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-white transition">
            Close
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Product Name</span>
              <input
                value={form.name}
                onChange={(e) => setForm((previous) => ({ ...previous, name: e.target.value }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">SKU</span>
              <input
                value={form.sku}
                onChange={(e) => setForm((previous) => ({ ...previous, sku: e.target.value }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Price</span>
              <input
                value={form.price}
                onChange={(e) => setForm((previous) => ({ ...previous, price: e.target.value }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              />
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Status</span>
              <select
                value={form.status}
                onChange={(e) => setForm((previous) => ({ ...previous, status: e.target.value }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Category</span>
              <select
                value={form.category_id}
                onChange={(e) => setForm((previous) => ({ ...previous, category_id: e.target.value, subcategory_id: '' }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              >
                <option value="">No category</option>
                {parentCategories.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Subcategory</span>
              <select
                value={form.subcategory_id}
                onChange={(e) => setForm((previous) => ({ ...previous, subcategory_id: e.target.value }))}
                className="w-full rounded-xl bg-[#0f1117] border border-white/[0.08] px-3 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
              >
                <option value="">No subcategory</option>
                {subcategories.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0f1117] px-3 py-3">
            <div>
              <p className="text-sm font-medium text-gray-200">Featured Product</p>
              <p className="text-xs text-gray-500 mt-1">Enable homepage and priority placements.</p>
            </div>
            <button
              type="button"
              onClick={() => setForm((previous) => ({ ...previous, is_featured: !previous.is_featured }))}
              className={`relative h-6 w-11 rounded-full transition ${form.is_featured ? 'bg-blue-600' : 'bg-gray-700'}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${form.is_featured ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </button>
          </label>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 transition">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CommerceProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState([]);
  const [catalog, setCatalog] = useState({ items: [], grouped: [], totals: { status_counts: {} } });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selection, setSelection] = useState([]);
  const [bulkAction, setBulkAction] = useState('activate');
  const [processingBulk, setProcessingBulk] = useState(false);
  const [quickEditTarget, setQuickEditTarget] = useState(null);
  const [tableMode, setTableMode] = useState(searchParams.get('density') || 'comfortable');
  const [message, setMessage] = useState('');
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    subcategory: searchParams.get('subcategory') || '',
    status: searchParams.get('status') || '',
    featured: searchParams.get('featured') || '',
    view: searchParams.get('view') || 'table'
  });
  const [deleting, setDeleting] = useState(null);

  async function fetchProducts(nextSearch = search, nextFilters = filters) {
    setLoading(true);
    setMessage('');
    try {
      const [productsRes, optionsRes, catalogRes] = await Promise.all([
        API.get('/products/admin/all'),
        API.get('/admin/product-display/options/all'),
        API.get(`/admin/product-display/catalog/list?${new URLSearchParams({
          ...(nextSearch ? { search: nextSearch } : {}),
          ...(nextFilters.category ? { category_id: nextFilters.category } : {}),
          ...(nextFilters.subcategory ? { subcategory_id: nextFilters.subcategory } : {}),
          ...(nextFilters.status ? { status: nextFilters.status } : {}),
          ...(nextFilters.featured !== '' ? { featured: nextFilters.featured } : {})
        }).toString()}`)
      ]);

      setProducts(productsRes.data?.data || []);
      setCategories(optionsRes.data?.data?.categories || []);
      setCatalog(catalogRes.data?.data || { items: [], grouped: [], totals: { status_counts: {} } });
    } catch (_) {
      setProducts([]);
      setCategories([]);
      setCatalog({ items: [], grouped: [], totals: { status_counts: {} } });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts(search, filters);
  }, []);

  const parentCategories = useMemo(
    () => categories.filter((item) => !item.parent_id),
    [categories]
  );

  const subcategories = useMemo(
    () => categories.filter((item) => String(item.parent_id || '') === String(filters.category || '')),
    [categories, filters.category]
  );

  const filtered = useMemo(() => {
    const searchLower = search.toLowerCase();
    return products.filter((item) => {
      const searchMatch = !searchLower ||
        item.name?.toLowerCase().includes(searchLower) ||
        item.sku?.toLowerCase().includes(searchLower);

      const categoryMatch = !filters.category || String(item.category_id || '') === String(filters.category);
      const subcategoryMatch = !filters.subcategory || String(item.subcategory_id || '') === String(filters.subcategory);
      const statusMatch = !filters.status || item.status === filters.status;
      const featuredMatch = filters.featured === '' || Number(item.is_featured ? 1 : 0) === Number(filters.featured);

      return searchMatch && categoryMatch && subcategoryMatch && statusMatch && featuredMatch;
    });
  }, [products, search, filters.category, filters.subcategory, filters.status, filters.featured]);

  const selectedRows = useMemo(
    () => filtered.filter((item) => selection.includes(item.id)),
    [filtered, selection]
  );

  const categoryCounts = useMemo(() => {
    const map = new Map();
    filtered.forEach((item) => {
      const key = item.category_name || 'Uncategorized';
      const current = map.get(key) || { name: key, total: 0, active: 0, featured: 0 };
      current.total += 1;
      if (item.status === 'active') current.active += 1;
      if (item.is_featured) current.featured += 1;
      map.set(key, current);
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  const viewRows = useMemo(
    () => tableMode === 'compact' ? 'py-2.5' : 'py-4',
    [tableMode]
  );

  function resetSelection() {
    setSelection([]);
  }

  async function applyFilters() {
    resetSelection();
    await fetchProducts(search, filters);
  }

  function toggleSelection(id) {
    setSelection((previous) => previous.includes(id)
      ? previous.filter((item) => item !== id)
      : [...previous, id]
    );
  }

  function toggleSelectAll() {
    if (selectedRows.length === filtered.length && filtered.length > 0) {
      resetSelection();
      return;
    }
    setSelection(filtered.map((item) => item.id));
  }

  async function refreshAfterMutation(text) {
    await fetchProducts(search, filters);
    resetSelection();
    setMessage(text);
  }

  async function handleDelete(id) {
    if (!confirm('Delete this product?')) return;
    setDeleting(id);
    try {
      await API.delete(`/products/${id}`);
      await refreshAfterMutation('Product deleted successfully.');
    } catch (_) {
      alert('Failed to delete product.');
    } finally {
      setDeleting(null);
    }
  }

  async function handleToggle(product) {
    try {
      await API.put(`/products/${product.id}`, {
        ...product,
        status: product.status === 'active' ? 'inactive' : 'active'
      });
      await refreshAfterMutation('Product status updated.');
    } catch (_) {}
  }

  async function handleQuickEditSave(payload) {
    await API.put(`/products/${payload.id}`, payload);
    await refreshAfterMutation('Quick edit applied successfully.');
  }

  async function handleBulkAction() {
    if (!selection.length) return;
    if (bulkAction === 'delete' && !confirm(`Delete ${selection.length} selected products?`)) return;

    setProcessingBulk(true);
    try {
      for (const id of selection) {
        const current = products.find((item) => item.id === id);
        if (!current) continue;

        if (bulkAction === 'delete') {
          await API.delete(`/products/${id}`);
          continue;
        }

        if (bulkAction === 'activate') {
          await API.put(`/products/${id}`, { ...current, status: 'active' });
          continue;
        }

        if (bulkAction === 'deactivate') {
          await API.put(`/products/${id}`, { ...current, status: 'inactive' });
          continue;
        }

        if (bulkAction === 'feature') {
          await API.put(`/products/${id}`, { ...current, is_featured: 1 });
          continue;
        }

        if (bulkAction === 'unfeature') {
          await API.put(`/products/${id}`, { ...current, is_featured: 0 });
        }
      }

      await refreshAfterMutation(`Bulk action "${bulkAction}" completed for ${selection.length} products.`);
    } catch (_) {
      alert('Bulk action failed.');
    } finally {
      setProcessingBulk(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Commerce Products</h2>
          <p className="text-sm text-gray-500 mt-1">
            Separate product control center with bulk actions, category insights, quick edit and table controls.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fetchProducts(search, filters)}
            className="rounded-xl border border-white/10 px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition"
          >
            Refresh
          </button>
          <Link
            href="/dashboard/commerce/products/new"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
          >
            <Plus size={15} /> Add Product
          </Link>
        </div>
      </div>

      {message ? (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">{message}</div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        <StatCard label="Filtered Products" value={filtered.length} hint="Based on current search and filters" />
        <StatCard label="Active" value={catalog.totals?.status_counts?.active || 0} hint="Ready for storefront display" />
        <StatCard label="Featured" value={catalog.totals?.featured_products || 0} hint="Promoted product count" />
        <StatCard label="Category Buckets" value={categoryCounts.length} hint="Visible category groups in current view" />
        <StatCard label="Selected" value={selection.length} hint="Bulk action target count" />
      </div>

      <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4 space-y-4">
        <div className="grid grid-cols-1 2xl:grid-cols-[1.2fr_1fr] gap-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name or SKU..."
              className="w-full bg-[#11151f] border border-white/[0.08] text-gray-200 text-sm rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
            />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <select
              value={filters.view}
              onChange={(e) => setFilters((previous) => ({ ...previous, view: e.target.value }))}
              className="bg-[#11151f] border border-white/[0.08] text-gray-200 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500"
            >
              <option value="table">Table view</option>
              <option value="grouped">Grouped view</option>
            </select>
            <select
              value={tableMode}
              onChange={(e) => setTableMode(e.target.value)}
              className="bg-[#11151f] border border-white/[0.08] text-gray-200 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500"
            >
              <option value="comfortable">Comfortable rows</option>
              <option value="compact">Compact rows</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setFilters({ category: '', subcategory: '', status: '', featured: '', view: 'table' });
                setSearch('');
              }}
              className="rounded-xl border border-white/10 px-3 py-2.5 text-sm text-gray-300 hover:text-white hover:bg-white/[0.04] transition"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={applyFilters}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 px-3 py-2.5 text-sm font-medium text-white transition"
            >
              Apply
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-3">
          <select
            value={filters.category}
            onChange={(e) => setFilters((previous) => ({ ...previous, category: e.target.value, subcategory: '' }))}
            className="bg-[#11151f] border border-white/[0.08] text-gray-200 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500"
          >
            <option value="">All categories</option>
            {parentCategories.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
          <select
            value={filters.subcategory}
            onChange={(e) => setFilters((previous) => ({ ...previous, subcategory: e.target.value }))}
            className="bg-[#11151f] border border-white/[0.08] text-gray-200 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500"
          >
            <option value="">All subcategories</option>
            {subcategories.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters((previous) => ({ ...previous, status: e.target.value }))}
            className="bg-[#11151f] border border-white/[0.08] text-gray-200 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500"
          >
            <option value="">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
          <select
            value={filters.featured}
            onChange={(e) => setFilters((previous) => ({ ...previous, featured: e.target.value }))}
            className="bg-[#11151f] border border-white/[0.08] text-gray-200 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500"
          >
            <option value="">All featured states</option>
            <option value="1">Featured only</option>
            <option value="0">Not featured</option>
          </select>
          <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-2.5 text-sm text-gray-400">
            {categoryCounts[0] ? `Top category: ${categoryCounts[0].name} (${categoryCounts[0].total})` : 'No category insight yet'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-[1fr_290px] gap-5">
        <div className="space-y-5">
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-white">Bulk Actions</h3>
                <p className="text-xs text-gray-500 mt-1">Run status and featured updates across selected products.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <select
                  value={bulkAction}
                  onChange={(e) => setBulkAction(e.target.value)}
                  className="bg-[#11151f] border border-white/[0.08] text-gray-200 text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-blue-500"
                >
                  <option value="activate">Activate selected</option>
                  <option value="deactivate">Deactivate selected</option>
                  <option value="feature">Mark featured</option>
                  <option value="unfeature">Remove featured</option>
                  <option value="delete">Delete selected</option>
                </select>
                <button
                  type="button"
                  disabled={!selection.length || processingBulk}
                  onClick={handleBulkAction}
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 transition"
                >
                  {processingBulk ? 'Processing...' : `Run on ${selection.length || 0}`}
                </button>
              </div>
            </div>
          </div>

          {filters.view === 'grouped' ? (
            <div className="space-y-4">
              {(catalog.grouped || []).length === 0 ? (
                <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] overflow-hidden">
                  <EmptyState icon={Layers3} title="No category groups found" text="Adjust filters or add category mappings to products." />
                </div>
              ) : (
                (catalog.grouped || []).map((group) => (
                  <div key={`${group.category_id || 'uncat'}-${group.subcategory_id || 'none'}`} className="bg-[#1a1d27] border border-white/[0.06] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-semibold text-white">{group.category_name}</h3>
                        <p className="text-sm text-gray-500 mt-1">{group.subcategory_name || 'No subcategory'} · {group.total_products} products</p>
                      </div>
                      <span className="rounded-full bg-white/[0.05] px-3 py-1 text-xs text-gray-300">
                        {group.products.filter((item) => item.status === 'active').length} active
                      </span>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 p-4">
                      {group.products.map((product) => (
                        <div key={product.id} className="rounded-xl border border-white/[0.06] bg-[#11151f] p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-black/20 border border-white/10">
                              {product.featured_image ? (
                                <img src={mediaPreviewUrl(product.featured_image)} alt="" className="w-full h-full object-cover" />
                              ) : null}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-gray-100 truncate">{product.name}</p>
                              <p className="text-xs text-gray-500 truncate">{product.sku || 'No SKU'}</p>
                              <p className="text-xs text-emerald-400 mt-1">{product.price || 'Price not set'}</p>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="rounded-full bg-white/[0.05] px-2 py-1 text-[11px] text-gray-300 capitalize">{product.status}</span>
                            <div className="flex items-center gap-2">
                              <button type="button" onClick={() => setQuickEditTarget(product)} className="text-xs text-blue-400 hover:text-blue-300 transition">
                                Quick Edit
                              </button>
                              <Link href={`/dashboard/commerce/products/${product.id}/edit`} className="text-xs text-gray-400 hover:text-white transition">
                                Full Edit
                              </Link>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-2xl overflow-hidden">
              {loading ? (
                <div className="py-24 text-center text-sm text-gray-500">Loading products...</div>
              ) : filtered.length === 0 ? (
                <EmptyState icon={Package} title="No products found" text="Try a broader search or reset the filters." />
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      <th className="px-4 py-3">
                        <button type="button" onClick={toggleSelectAll} className="text-gray-500 hover:text-white transition">
                          {selectedRows.length === filtered.length && filtered.length > 0 ? <CheckSquare size={15} /> : <Square size={15} />}
                        </button>
                      </th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Product</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden md:table-cell">SKU</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden lg:table-cell">Price</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden xl:table-cell">Category</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Featured</th>
                      <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {filtered.map((product) => (
                      <tr key={product.id} className="hover:bg-white/[0.02] transition">
                        <td className={`px-4 ${viewRows}`}>
                          <button type="button" onClick={() => toggleSelection(product.id)} className="text-gray-500 hover:text-white transition">
                            {selection.includes(product.id) ? <CheckSquare size={15} /> : <Square size={15} />}
                          </button>
                        </td>
                        <td className={`px-5 ${viewRows}`}>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 overflow-hidden flex items-center justify-center">
                              {product.featured_image ? (
                                <img src={mediaPreviewUrl(product.featured_image)} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <Package size={16} className="text-gray-600" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-200 truncate">{product.name}</p>
                              <p className="text-xs text-gray-500 truncate">{product.short_desc || 'No description'}</p>
                            </div>
                          </div>
                        </td>
                        <td className={`px-5 hidden md:table-cell text-xs text-gray-400 ${viewRows}`}>{product.sku || '-'}</td>
                        <td className={`px-5 hidden lg:table-cell text-xs text-gray-300 ${viewRows}`}>{product.price || '-'}</td>
                        <td className={`px-5 hidden xl:table-cell text-xs text-gray-400 ${viewRows}`}>
                          {product.category_name || 'Uncategorized'}
                          {product.subcategory_name ? <div className="text-[11px] text-gray-500 mt-1">{product.subcategory_name}</div> : null}
                        </td>
                        <td className={`px-5 ${viewRows}`}>
                          <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${
                            product.status === 'active'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : product.status === 'inactive'
                                ? 'bg-gray-500/10 text-gray-400'
                                : 'bg-red-500/10 text-red-400'
                          }`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {product.status}
                          </span>
                        </td>
                        <td className={`px-5 ${viewRows}`}>
                          {product.is_featured ? <Star size={14} className="text-amber-400 fill-amber-400" /> : <Star size={14} className="text-gray-700" />}
                        </td>
                        <td className={`px-5 ${viewRows}`}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggle(product)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-yellow-400 hover:bg-yellow-400/10 transition"
                            >
                              {product.status === 'active' ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => setQuickEditTarget(product)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-emerald-400 hover:bg-emerald-400/10 transition"
                            >
                              <Edit size={14} />
                            </button>
                            <Link href={`/dashboard/commerce/products/${product.id}/edit`} className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition">
                              <Edit size={14} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(product.id)}
                              disabled={deleting === product.id}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition disabled:opacity-40"
                            >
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
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
            <h3 className="text-sm font-semibold text-white">Counts By Category</h3>
            <p className="text-xs text-gray-500 mt-1">Live category mix from the currently filtered product set.</p>
            <div className="mt-4 space-y-3">
              {categoryCounts.length === 0 ? (
                <p className="text-sm text-gray-500">No category data available.</p>
              ) : (
                categoryCounts.slice(0, 8).map((item) => (
                  <div key={item.name} className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-gray-200">{item.name}</p>
                      <span className="text-xs text-gray-500">{item.total} total</span>
                    </div>
                    <div className="mt-2 flex gap-2 text-[11px] text-gray-500">
                      <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-emerald-300">{item.active} active</span>
                      <span className="rounded-full bg-amber-500/10 px-2 py-1 text-amber-300">{item.featured} featured</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
            <h3 className="text-sm font-semibold text-white">Selection Summary</h3>
            <p className="text-xs text-gray-500 mt-1">Quick visibility into the current bulk target.</p>
            <div className="mt-4 space-y-2">
              {selectedRows.length === 0 ? (
                <p className="text-sm text-gray-500">Select products from the table to prepare bulk actions.</p>
              ) : (
                selectedRows.slice(0, 6).map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm text-gray-200 truncate">{item.name}</p>
                      <p className="text-[11px] text-gray-500 truncate">{item.category_name || 'Uncategorized'}</p>
                    </div>
                    <span className="text-[11px] text-gray-500 capitalize">{item.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <QuickEditModal
        open={!!quickEditTarget}
        product={quickEditTarget}
        categories={categories}
        onClose={() => setQuickEditTarget(null)}
        onSave={handleQuickEditSave}
      />
    </div>
  );
}

export default function CommerceProductsPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center text-sm text-gray-500">Loading commerce products...</div>}>
      <CommerceProductsContent />
    </Suspense>
  );
}
