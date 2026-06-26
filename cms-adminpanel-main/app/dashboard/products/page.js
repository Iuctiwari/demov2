'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import API from '../../../lib/api';
import { Plus, Search, Edit, Trash2, Eye, EyeOff, Package, Star, Upload, Save, Table2, ImagePlus, X, ExternalLink } from 'lucide-react';

const SPEC_STYLE_KEYS = [
  'product_spec_heading_color',
  'product_spec_label_color',
  'product_spec_value_color',
  'product_spec_table_bg',
  'product_spec_row_bg',
  'product_spec_border_color',
  'product_spec_font_size',
  'product_spec_radius',
];

const DEFAULT_SPEC_STYLES = {
  product_spec_heading_color: '#111827',
  product_spec_label_color: '#111827',
  product_spec_value_color: '#111827',
  product_spec_table_bg: '#ffffff',
  product_spec_row_bg: '#ffffff',
  product_spec_border_color: '#e5e7eb',
  product_spec_font_size: '16',
  product_spec_radius: '0',
};

function mediaPreviewUrl(url) {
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

function getFrontendBaseUrl() {
  if (process.env.NEXT_PUBLIC_FRONTEND_URL) {
    return process.env.NEXT_PUBLIC_FRONTEND_URL.replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined') {
    const { protocol, hostname, port, origin } = window.location;
    if (port === '3001') {
      return `${protocol}//${hostname}:3000`;
    }
    return origin.replace(/\/+$/, '');
  }

  return 'http://localhost:3000';
}

function getProductPreviewUrl(slug) {
  if (!slug) return '#';
  return `${getFrontendBaseUrl()}/products/${slug}`;
}

function parseGalleryRaw(value) {
  return String(value || '')
    .split('\n')
    .flatMap((item) => item.split(','))
    .map((item) => normalizeMediaPath(item))
    .filter(Boolean);
}

function createEmptyDraft() {
  return {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    category_id: '',
    subcategory_id: '',
    name: '',
    featured_image: '',
    gallery_raw: '',
    size_option: '',
    weight_option: '',
    specRows: [
      { key: 'Color', value: '' },
      { key: 'Material', value: '' },
      { key: 'Technique', value: '' },
      { key: 'Layer', value: '' },
      { key: 'Usage', value: '' },
      { key: 'Size', value: '' },
    ],
    uploadingFeatured: false,
    uploadingGallery: false,
    saving: false,
  };
}

function ColorField({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">{label}</label>
      <div className="flex gap-2">
        <input
          type="color"
          value={value || '#000000'}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded-lg border border-white/10 bg-transparent"
        />
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
        />
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [draftRows, setDraftRows] = useState([createEmptyDraft()]);
  const [selectedDraftId, setSelectedDraftId] = useState(null);
  const [sheetMessage, setSheetMessage] = useState('');
  const [sheetError, setSheetError] = useState('');
  const [specStyles, setSpecStyles] = useState(DEFAULT_SPEC_STYLES);
  const [savingStyles, setSavingStyles] = useState(false);
  const [mediaModal, setMediaModal] = useState({ open: false, rowId: null, mode: 'featured' });
  const [mediaItems, setMediaItems] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await API.get('/products/admin/all');
      setProducts(res.data.data || []);
    } catch (_) {}
  };

  const fetchCategories = async () => {
    try {
      const res = await API.get('/categories/admin/all');
      setCategories(res.data.data || []);
    } catch (_) {
      setCategories([]);
    }
  };

  const fetchStyles = async () => {
    try {
      const res = await API.get('/settings');
      const map = {};
      (res.data.data || []).forEach((row) => {
        map[row.setting_key] = row.setting_value;
      });
      setSpecStyles((prev) => ({
        ...prev,
        ...Object.fromEntries(SPEC_STYLE_KEYS.map((key) => [key, map[key] || prev[key] || DEFAULT_SPEC_STYLES[key]])),
      }));
    } catch (_) {}
  };

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories(), fetchStyles()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedDraftId && draftRows.length) {
      setSelectedDraftId(draftRows[0].id);
    }
  }, [draftRows, selectedDraftId]);

  const mainCategories = useMemo(
    () => categories.filter((category) => !category.parent_id),
    [categories]
  );

  const selectedDraft = draftRows.find((row) => row.id === selectedDraftId) || draftRows[0] || null;

  const filtered = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase()) ||
    product.sku?.toLowerCase().includes(search.toLowerCase())
  );

  const getSubcategories = (categoryId) => categories.filter(
    (category) => String(category.parent_id || '') === String(categoryId || '')
  );

  const setDraftValue = (rowId, field, value) => {
    setDraftRows((prev) => prev.map((row) => {
      if (row.id !== rowId) return row;
      const next = { ...row, [field]: value };
      if (field === 'category_id') next.subcategory_id = '';
      return next;
    }));
  };

  const setDraftSpecRow = (rowId, index, field, value) => {
    setDraftRows((prev) => prev.map((row) => {
      if (row.id !== rowId) return row;
      return {
        ...row,
        specRows: row.specRows.map((specRow, specIndex) => (
          specIndex === index ? { ...specRow, [field]: value } : specRow
        )),
      };
    }));
  };

  const fetchMediaLibrary = async () => {
    setMediaLoading(true);
    try {
      const res = await API.get('/media');
      setMediaItems(res.data?.data || []);
    } catch (_) {
      setMediaItems([]);
      setSheetError('Failed to load media library.');
    }
    setMediaLoading(false);
  };

  const openMediaModal = async (rowId, mode) => {
    setMediaModal({ open: true, rowId, mode });
    if (!mediaItems.length) {
      await fetchMediaLibrary();
    }
  };

  const closeMediaModal = () => {
    setMediaModal({ open: false, rowId: null, mode: 'featured' });
  };

  const applyMediaToDraft = (imageUrl) => {
    const targetUrl = normalizeMediaPath(imageUrl);
    if (!mediaModal.rowId || !targetUrl) return;

    setDraftRows((prev) => prev.map((row) => {
      if (row.id !== mediaModal.rowId) return row;

      if (mediaModal.mode === 'featured') {
        return { ...row, featured_image: targetUrl };
      }

      const current = parseGalleryRaw(row.gallery_raw);
      if (current.includes(targetUrl)) return row;
      return { ...row, gallery_raw: [...current, targetUrl].join('\n') };
    }));

    closeMediaModal();
  };

  const removeGalleryItem = (rowId, imageUrl) => {
    setDraftRows((prev) => prev.map((row) => {
      if (row.id !== rowId) return row;
      return {
        ...row,
        gallery_raw: parseGalleryRaw(row.gallery_raw)
          .filter((item) => item !== imageUrl)
          .join('\n'),
      };
    }));
  };

  const addDraftRow = () => {
    const next = createEmptyDraft();
    setDraftRows((prev) => [...prev, next]);
    setSelectedDraftId(next.id);
  };

  const removeDraftRow = (rowId) => {
    setDraftRows((prev) => {
      const next = prev.filter((row) => row.id !== rowId);
      if (!next.length) return [createEmptyDraft()];
      return next;
    });
    if (selectedDraftId === rowId) {
      setSelectedDraftId(null);
    }
  };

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

  const handleFeaturedUpload = async (rowId, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setDraftRows((prev) => prev.map((row) => row.id === rowId ? { ...row, uploadingFeatured: true } : row));
    setSheetError('');
    try {
      const uploadedUrl = await uploadMediaFile(file);
      setDraftRows((prev) => prev.map((row) => row.id === rowId
        ? { ...row, featured_image: uploadedUrl, uploadingFeatured: false }
        : row
      ));
    } catch (err) {
      setSheetError(err.message || 'Failed to upload main image.');
      setDraftRows((prev) => prev.map((row) => row.id === rowId ? { ...row, uploadingFeatured: false } : row));
    }
    event.target.value = '';
  };

  const handleGalleryUpload = async (rowId, event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setDraftRows((prev) => prev.map((row) => row.id === rowId ? { ...row, uploadingGallery: true } : row));
    setSheetError('');
    try {
      const uploaded = [];
      for (const file of files) {
        uploaded.push(await uploadMediaFile(file));
      }
      setDraftRows((prev) => prev.map((row) => {
        if (row.id !== rowId) return row;
        const current = row.gallery_raw
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean);
        return {
          ...row,
          gallery_raw: [...current, ...uploaded].join('\n'),
          uploadingGallery: false,
        };
      }));
    } catch (err) {
      setSheetError(err.message || 'Failed to upload more images.');
      setDraftRows((prev) => prev.map((row) => row.id === rowId ? { ...row, uploadingGallery: false } : row));
    }
    event.target.value = '';
  };

  const saveDraftRow = async (rowId) => {
    const row = draftRows.find((item) => item.id === rowId);
    if (!row) return;

    if (!row.category_id || !row.subcategory_id || !row.name.trim()) {
      setSheetError('Category, subcategory, and product name are required in the sheet.');
      return;
    }

    setSheetError('');
    setSheetMessage('');
    setDraftRows((prev) => prev.map((item) => item.id === rowId ? { ...item, saving: true } : item));

    try {
      const specObject = {};
      row.specRows.forEach((specRow) => {
        if (specRow.key?.trim() && specRow.value?.trim()) {
          specObject[specRow.key.trim()] = specRow.value.trim();
        }
      });

      if (row.size_option && !specObject.Size) specObject.Size = row.size_option;
      if (row.weight_option && !specObject.Weight) specObject.Weight = row.weight_option;

      const variations = [row.size_option, row.weight_option].filter(Boolean);

      const productRes = await API.post('/products', {
        name: row.name.trim(),
        category_id: row.category_id,
        subcategory_id: row.subcategory_id,
        featured_image: normalizeMediaPath(row.featured_image),
        size_option: row.size_option || null,
        weight_option: row.weight_option || null,
        specifications: specObject,
        variations,
        status: 'active',
        is_featured: 0,
        sort_order: 0,
      });

      const productId = productRes.data?.data?.id;
      const galleryItems = parseGalleryRaw(row.gallery_raw);

      for (const [index, imageUrl] of galleryItems.entries()) {
        await API.post(`/products/${productId}/images`, {
          image_url: imageUrl,
          alt_text: row.name.trim(),
          sort_order: index,
          is_primary: 0,
        });
      }

      await fetchProducts();
      setSheetMessage(`Saved "${row.name}" from the product sheet.`);
      setDraftRows((prev) => prev.map((item) => item.id === rowId
        ? { ...createEmptyDraft(), id: item.id }
        : item
      ));
    } catch (err) {
      setSheetError(err.response?.data?.message || 'Failed to save product row.');
    }

    setDraftRows((prev) => prev.map((item) => item.id === rowId ? { ...item, saving: false } : item));
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    setDeleting(id);
    try {
      await API.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((product) => product.id !== id));
    } catch (_) {
      alert('Failed to delete.');
    }
    setDeleting(null);
  };

  const handleToggle = async (product) => {
    try {
      await API.put(`/products/${product.id}`, {
        ...product,
        status: product.status === 'active' ? 'inactive' : 'active',
      });
      fetchProducts();
    } catch (_) {}
  };

  const saveSpecStyles = async () => {
    setSavingStyles(true);
    try {
      await Promise.all(
        SPEC_STYLE_KEYS.map((key) => API.put('/settings', { key, value: specStyles[key] || '' }))
      );
      setSheetMessage('Specification table style saved.');
      setSheetError('');
    } catch (_) {
      setSheetError('Failed to save specification table styling.');
    }
    setSavingStyles(false);
  };

  return (
    <div className="max-w-[92rem] mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Products</h1>
          <p className="text-gray-500 text-sm mt-0.5">{products.length} total products</p>
        </div>
        <Link
          href="/dashboard/products/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          <Plus size={15} /> Full Product Form
        </Link>
      </div>

      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm font-semibold text-white flex items-center gap-2">
              <Table2 size={15} className="text-blue-400" />
              Excel-Style Product Sheet
            </p>
            <p className="text-xs text-gray-500 mt-1">
              First define categories and subcategories in admin, then use them here as dropdowns for quick product entry.
            </p>
          </div>
          <button
            type="button"
            onClick={addDraftRow}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition"
          >
            <Plus size={14} /> Add Row
          </button>
        </div>

        {(sheetMessage || sheetError) && (
          <div className="px-5 pt-4">
            {sheetMessage ? <div className="mb-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm px-3 py-2 rounded-lg">{sheetMessage}</div> : null}
            {sheetError ? <div className="mb-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-3 py-2 rounded-lg">{sheetError}</div> : null}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-[1360px] w-full">
            <thead>
              <tr className="border-b border-white/[0.06] bg-[#151821]">
                {['Category', 'Subcategory', 'Product Name', 'Main Image', 'More Images', 'Size', 'Weight', 'Actions'].map((head) => (
                  <th key={head} className="text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider px-4 py-3">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {draftRows.map((row) => {
                const subcategories = getSubcategories(row.category_id);
                return (
                  <tr
                    key={row.id}
                    className={`align-top transition ${selectedDraftId === row.id ? 'bg-blue-500/5' : 'hover:bg-white/[0.02]'}`}
                    onClick={() => setSelectedDraftId(row.id)}
                  >
                    <td className="px-4 py-4 min-w-[200px]">
                      <select
                        value={row.category_id}
                        onChange={(e) => setDraftValue(row.id, 'category_id', e.target.value)}
                        className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
                      >
                        <option value="">Select category</option>
                        {mainCategories.map((category) => (
                          <option key={category.id} value={category.id}>{category.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 min-w-[220px]">
                      <select
                        value={row.subcategory_id}
                        onChange={(e) => setDraftValue(row.id, 'subcategory_id', e.target.value)}
                        className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
                      >
                        <option value="">Select subcategory</option>
                        {subcategories.map((category) => (
                          <option key={category.id} value={category.id}>{category.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 min-w-[220px]">
                      <input
                        value={row.name}
                        onChange={(e) => setDraftValue(row.id, 'name', e.target.value)}
                        placeholder="Enter product name"
                        className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
                      />
                    </td>
                    <td className="px-4 py-4 min-w-[280px]">
                      <div className="space-y-2">
                        <p className="text-[11px] text-gray-500">Upload from admin or paste a direct image URL</p>
                        <div className="flex gap-2">
                          <input
                            value={row.featured_image}
                            onChange={(e) => setDraftValue(row.id, 'featured_image', e.target.value)}
                            placeholder="/uploads/main-image.jpg"
                            className="flex-1 bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
                          />
                          <button
                            type="button"
                            onClick={() => openMediaModal(row.id, 'featured')}
                            className="inline-flex items-center justify-center w-10 rounded-lg border border-white/10 text-blue-400 hover:text-blue-300 cursor-pointer bg-[#0f1117]"
                            title="Choose from media library"
                          >
                            <ImagePlus size={14} />
                          </button>
                          <label className="inline-flex items-center justify-center w-10 rounded-lg border border-white/10 text-blue-400 hover:text-blue-300 cursor-pointer bg-[#0f1117]">
                            <Upload size={14} />
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFeaturedUpload(row.id, e)} />
                          </label>
                        </div>
                        <div className="h-16 rounded-lg border border-white/10 bg-[#0f1117] overflow-hidden flex items-center justify-center">
                          {row.featured_image
                            ? <img src={mediaPreviewUrl(row.featured_image)} alt="" className="w-full h-full object-cover" />
                            : <ImagePlus size={16} className="text-gray-600" />
                          }
                        </div>
                        {row.uploadingFeatured ? <p className="text-[11px] text-blue-400">Uploading main image...</p> : null}
                      </div>
                    </td>
                    <td className="px-4 py-4 min-w-[320px]">
                      <div className="space-y-2">
                        <p className="text-[11px] text-gray-500">Paste multiple image URLs or upload more images below</p>
                        <textarea
                          rows={4}
                          value={row.gallery_raw}
                          onChange={(e) => setDraftValue(row.id, 'gallery_raw', e.target.value)}
                          placeholder="One URL per line for more images"
                          className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 resize-none"
                        />
                        <div className="flex items-center gap-3 flex-wrap">
                          <label className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 cursor-pointer">
                            <Upload size={13} />
                            {row.uploadingGallery ? 'Uploading...' : 'Upload More Images'}
                            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleGalleryUpload(row.id, e)} />
                          </label>
                          <button
                            type="button"
                            onClick={() => openMediaModal(row.id, 'gallery')}
                            className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300"
                          >
                            <ImagePlus size={13} /> Pick From Media Library
                          </button>
                        </div>
                        {parseGalleryRaw(row.gallery_raw).length ? (
                          <div className="grid grid-cols-3 gap-2 pt-1">
                            {parseGalleryRaw(row.gallery_raw).map((imageUrl, imageIndex) => (
                              <div key={`${row.id}-${imageUrl}-${imageIndex}`} className="relative h-16 rounded-lg overflow-hidden border border-white/10 bg-[#0f1117]">
                                <img src={mediaPreviewUrl(imageUrl)} alt="" className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => removeGalleryItem(row.id, imageUrl)}
                                  className="absolute top-1 right-1 inline-flex items-center justify-center w-5 h-5 rounded-full bg-black/70 text-white hover:bg-red-500"
                                  title="Remove image"
                                >
                                  <X size={10} />
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-4 min-w-[160px]">
                      <input
                        value={row.size_option}
                        onChange={(e) => setDraftValue(row.id, 'size_option', e.target.value)}
                        placeholder="Standard / 90x90"
                        className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
                      />
                    </td>
                    <td className="px-4 py-4 min-w-[160px]">
                      <input
                        value={row.weight_option}
                        onChange={(e) => setDraftValue(row.id, 'weight_option', e.target.value)}
                        placeholder="250 GSM / 20 kg"
                        className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
                      />
                    </td>
                    <td className="px-4 py-4 min-w-[180px]">
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedDraftId(row.id)}
                          className="inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-gray-200 px-3 py-2 rounded-lg text-sm transition"
                        >
                          <Table2 size={14} /> Specs
                        </button>
                        <button
                          type="button"
                          onClick={() => saveDraftRow(row.id)}
                          disabled={row.saving}
                          className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-3 py-2 rounded-lg text-sm transition"
                        >
                          <Save size={14} /> {row.saving ? 'Saving...' : 'Save Row'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDraftRow(row.id)}
                          className="inline-flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 px-3 py-2 rounded-lg text-sm transition"
                        >
                          <X size={14} /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.2fr_0.8fr] gap-5">
        <div className="bg-[#1a1d27] border border-white/[0.06] rounded-2xl p-5 space-y-4">
          <div>
            <p className="text-sm font-semibold text-white">Specification Table For Selected Sheet Row</p>
            <p className="text-xs text-gray-500 mt-1">
              This two-column table is for future frontend use like your screenshot. Row values will save inside the product specifications.
            </p>
          </div>

          {selectedDraft ? (
            <>
              <div className="rounded-xl border border-white/[0.06] overflow-hidden">
                <table className="w-full">
                  <tbody className="divide-y divide-white/[0.05]">
                    {selectedDraft.specRows.map((specRow, index) => (
                      <tr key={`${selectedDraft.id}-${index}`}>
                        <td className="w-1/2 px-4 py-3 border-r border-white/[0.05]">
                          <input
                            value={specRow.key}
                            onChange={(e) => setDraftSpecRow(selectedDraft.id, index, 'key', e.target.value)}
                            placeholder="Field name"
                            className="w-full bg-transparent text-gray-200 text-sm focus:outline-none"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            value={specRow.value}
                            onChange={(e) => setDraftSpecRow(selectedDraft.id, index, 'value', e.target.value)}
                            placeholder="Field value"
                            className="w-full bg-transparent text-gray-200 text-sm focus:outline-none"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                type="button"
                onClick={() => setDraftRows((prev) => prev.map((row) => row.id === selectedDraft.id
                  ? { ...row, specRows: [...row.specRows, { key: '', value: '' }] }
                  : row
                ))}
                className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
              >
                <Plus size={14} /> Add Spec Row
              </button>
            </>
          ) : (
            <p className="text-sm text-gray-500">Select a draft row from the sheet to edit its specification table.</p>
          )}
        </div>

        <div className="bg-[#1a1d27] border border-white/[0.06] rounded-2xl p-5 space-y-4">
          <div>
            <p className="text-sm font-semibold text-white">Specification Table CSS</p>
            <p className="text-xs text-gray-500 mt-1">
              These styles apply to the frontend product specification table below the product description.
            </p>
          </div>

          <ColorField label="Heading Color" value={specStyles.product_spec_heading_color} onChange={(value) => setSpecStyles((prev) => ({ ...prev, product_spec_heading_color: value }))} />
          <ColorField label="Label Color" value={specStyles.product_spec_label_color} onChange={(value) => setSpecStyles((prev) => ({ ...prev, product_spec_label_color: value }))} />
          <ColorField label="Value Color" value={specStyles.product_spec_value_color} onChange={(value) => setSpecStyles((prev) => ({ ...prev, product_spec_value_color: value }))} />
          <ColorField label="Table Background" value={specStyles.product_spec_table_bg} onChange={(value) => setSpecStyles((prev) => ({ ...prev, product_spec_table_bg: value }))} />
          <ColorField label="Row Background" value={specStyles.product_spec_row_bg} onChange={(value) => setSpecStyles((prev) => ({ ...prev, product_spec_row_bg: value }))} />
          <ColorField label="Border Color" value={specStyles.product_spec_border_color} onChange={(value) => setSpecStyles((prev) => ({ ...prev, product_spec_border_color: value }))} />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Font Size (px)</label>
              <input
                value={specStyles.product_spec_font_size}
                onChange={(e) => setSpecStyles((prev) => ({ ...prev, product_spec_font_size: e.target.value }))}
                className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Radius (px)</label>
              <input
                value={specStyles.product_spec_radius}
                onChange={(e) => setSpecStyles((prev) => ({ ...prev, product_spec_radius: e.target.value }))}
                className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={saveSpecStyles}
            disabled={savingStyles}
            className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition"
          >
            <Save size={14} /> {savingStyles ? 'Saving CSS...' : 'Save Table CSS'}
          </button>
        </div>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search products by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#1a1d27] border border-white/[0.08] text-gray-200 text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
        />
      </div>

      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-500 text-sm">Loading products...</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Package size={36} className="text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">No products found</p>
            <p className="text-gray-600 text-sm mt-1">Use the sheet above or the full form to add products.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Product</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden md:table-cell">SKU</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden lg:table-cell">Price</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden sm:table-cell">Category</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Featured</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-white/[0.02] transition group">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                        {product.featured_image
                          ? <img src={mediaPreviewUrl(product.featured_image)} className="w-full h-full object-cover" alt="" />
                          : <Package size={16} className="text-gray-600" />
                        }
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate max-w-[180px]">{product.name}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[180px]">{product.short_desc || 'No description'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span className="text-xs font-mono text-gray-400 bg-white/5 px-2 py-1 rounded">{product.sku || '—'}</span>
                  </td>
                  <td className="px-5 py-4 hidden lg:table-cell">
                    <span className="text-xs text-gray-300">{product.price || '—'}</span>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <div className="text-xs text-gray-400">
                      <p>{product.category_name || '—'}</p>
                      {product.subcategory_name ? <p className="text-[11px] text-gray-500 mt-0.5">{product.subcategory_name}</p> : null}
                    </div>
                  </td>
                  <td className="px-5 py-4">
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
                  <td className="px-5 py-4">
                    {product.is_featured ? (
                      <Star size={14} className="text-amber-400 fill-amber-400" />
                    ) : (
                      <Star size={14} className="text-gray-700" />
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleToggle(product)}
                        title={product.status === 'active' ? 'Deactivate' : 'Activate'}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-yellow-400 hover:bg-yellow-400/10 transition"
                      >
                        {product.status === 'active' ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <Link
                        href={getProductPreviewUrl(product.slug)}
                        target="_blank"
                        title="Preview product"
                        className="p-1.5 rounded-lg text-gray-500 hover:text-emerald-400 hover:bg-emerald-400/10 transition"
                      >
                        <ExternalLink size={14} />
                      </Link>
                      <Link
                        href={`/dashboard/products/${product.id}/edit`}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition"
                      >
                        <Edit size={14} />
                      </Link>
                      <button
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

      {mediaModal.open ? (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-5xl bg-[#151821] border border-white/[0.08] rounded-2xl max-h-[85vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <div>
                <p className="text-sm font-semibold text-white">Media Library</p>
                <p className="text-xs text-gray-500 mt-1">
                  Select an uploaded image for the {mediaModal.mode === 'featured' ? 'featured image' : 'gallery'} field.
                </p>
              </div>
              <button
                type="button"
                onClick={closeMediaModal}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-gray-500 hover:text-white hover:bg-white/5"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {mediaLoading ? (
                <div className="py-16 text-center text-sm text-gray-500">Loading uploaded media...</div>
              ) : mediaItems.length === 0 ? (
                <div className="py-16 text-center text-sm text-gray-500">No uploaded media found yet.</div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {mediaItems.map((item) => {
                    const imageUrl = item.file_path || item.file_url;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => applyMediaToDraft(imageUrl)}
                        className="group text-left rounded-xl overflow-hidden border border-white/[0.06] bg-[#0f1117] hover:border-blue-500/60 hover:-translate-y-0.5 transition"
                      >
                        <div className="aspect-[4/3] bg-black/20">
                          <img src={mediaPreviewUrl(imageUrl)} alt={item.alt_text || item.file_name || 'Media item'} className="w-full h-full object-cover" />
                        </div>
                        <div className="p-3">
                          <p className="text-sm text-gray-200 truncate">{item.file_name || item.stored_name}</p>
                          <p className="text-[11px] text-gray-500 truncate mt-1">{normalizeMediaPath(imageUrl)}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
