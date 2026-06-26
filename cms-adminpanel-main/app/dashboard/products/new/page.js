'use client';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../../../lib/api';
import Link from 'next/link';
import { ArrowLeft, Save, Plus, X, Upload, ImagePlus, Trash2, ExternalLink } from 'lucide-react';

export default function NewProductPage() {
  return <ProductForm />;
}

const PRESET_MAIN_CATEGORIES = [
  'POLYPROPYLEN BAG',
  'PVC',
  'HDPE',
  'HDPE 450 GSM',
  'HDPE 350 GSM',
  'HDPE 250 GSM',
  '450 GSM',
  '350 GSM',
  '250 GSM',
  '420 GSM'
];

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

function parseSpecs(product) {
  if (!product?.specifications) return [{ k: '', v: '' }];

  const parsed = typeof product.specifications === 'string'
    ? JSON.parse(product.specifications || '{}')
    : product.specifications;

  const rows = Object.entries(parsed || {}).map(([k, v]) => ({ k, v: String(v ?? '') }));
  return rows.length ? rows : [{ k: '', v: '' }];
}

function parseVariations(product) {
  if (!product?.variations) return [''];

  const raw = product.variations;
  if (Array.isArray(raw)) return raw.length ? raw : [''];

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length) return parsed;
  } catch (_) {}

  return String(raw)
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
    .concat([''])
    .slice(0, 100);
}

function parseGallery(product) {
  if (!Array.isArray(product?.images)) return [];
  return product.images.map((image, index) => ({
    id: image.id,
    image_url: image.image_url || '',
    alt_text: image.alt_text || '',
    sort_order: image.sort_order ?? index,
    isNew: false
  }));
}

export function ProductForm({ product }) {
  const router = useRouter();
  const isEdit = !!product;

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingFeatured, setUploadingFeatured] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [error, setError] = useState('');
  const [mainCategoryMode, setMainCategoryMode] = useState('existing');
  const [categoryDraftName, setCategoryDraftName] = useState('');
  const [savedSlug, setSavedSlug] = useState(product?.slug || '');
  const [mediaModal, setMediaModal] = useState({ open: false, mode: 'featured' });
  const [mediaItems, setMediaItems] = useState([]);
  const [mediaLoading, setMediaLoading] = useState(false);

  const [form, setForm] = useState({
    name: product?.name || '',
    slug: product?.slug || '',
    sku: product?.sku || '',
    price: product?.price || '',
    category_id: product?.category_id || '',
    subcategory_id: product?.subcategory_id || '',
    short_desc: product?.short_desc || '',
    description: product?.description || '',
    featured_image: product?.featured_image || '',
    status: product?.status || 'active',
    is_featured: product?.is_featured || 0,
    sort_order: product?.sort_order || 0,
    meta_title: product?.meta_title || '',
    meta_desc: product?.meta_desc || '',
  });

  const [specs, setSpecs] = useState(parseSpecs(product));
  const [variations, setVariations] = useState(parseVariations(product));
  const [galleryImages, setGalleryImages] = useState(parseGallery(product));
  const [removedGalleryIds, setRemovedGalleryIds] = useState([]);

  useEffect(() => {
    API.get('/categories/admin/all')
      .then((res) => setCategories(res.data.data || []))
      .catch(() => setCategories([]));
  }, []);

  const mainCategories = useMemo(
    () => categories.filter((category) => !category.parent_id),
    [categories]
  );

  const presetCategoryOptions = useMemo(() => {
    const existingNames = new Set(
      mainCategories.map((category) => String(category.name || '').trim().toLowerCase())
    );

    return PRESET_MAIN_CATEGORIES.filter(
      (name) => !existingNames.has(name.trim().toLowerCase())
    );
  }, [mainCategories]);

  const subcategories = useMemo(
    () => categories.filter((category) => String(category.parent_id || '') === String(form.category_id || '')),
    [categories, form.category_id]
  );

  useEffect(() => {
    if (!subcategories.some((item) => String(item.id) === String(form.subcategory_id || ''))) {
      setForm((prev) => ({ ...prev, subcategory_id: '' }));
    }
  }, [subcategories, form.subcategory_id]);

  const handleMainCategorySelect = (value) => {
    if (value === '__manual__') {
      setMainCategoryMode('manual');
      set('category_id', '');
      set('subcategory_id', '');
      return;
    }

    if (value.startsWith('__preset__:')) {
      setMainCategoryMode('manual');
      setCategoryDraftName(value.replace('__preset__:', ''));
      set('category_id', '');
      set('subcategory_id', '');
      return;
    }

    setMainCategoryMode('existing');
    setCategoryDraftName('');
    set('category_id', value);
  };

  const ensureCategoryId = async () => {
    if (form.category_id) return form.category_id;

    const draftName = categoryDraftName.trim();
    if (!draftName) {
      throw new Error('Main category is required.');
    }

    const existing = mainCategories.find(
      (category) => String(category.name || '').trim().toLowerCase() === draftName.toLowerCase()
    );
    if (existing) return existing.id;

    const res = await API.post('/categories', {
      name: draftName,
      parent_id: null,
      description: '',
      sort_order: 0,
      is_active: 1
    });

    await API.get('/categories/admin/all')
      .then((response) => setCategories(response.data.data || []))
      .catch(() => {});

    return res.data?.data?.id || null;
  };

  const slugify = (str) =>
    str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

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

  const handleFeaturedUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadingFeatured(true);
    setError('');
    try {
      const uploadedUrl = await uploadMediaFile(file);
      set('featured_image', uploadedUrl);
    } catch (err) {
      setError(err.message || 'Failed to upload featured image.');
    }
    setUploadingFeatured(false);
    event.target.value = '';
  };

  const handleGalleryUpload = async (event) => {
    const fileList = Array.from(event.target.files || []);
    if (!fileList.length) return;

    setUploadingGallery(true);
    setError('');
    try {
      const uploadedItems = [];
      for (const file of fileList) {
        const imageUrl = await uploadMediaFile(file);
        uploadedItems.push({
          image_url: imageUrl,
          alt_text: file.name.replace(/\.[^/.]+$/, ''),
          sort_order: galleryImages.length + uploadedItems.length,
          isNew: true
        });
      }
      setGalleryImages((prev) => [...prev, ...uploadedItems]);
    } catch (err) {
      setError(err.message || 'Failed to upload gallery image.');
    }
    setUploadingGallery(false);
    event.target.value = '';
  };

  const addGalleryUrl = () => {
    setGalleryImages((prev) => [
      ...prev,
      { image_url: '', alt_text: '', sort_order: prev.length, isNew: true }
    ]);
  };

  const updateGalleryItem = (index, field, value) => {
    setGalleryImages((prev) => prev.map((item, idx) => (
      idx === index ? { ...item, [field]: value } : item
    )));
  };

  const removeGalleryItem = (index) => {
    setGalleryImages((prev) => {
      const target = prev[index];
      if (target?.id) {
        setRemovedGalleryIds((ids) => [...ids, target.id]);
      }
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const fetchMediaLibrary = async () => {
    setMediaLoading(true);
    try {
      const res = await API.get('/media');
      setMediaItems(res.data?.data || []);
    } catch (_) {
      setError('Failed to load media library.');
      setMediaItems([]);
    }
    setMediaLoading(false);
  };

  const openMediaModal = async (mode) => {
    setMediaModal({ open: true, mode });
    if (!mediaItems.length) {
      await fetchMediaLibrary();
    }
  };

  const closeMediaModal = () => {
    setMediaModal({ open: false, mode: 'featured' });
  };

  const applyMediaItem = (item) => {
    const imageUrl = normalizeMediaPath(item.file_path || item.file_url || '');
    if (!imageUrl) return;

    if (mediaModal.mode === 'featured') {
      set('featured_image', imageUrl);
    } else {
      setGalleryImages((prev) => [
        ...prev,
        {
          image_url: imageUrl,
          alt_text: item.alt_text || item.file_name || '',
          sort_order: prev.length,
          isNew: true
        }
      ]);
    }

    closeMediaModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const specsObj = {};
      specs.forEach((row) => {
        if (row.k?.trim()) specsObj[row.k.trim()] = row.v?.trim() || '';
      });

      const cleanVariations = variations.map((item) => item.trim()).filter(Boolean);
      const resolvedCategoryId = await ensureCategoryId();
      const payload = {
        ...form,
        category_id: resolvedCategoryId || null,
        subcategory_id: form.subcategory_id || null,
        featured_image: normalizeMediaPath(form.featured_image),
        specifications: specsObj,
        variations: cleanVariations,
      };

      let savedProductId = product?.id;
      if (isEdit) {
        await API.put(`/products/${product.id}`, payload);
      } else {
        const res = await API.post('/products', payload);
        savedProductId = res.data?.data?.id;
      }

      for (const imageId of removedGalleryIds) {
        await API.delete(`/products/${savedProductId}/images/${imageId}`);
      }

      const newGalleryImages = galleryImages
        .filter((item) => !item.id)
        .map((item, index) => ({
          ...item,
          image_url: normalizeMediaPath(item.image_url),
          sort_order: item.sort_order ?? index
        }))
        .filter((item) => item.image_url);

      for (const image of newGalleryImages) {
        await API.post(`/products/${savedProductId}/images`, {
          image_url: image.image_url,
          alt_text: image.alt_text,
          sort_order: image.sort_order,
          is_primary: 0
        });
      }

      setSavedSlug(payload.slug);
      router.push('/dashboard/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product.');
    }

    setLoading(false);
  };

  const Label = ({ children }) => (
    <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
      {children}
    </label>
  );

  const Input = ({ field, ...props }) => (
    <input
      {...props}
      value={form[field]}
      onChange={(e) => set(field, e.target.value)}
      className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 transition"
    />
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex items-center gap-4">
        <button onClick={() => router.back()} className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/8 transition">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage product, category, subcategory, variations and images from here</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 space-y-4">
            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">Basic Information</h2>

              <div>
                <Label>Product Name *</Label>
                <Input
                  field="name"
                  placeholder="e.g. FIBC Jumbo Bag"
                  onBlur={() => { if (!isEdit && form.name) set('slug', slugify(form.name)); }}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label>Slug *</Label>
                  <Input field="slug" placeholder="auto-generated" required />
                </div>
                <div>
                  <Label>SKU</Label>
                  <Input field="sku" placeholder="e.g. FIBC-001" />
                </div>
              </div>

              <div>
                <Label>Price</Label>
                <Input field="price" placeholder="e.g. 2500 / piece or Contact for price" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <Label>Main Category</Label>
                  <select
                    value={
                      form.category_id
                        ? String(form.category_id)
                        : mainCategoryMode === 'manual'
                          ? '__manual__'
                          : ''
                    }
                    onChange={(e) => handleMainCategorySelect(e.target.value)}
                    className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="">Select Main Category</option>
                    {mainCategories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                    {presetCategoryOptions.length > 0 && (
                      <optgroup label="Suggested Categories">
                        {presetCategoryOptions.map((name) => (
                          <option key={name} value={`__preset__:${name}`}>{name}</option>
                        ))}
                      </optgroup>
                    )}
                    <option value="__manual__">Write Manually</option>
                  </select>
                  {mainCategoryMode === 'manual' && (
                    <input
                      value={categoryDraftName}
                      onChange={(e) => setCategoryDraftName(e.target.value)}
                      placeholder="Type main category name"
                      className="mt-2 w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 transition"
                    />
                  )}
                </div>
                <div>
                  <Label>Subcategory</Label>
                  <select
                    value={form.subcategory_id}
                    onChange={(e) => set('subcategory_id', e.target.value)}
                    className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition"
                  >
                    <option value="">Select Subcategory</option>
                    {subcategories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <Label>Short Description</Label>
                <textarea
                  value={form.short_desc}
                  onChange={(e) => set('short_desc', e.target.value)}
                  rows={2}
                  placeholder="Brief summary shown on product cards..."
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 transition resize-none"
                />
              </div>

              <div>
                <Label>Full Description</Label>
                <textarea
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  rows={6}
                  placeholder="Detailed description, applications, quality points..."
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 transition resize-none"
                />
              </div>
            </div>

            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Variations</h2>
                <button
                  type="button"
                  onClick={() => setVariations((prev) => [...prev, ''])}
                  className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition"
                >
                  <Plus size={13} /> Add Variation
                </button>
              </div>
              <p className="text-xs text-gray-600">Examples: 90 x 90 x 100 cm, 450 gsm, PVC 550 GSM BIOFLOC FARMING TANK</p>

              {variations.map((variation, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    value={variation}
                    onChange={(e) => setVariations((prev) => prev.map((item, idx) => idx === index ? e.target.value : item))}
                    placeholder="Enter one variation"
                    className="flex-1 bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => setVariations((prev) => prev.filter((_, idx) => idx !== index))}
                    className="p-2 text-gray-600 hover:text-red-400 transition"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Specifications</h2>
                <button
                  type="button"
                  onClick={() => setSpecs((prev) => [...prev, { k: '', v: '' }])}
                  className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition"
                >
                  <Plus size={13} /> Add Row
                </button>
              </div>
              {specs.map((spec, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    value={spec.k}
                    onChange={(e) => setSpecs((prev) => prev.map((row, idx) => idx === index ? { ...row, k: e.target.value } : row))}
                    placeholder="Property"
                    className="flex-1 bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                  />
                  <input
                    value={spec.v}
                    onChange={(e) => setSpecs((prev) => prev.map((row, idx) => idx === index ? { ...row, v: e.target.value } : row))}
                    placeholder="Value"
                    className="flex-1 bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => setSpecs((prev) => prev.filter((_, idx) => idx !== index))}
                    className="p-2 text-gray-600 hover:text-red-400 transition"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Extra Images</h2>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs text-blue-400 hover:text-blue-300 transition">
                    <Upload size={13} />
                    {uploadingGallery ? 'Uploading...' : 'Upload Files'}
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleGalleryUpload} />
                  </label>
                  <button
                    type="button"
                    onClick={addGalleryUrl}
                    className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition"
                  >
                    <ImagePlus size={13} /> Add URL
                  </button>
                  <button
                    type="button"
                    onClick={() => openMediaModal('gallery')}
                    className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition"
                  >
                    <ImagePlus size={13} /> Media Library
                  </button>
                </div>
              </div>

              {galleryImages.length === 0 ? (
                <p className="text-sm text-gray-500">No extra images added yet.</p>
              ) : (
                <div className="space-y-3">
                  {galleryImages.map((image, index) => (
                    <div key={image.id || `new-${index}`} className="grid grid-cols-1 lg:grid-cols-[110px_1fr_160px_52px] gap-3 items-start bg-[#0f1117] border border-white/[0.06] rounded-xl p-3">
                      <div className="w-[110px] h-[110px] rounded-lg overflow-hidden border border-white/10 bg-black/20">
                        {image.image_url ? (
                          <img src={previewMediaUrl(image.image_url)} alt="" className="w-full h-full object-cover" />
                        ) : null}
                      </div>
                      <div className="space-y-2">
                        <input
                          value={image.image_url}
                          onChange={(e) => updateGalleryItem(index, 'image_url', e.target.value)}
                          placeholder="Paste image URL or uploaded /uploads path"
                          className="w-full bg-[#141824] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                        />
                        <input
                          value={image.alt_text}
                          onChange={(e) => updateGalleryItem(index, 'alt_text', e.target.value)}
                          placeholder="Alt text"
                          className="w-full bg-[#141824] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                        />
                      </div>
                      <input
                        type="number"
                        value={image.sort_order}
                        onChange={(e) => updateGalleryItem(index, 'sort_order', e.target.value)}
                        placeholder="Sort order"
                        className="w-full bg-[#141824] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => removeGalleryItem(index)}
                        className="h-[42px] flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">SEO</h2>
              <div>
                <Label>Meta Title</Label>
                <Input field="meta_title" placeholder="SEO title (leave blank to use product name)" />
              </div>
              <div>
                <Label>Meta Description</Label>
                <textarea
                  value={form.meta_desc}
                  onChange={(e) => set('meta_desc', e.target.value)}
                  rows={2}
                  placeholder="SEO description"
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 transition resize-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-white">Publish</h2>

              <div>
                <Label>Status</Label>
                <select
                  value={form.status}
                  onChange={(e) => set('status', e.target.value)}
                  className="w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-white/[0.06]">
                <div>
                  <p className="text-sm text-gray-300 font-medium">Featured Product</p>
                  <p className="text-xs text-gray-600 mt-0.5">Show on homepage</p>
                </div>
                <button
                  type="button"
                  onClick={() => set('is_featured', form.is_featured ? 0 : 1)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${form.is_featured ? 'bg-blue-600' : 'bg-gray-700'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_featured ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
              </div>

              <div>
                <Label>Sort Order</Label>
                <Input field="sort_order" type="number" placeholder="0" />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition"
              >
                <Save size={14} />
                {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Save Product'}
              </button>

              {(savedSlug || form.slug) ? (
                <Link
                  href={getProductPreviewUrl(savedSlug || form.slug)}
                  target="_blank"
                  className="w-full flex items-center justify-center gap-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-medium py-2.5 rounded-lg text-sm transition"
                >
                  <ExternalLink size={14} />
                  Preview Product
                </Link>
              ) : null}
            </div>

            <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-semibold text-white">Featured Image</h2>
              <p className="text-xs text-gray-600">Upload from admin or paste any image URL</p>

              <div className="flex items-center gap-3 flex-wrap">
                <label className="inline-flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300 cursor-pointer transition">
                  <Upload size={13} />
                  {uploadingFeatured ? 'Uploading...' : 'Upload Featured Image'}
                  <input type="file" accept="image/*" className="hidden" onChange={handleFeaturedUpload} />
                </label>
                <button
                  type="button"
                  onClick={() => openMediaModal('featured')}
                  className="inline-flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300 transition"
                >
                  <ImagePlus size={13} />
                  Pick From Media Library
                </button>
              </div>

              <Input field="featured_image" placeholder="/uploads/product-image.jpg or https://..." />

              {form.featured_image ? (
                <div className="mt-2 rounded-lg overflow-hidden border border-white/10 aspect-square bg-black/20">
                  <img
                    src={previewMediaUrl(form.featured_image)}
                    className="w-full h-full object-cover"
                    alt="Preview"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </form>

      {mediaModal.open ? (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-5xl bg-[#151821] border border-white/[0.08] rounded-2xl max-h-[85vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <div>
                <p className="text-sm font-semibold text-white">Media Library</p>
                <p className="text-xs text-gray-500 mt-1">
                  Select an uploaded image for the {mediaModal.mode === 'featured' ? 'featured image' : 'extra images'} section.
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
                        onClick={() => applyMediaItem(item)}
                        className="group text-left rounded-xl overflow-hidden border border-white/[0.06] bg-[#0f1117] hover:border-blue-500/60 hover:-translate-y-0.5 transition"
                      >
                        <div className="aspect-[4/3] bg-black/20">
                          <img src={previewMediaUrl(imageUrl)} alt={item.alt_text || item.file_name || 'Media item'} className="w-full h-full object-cover" />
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
