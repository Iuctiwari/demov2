'use client';

import { useEffect, useMemo, useState } from 'react';
import API from '../../../lib/api';
import {
  Plus, Save, RefreshCw, Trash2, ImagePlus, Search, Layers3,
  MessagesSquare, ChevronRight, Copy, FileText, Phone, Hash,
  ScanLine, ListChecks, AlignLeft, CheckSquare, Square, Eye,
  GripVertical
} from 'lucide-react';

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

function emptyDisplayConfig(productId = '') {
  return {
    product_id: productId || '',
    category_id: '',
    subcategory_id: '',
    price_label: 'Price',
    price_value_text: '',
    moq_text: '',
    quote_button_label: 'Get a Price/Quote',
    callback_button_label: 'Request To Call Back',
    quote_popup_title: 'Tell us about your requirement',
    callback_popup_title: 'Request a call back',
    show_quote_button: 1,
    show_callback_button: 1,
    quick_quantities: ['500', '650', '800', '1000'],
    unit_options: ['Kilograms', 'Pieces'],
    success_message_quote: 'Thank you. Your quote request has been submitted.',
    success_message_callback: 'Thank you. We will call you back shortly.',
    seo_title: '',
    seo_description: '',
    seo_keywords: '',
    canonical_path: '',
    robots_directive: 'index,follow',
    og_title: '',
    og_description: '',
    og_image: '',
    schema_brand: 'Polyester Company',
    schema_model: '',
    schema_sku: '',
    schema_mpn: '',
    schema_gtin: '',
    schema_price_currency: 'INR',
    schema_price_valid_until: '',
    schema_availability: 'https://schema.org/InStock',
    schema_condition: 'https://schema.org/NewCondition',
    breadcrumb_items: [
      { name: 'Home', url: '/' }
    ],
    faq_items: []
  };
}

function emptyFormEditor(type = 'quote') {
  return {
    id: null,
    form_type: type,
    name: type === 'quote' ? 'Quote Form' : 'Callback Form',
    slug: type === 'quote' ? 'quote-form' : 'callback-form',
    category_id: '',
    is_default: true,
    is_active: true,
    fields: []
  };
}

function normalizeFieldKey(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function normalizeSlug(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function prettifyKey(value) {
  return String(value || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

function normalizeLeadPayloadEntries(payload) {
  return Object.entries(payload || {})
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([key, value]) => ({
      key,
      label: prettifyKey(key),
      value: Array.isArray(value) ? value.join(', ') : typeof value === 'object' ? Object.values(value).join(', ') : String(value)
    }));
}

function formatDateTime(value) {
  if (!value) return 'Not available';
  try {
    return new Date(value).toLocaleString();
  } catch (_) {
    return String(value);
  }
}

function leadStatusClasses(status) {
  switch (String(status || '').toLowerCase()) {
    case 'contacted':
      return 'bg-blue-500/10 text-blue-300 border-blue-500/20';
    case 'qualified':
      return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20';
    case 'closed':
      return 'bg-slate-500/10 text-slate-300 border-slate-500/20';
    default:
      return 'bg-amber-500/10 text-amber-300 border-amber-500/20';
  }
}

function FieldLabel({ children, hint }) {
  return (
    <div className="mb-1.5">
      <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">{children}</label>
      {hint ? <p className="text-[11px] text-gray-600 mt-0.5">{hint}</p> : null}
    </div>
  );
}

function TextInput(props) {
  return (
    <input
      {...props}
      className={`w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 ${props.className || ''}`}
    />
  );
}

function TextArea(props) {
  return (
    <textarea
      {...props}
      className={`w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600 resize-none ${props.className || ''}`}
    />
  );
}

function SelectInput(props) {
  return (
    <select
      {...props}
      className={`w-full bg-[#0f1117] border border-white/[0.08] text-gray-200 text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 ${props.className || ''}`}
    />
  );
}

function Toggle({ checked, onChange, label, hint }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
      <div>
        <p className="text-sm font-medium text-gray-200">{label}</p>
        {hint ? <p className="text-xs text-gray-500 mt-0.5">{hint}</p> : null}
      </div>
      <button
        type="button"
        onClick={onChange}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-700'}`}
      >
        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>
  );
}

function Card({ title, subtitle, right, children }) {
  return (
    <section className="bg-[#1a1d27] border border-white/[0.06] rounded-2xl p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          {subtitle ? <p className="text-xs text-gray-500 mt-1">{subtitle}</p> : null}
        </div>
        {right}
      </div>
      {children}
    </section>
  );
}

function ArrayListEditor({ items, setItems, addLabel, placeholders = ['Value'], transform = (value) => value }) {
  return (
    <div className="space-y-2">
      {(items || []).map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          <TextInput
            value={item}
            placeholder={placeholders[0]}
            onChange={(e) => {
              const next = [...items];
              next[index] = transform(e.target.value);
              setItems(next);
            }}
          />
          <button
            type="button"
            onClick={() => setItems(items.filter((_, currentIndex) => currentIndex !== index))}
            className="p-2 text-gray-500 hover:text-red-400 transition"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setItems([...(items || []), ''])}
        className="inline-flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition"
      >
        <Plus size={13} /> {addLabel}
      </button>
    </div>
  );
}

function fieldTypeIcon(type) {
  switch (type) {
    case 'phone':
      return Phone;
    case 'number':
      return Hash;
    case 'select':
    case 'radio':
    case 'checkbox':
      return ListChecks;
    case 'textarea':
      return AlignLeft;
    case 'hidden':
      return Eye;
    default:
      return FileText;
  }
}

const fieldPresets = [
  {
    id: 'mobile',
    label: 'Mobile Number',
    icon: Phone,
    field: {
      field_key: 'mobile_number',
      field_label: 'Mobile Number',
      field_type: 'phone',
      placeholder: 'Enter mobile number',
      help_text: 'Primary contact number',
      default_value: '',
      is_required: true,
      is_active: true,
      options: []
    }
  },
  {
    id: 'quantity',
    label: 'Quantity',
    icon: Hash,
    field: {
      field_key: 'quantity',
      field_label: 'Quantity',
      field_type: 'number',
      placeholder: '500',
      help_text: 'Required quantity',
      default_value: '',
      is_required: true,
      is_active: true,
      options: []
    }
  },
  {
    id: 'unit',
    label: 'Unit Selector',
    icon: ListChecks,
    field: {
      field_key: 'unit',
      field_label: 'Unit',
      field_type: 'select',
      placeholder: '',
      help_text: 'Choose measurement unit',
      default_value: '',
      is_required: true,
      is_active: true,
      options: ['Kilograms', 'Pieces']
    }
  },
  {
    id: 'detail',
    label: 'Requirement Detail',
    icon: AlignLeft,
    field: {
      field_key: 'additional_detail',
      field_label: 'Additional Detail',
      field_type: 'textarea',
      placeholder: 'Write product requirement...',
      help_text: 'Extra requirement details',
      default_value: '',
      is_required: false,
      is_active: true,
      options: []
    }
  },
  {
    id: 'product_context',
    label: 'Product Context',
    icon: ScanLine,
    field: {
      field_key: 'product_id',
      field_label: 'Product Id',
      field_type: 'hidden',
      placeholder: '',
      help_text: 'Captured from selected product context',
      default_value: '',
      is_required: false,
      is_active: true,
      options: []
    }
  }
];

function normalizeFieldSort(fields) {
  return fields.map((field, index) => ({ ...field, sort_order: index + 1 }));
}

export default function ProductInquiryWorkspace({
  initialTab = 'display',
  showWorkspaceTabs = true,
  pageTitle,
  pageDescription
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadingDisplay, setLoadingDisplay] = useState(false);
  const [savingDisplay, setSavingDisplay] = useState(false);
  const [savingForms, setSavingForms] = useState(false);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [savingLead, setSavingLead] = useState(false);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [displayConfig, setDisplayConfig] = useState(emptyDisplayConfig());
  const [productSummary, setProductSummary] = useState(null);
  const [specRows, setSpecRows] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);
  const [deletedSpecIds, setDeletedSpecIds] = useState([]);
  const [deletedGalleryIds, setDeletedGalleryIds] = useState([]);
  const [formsType, setFormsType] = useState('quote');
  const [formsList, setFormsList] = useState([]);
  const [formEditor, setFormEditor] = useState(emptyFormEditor('quote'));
  const [draggedFieldIndex, setDraggedFieldIndex] = useState(null);
  const [leadFilters, setLeadFilters] = useState({
    search: '',
    status: '',
    source: '',
    inquiry_type: '',
    product_id: '',
    category_id: '',
    subcategory_id: '',
    mobile_number: '',
    date_from: '',
    date_to: '',
    page: 1,
    limit: 20
  });
  const [leadStats, setLeadStats] = useState({ total: 0, by_status: {}, by_type: {}, by_source: {} });
  const [leadRows, setLeadRows] = useState([]);
  const [leadPagination, setLeadPagination] = useState({ page: 1, limit: 20, total: 0 });
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);
  const [bulkLeadStatus, setBulkLeadStatus] = useState('contacted');
  const [bulkUpdatingLeads, setBulkUpdatingLeads] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [leadNotes, setLeadNotes] = useState('');
  const [leadStatus, setLeadStatus] = useState('new');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOptions();
    fetchForms('quote');
    fetchLeads({ ...leadFilters });
  }, []);

  useEffect(() => {
    if (!selectedProductId && products.length) {
      setSelectedProductId(String(products[0].id));
    }
  }, [products, selectedProductId]);

  useEffect(() => {
    if (selectedProductId) fetchDisplayWorkspace(selectedProductId);
  }, [selectedProductId]);

  async function fetchOptions() {
    setLoadingOptions(true);
    try {
      const res = await API.get('/admin/product-display/options/all');
      setProducts(res.data?.data?.products || []);
      setCategories(res.data?.data?.categories || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load products and categories.');
    } finally {
      setLoadingOptions(false);
    }
  }

  async function fetchDisplayWorkspace(productId) {
    setLoadingDisplay(true);
    setMessage('');
    setError('');
    try {
      const res = await API.get(`/admin/product-display/${productId}`);
      const data = res.data?.data || {};
      const summary = data.product || null;
      const config = data.display_config || emptyDisplayConfig(productId);
      setProductSummary(summary);
      setDisplayConfig({
        ...emptyDisplayConfig(productId),
        ...config,
        product_id: Number(productId),
        category_id: config.category_id || summary?.category_id || '',
        subcategory_id: config.subcategory_id || summary?.subcategory_id || '',
        quick_quantities: config.quick_quantities?.length ? config.quick_quantities.map(String) : ['500', '650', '800', '1000'],
        unit_options: config.unit_options?.length ? config.unit_options : ['Kilograms', 'Pieces'],
        breadcrumb_items: config.breadcrumb_items?.length ? config.breadcrumb_items : [{ name: 'Home', url: '/' }],
        faq_items: config.faq_items?.length ? config.faq_items : []
      });
      setSpecRows((data.spec_rows || []).map((item) => ({
        id: item.id || null,
        label: item.label || '',
        value: item.value || '',
        sort_order: item.sort_order ?? 0,
        is_active: item.is_active !== 0
      })));
      setGalleryItems((data.gallery_items || []).map((item, index) => ({
        id: item.id || null,
        image_url: item.image_url || '',
        alt_text: item.alt_text || '',
        is_primary: !!item.is_primary,
        is_active: item.is_active !== 0,
        sort_order: item.sort_order ?? index
      })));
      setDeletedSpecIds([]);
      setDeletedGalleryIds([]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load display workspace.');
    } finally {
      setLoadingDisplay(false);
    }
  }

  async function fetchForms(type) {
    try {
      const res = await API.get(`/admin/product-inquiry-forms?form_type=${type}`);
      const items = res.data?.data || [];
      setFormsList(items);
      if (items.length) {
        selectForm(items[0]);
      } else {
        setFormEditor({
          ...emptyFormEditor(type),
          slug: normalizeSlug(type === 'quote' ? 'Quote Form' : 'Callback Form')
        });
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load inquiry forms.');
    }
  }

  async function fetchLeads(filters) {
    setLoadingLeads(true);
    try {
      const query = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) query.set(key, value);
      });

      const [listRes, statsRes] = await Promise.all([
        API.get(`/admin/product-leads?${query.toString()}`),
        API.get(`/admin/product-leads/stats/summary?${query.toString()}`)
      ]);

      setLeadRows(listRes.data?.data?.items || []);
      setLeadPagination(listRes.data?.data?.pagination || { page: 1, limit: 20, total: 0 });
      setLeadStats(statsRes.data?.data || { total: 0, by_status: {}, by_type: {}, by_source: {} });
      setSelectedLeadIds([]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load leads.');
    } finally {
      setLoadingLeads(false);
    }
  }

  function selectForm(form) {
    setFormEditor({
      id: form.id,
      form_type: form.form_type,
      name: form.name || '',
      slug: form.slug || normalizeSlug(form.name || form.form_type || 'form'),
      category_id: form.category_id || '',
      is_default: !!form.is_default,
      is_active: !!form.is_active,
      fields: (form.fields || []).map((field) => ({
        id: field.id || null,
        field_key: field.field_key || '',
        field_label: field.field_label || '',
        field_type: field.field_type || 'text',
        placeholder: field.placeholder || '',
        help_text: field.help_text || '',
        default_value: field.default_value || '',
        is_required: !!field.is_required,
        sort_order: field.sort_order ?? 0,
        is_active: field.is_active !== 0,
        options: Array.isArray(field.options)
          ? field.options.map((item) => typeof item === 'string' ? item : item.value || item.label || '')
          : []
      }))
    });
  }

  function setDisplayField(key, value) {
    setDisplayConfig((previous) => ({ ...previous, [key]: value }));
  }

  function addPresetField(preset) {
    setFormEditor((previous) => ({
      ...previous,
      fields: normalizeFieldSort([
        ...previous.fields,
        {
          id: null,
          ...preset.field,
          sort_order: previous.fields.length + 1
        }
      ])
    }));
  }

  function moveFieldByDrag(fromIndex, toIndex) {
    if (fromIndex === null || toIndex === null || fromIndex === toIndex) return;
    setFormEditor((previous) => {
      const nextFields = [...previous.fields];
      const [moved] = nextFields.splice(fromIndex, 1);
      nextFields.splice(toIndex, 0, moved);
      return { ...previous, fields: normalizeFieldSort(nextFields) };
    });
    setDraggedFieldIndex(null);
  }

  function updateFieldAt(index, patch) {
    setFormEditor((previous) => ({
      ...previous,
      fields: previous.fields.map((entry, currentIndex) => currentIndex === index ? { ...entry, ...patch } : entry)
    }));
  }

  function removeFieldAt(index) {
    setFormEditor((previous) => ({
      ...previous,
      fields: normalizeFieldSort(previous.fields.filter((_, currentIndex) => currentIndex !== index))
    }));
  }

  function toggleLeadSelection(id) {
    setSelectedLeadIds((previous) => previous.includes(id)
      ? previous.filter((item) => item !== id)
      : [...previous, id]
    );
  }

  function toggleAllLeadSelection() {
    if (selectedLeadIds.length === leadRows.length && leadRows.length > 0) {
      setSelectedLeadIds([]);
      return;
    }
    setSelectedLeadIds(leadRows.map((lead) => lead.id));
  }

  function addSpecRow() {
    setSpecRows((previous) => [
      ...previous,
      { id: null, label: '', value: '', sort_order: previous.length, is_active: true }
    ]);
  }

  function removeSpecRow(index) {
    setSpecRows((previous) => {
      const target = previous[index];
      if (target?.id) setDeletedSpecIds((current) => [...current, target.id]);
      return previous.filter((_, currentIndex) => currentIndex !== index);
    });
  }

  function addGalleryItem() {
    setGalleryItems((previous) => [
      ...previous,
      { id: null, image_url: '', alt_text: '', is_primary: previous.length === 0, is_active: true, sort_order: previous.length }
    ]);
  }

  function removeGalleryItem(index) {
    setGalleryItems((previous) => {
      const target = previous[index];
      if (target?.id) setDeletedGalleryIds((current) => [...current, target.id]);
      return previous.filter((_, currentIndex) => currentIndex !== index);
    });
  }

  function addBreadcrumb() {
    setDisplayField('breadcrumb_items', [...displayConfig.breadcrumb_items, { name: '', url: '' }]);
  }

  function addFaqItem() {
    setDisplayField('faq_items', [...displayConfig.faq_items, { question: '', answer: '' }]);
  }

  async function saveDisplayWorkspace() {
    if (!selectedProductId) return;

    setSavingDisplay(true);
    setError('');
    setMessage('');

    try {
      const payload = {
        ...displayConfig,
        product_id: Number(selectedProductId),
        category_id: displayConfig.category_id || null,
        subcategory_id: displayConfig.subcategory_id || null,
        quick_quantities: (displayConfig.quick_quantities || []).map((item) => String(item || '').trim()).filter(Boolean),
        unit_options: (displayConfig.unit_options || []).map((item) => String(item || '').trim()).filter(Boolean),
        breadcrumb_items: (displayConfig.breadcrumb_items || []).filter((item) => item.name && item.url),
        faq_items: (displayConfig.faq_items || []).filter((item) => item.question && item.answer)
      };

      await API.put(`/admin/product-display/${selectedProductId}`, payload);

      for (const specId of deletedSpecIds) {
        await API.delete(`/admin/product-display/${selectedProductId}/specs/${specId}`);
      }

      for (const item of specRows) {
        const specPayload = {
          label: item.label,
          value: item.value,
          sort_order: Number(item.sort_order || 0),
          is_active: item.is_active ? 1 : 0
        };
        if (!specPayload.label.trim()) continue;
        if (item.id) {
          await API.put(`/admin/product-display/${selectedProductId}/specs/${item.id}`, specPayload);
        } else {
          await API.post(`/admin/product-display/${selectedProductId}/specs`, specPayload);
        }
      }

      for (const galleryId of deletedGalleryIds) {
        await API.delete(`/admin/product-display/${selectedProductId}/gallery/${galleryId}`);
      }

      for (const item of galleryItems) {
        const galleryPayload = {
          image_url: item.image_url,
          alt_text: item.alt_text,
          is_primary: item.is_primary ? 1 : 0,
          is_active: item.is_active ? 1 : 0,
          sort_order: Number(item.sort_order || 0)
        };
        if (!galleryPayload.image_url.trim()) continue;
        if (item.id) {
          await API.put(`/admin/product-display/${selectedProductId}/gallery/${item.id}`, galleryPayload);
        } else {
          await API.post(`/admin/product-display/${selectedProductId}/gallery`, galleryPayload);
        }
      }

      setMessage('Product inquiry display setup saved successfully.');
      await fetchDisplayWorkspace(selectedProductId);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to save display workspace.');
    } finally {
      setSavingDisplay(false);
    }
  }

  async function saveFormEditor() {
    setSavingForms(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        form_type: formEditor.form_type,
        name: formEditor.name,
        slug: formEditor.slug,
        category_id: formEditor.category_id || null,
        is_default: formEditor.is_default ? 1 : 0,
        is_active: formEditor.is_active ? 1 : 0
      };

      let formId = formEditor.id;
      if (formEditor.id) {
        await API.put(`/admin/product-inquiry-forms/${formEditor.id}`, payload);
      } else {
        const res = await API.post('/admin/product-inquiry-forms', payload);
        formId = res.data?.data?.id || res.data?.data?.data?.id || null;
      }

      if (!formId) {
        const listRes = await API.get(`/admin/product-inquiry-forms?form_type=${formEditor.form_type}`);
        const match = (listRes.data?.data || []).find((item) => item.slug === formEditor.slug);
        formId = match?.id || null;
      }

      if (!formId) throw new Error('Unable to resolve form id after save.');

      const existingFieldIds = new Set((formsList.find((item) => item.id === formId)?.fields || []).map((field) => field.id));
      const currentFieldIds = new Set(formEditor.fields.filter((field) => field.id).map((field) => field.id));

      for (const existingId of existingFieldIds) {
        if (!currentFieldIds.has(existingId)) {
          await API.delete(`/admin/product-inquiry-forms/${formId}/fields/${existingId}`);
        }
      }

      for (const field of formEditor.fields) {
        const fieldPayload = {
          field_key: field.field_key || normalizeFieldKey(field.field_label),
          field_label: field.field_label,
          field_type: field.field_type,
          placeholder: field.placeholder || '',
          help_text: field.help_text || '',
          default_value: field.default_value || '',
          is_required: field.is_required ? 1 : 0,
          sort_order: Number(field.sort_order || 0),
          is_active: field.is_active ? 1 : 0,
          validation_rules: {},
          options: (field.options || []).map((item) => String(item || '').trim()).filter(Boolean)
        };

        if (!fieldPayload.field_key.trim() || !fieldPayload.field_label.trim()) continue;

        if (field.id) {
          await API.put(`/admin/product-inquiry-forms/${formId}/fields/${field.id}`, fieldPayload);
        } else {
          await API.post(`/admin/product-inquiry-forms/${formId}/fields`, fieldPayload);
        }
      }

      setMessage('Inquiry form setup saved successfully.');
      await fetchForms(formsType);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Failed to save inquiry form.');
    } finally {
      setSavingForms(false);
    }
  }

  async function deleteCurrentForm() {
    if (!formEditor.id) {
      setFormEditor(emptyFormEditor(formsType));
      return;
    }
    if (!confirm('Delete this form and all its fields?')) return;
    try {
      await API.delete(`/admin/product-inquiry-forms/${formEditor.id}`);
      setMessage('Inquiry form deleted.');
      await fetchForms(formsType);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to delete form.');
    }
  }

  async function openLead(leadId) {
    try {
      const res = await API.get(`/admin/product-leads/${leadId}`);
      const lead = res.data?.data || null;
      setSelectedLead(lead);
      setLeadNotes(lead?.admin_notes || '');
      setLeadStatus(lead?.status || 'new');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to load lead detail.');
    }
  }

  async function saveLeadChanges() {
    if (!selectedLead) return;
    setSavingLead(true);
    try {
      await API.put(`/admin/product-leads/${selectedLead.id}/status`, { status: leadStatus });
      await API.put(`/admin/product-leads/${selectedLead.id}/notes`, { admin_notes: leadNotes });
      await openLead(selectedLead.id);
      await fetchLeads(leadFilters);
      setMessage('Lead updated successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to update lead.');
    } finally {
      setSavingLead(false);
    }
  }

  async function applyBulkLeadStatus() {
    if (!selectedLeadIds.length) return;
    setBulkUpdatingLeads(true);
    setError('');
    try {
      for (const leadId of selectedLeadIds) {
        await API.put(`/admin/product-leads/${leadId}/status`, { status: bulkLeadStatus });
      }
      await fetchLeads(leadFilters);
      if (selectedLead && selectedLeadIds.includes(selectedLead.id)) {
        await openLead(selectedLead.id);
      }
      setMessage(`Updated ${selectedLeadIds.length} leads to "${bulkLeadStatus}".`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to update selected leads.');
    } finally {
      setBulkUpdatingLeads(false);
    }
  }

  async function exportLeads() {
    try {
      const query = new URLSearchParams();
      Object.entries(leadFilters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) query.set(key, value);
      });
      const res = await API.get(`/admin/product-leads/export?${query.toString()}`);
      const rows = res.data?.data || [];
      const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
      const href = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = href;
      link.download = 'product-leads-export.json';
      link.click();
      URL.revokeObjectURL(href);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Failed to export leads.');
    }
  }

  const subcategories = categories.filter((item) => String(item.parent_id || '') === String(displayConfig.category_id || ''));

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const resolvedTitle = pageTitle || (
    activeTab === 'display'
      ? 'Product Inquiry Display Center'
      : activeTab === 'forms'
        ? 'Popup Form Builder'
        : 'Commerce Lead Center'
  );

  const resolvedDescription = pageDescription || (
    activeTab === 'display'
      ? 'Control gallery, spec table, CTA labels, popup text, SEO, schema and screenshot-style display behavior.'
      : activeTab === 'forms'
        ? 'Build quote and callback forms with dynamic fields, defaults, options and category-specific targeting.'
        : 'Track category-wise and product-wise leads with filters, audit visibility, notes and status workflows.'
  );

  const leadSubcategories = categories.filter((item) => String(item.parent_id || '') === String(leadFilters.category_id || ''));
  const previewSpecs = specRows.filter((item) => item.is_active).sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0)).slice(0, 6);
  const previewGallery = galleryItems.filter((item) => item.is_active && item.image_url);
  const previewPrimaryImage = previewGallery.find((item) => item.is_primary)?.image_url
    || previewGallery[0]?.image_url
    || productSummary?.featured_image
    || '';
  const activePreviewFields = useMemo(
    () => formEditor.fields
      .slice()
      .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
      .filter((field) => field.is_active !== false),
    [formEditor.fields]
  );

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{resolvedTitle}</h1>
          <p className="text-gray-500 text-sm mt-1">{resolvedDescription}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              await fetchOptions();
              if (selectedProductId) await fetchDisplayWorkspace(selectedProductId);
              await fetchForms(formsType);
              await fetchLeads(leadFilters);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 transition"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          {activeTab === 'display' ? (
            <button
              type="button"
              onClick={saveDisplayWorkspace}
              disabled={savingDisplay || !selectedProductId}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium transition"
            >
              <Save size={14} /> {savingDisplay ? 'Saving...' : 'Save Product Setup'}
            </button>
          ) : null}
          {activeTab === 'forms' ? (
            <button
              type="button"
              onClick={saveFormEditor}
              disabled={savingForms}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium transition"
            >
              <Save size={14} /> {savingForms ? 'Saving...' : 'Save Form Builder'}
            </button>
          ) : null}
        </div>
      </div>

      {message ? (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm px-4 py-3 rounded-xl">{message}</div>
      ) : null}
      {error ? (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl">{error}</div>
      ) : null}

      {!showWorkspaceTabs ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Products</p>
            <p className="text-lg font-bold text-white mt-1">{products.length}</p>
            <p className="text-xs text-gray-500 mt-1">Available inside this isolated commerce workspace</p>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">{activeTab === 'leads' ? 'Lead Records' : activeTab === 'forms' ? 'Configured Forms' : 'Spec Rows'}</p>
            <p className="text-lg font-bold text-white mt-1">{activeTab === 'leads' ? leadStats.total || 0 : activeTab === 'forms' ? formsList.length : specRows.length}</p>
            <p className="text-xs text-gray-500 mt-1">{activeTab === 'leads' ? 'Category-wise and product-wise inquiry records' : activeTab === 'forms' ? 'Dynamic forms available for popup flows' : 'Rows powering the screenshot-style specification table'}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">{activeTab === 'display' ? 'Gallery Images' : activeTab === 'forms' ? 'Form Fields' : 'Open Filters'}</p>
            <p className="text-lg font-bold text-white mt-1">{activeTab === 'display' ? galleryItems.length : activeTab === 'forms' ? formEditor.fields.length : Object.values(leadFilters).filter(Boolean).length}</p>
            <p className="text-xs text-gray-500 mt-1">{activeTab === 'display' ? 'Primary and thumbnail image manager' : activeTab === 'forms' ? 'Field builder controls without raw JSON' : 'Applied lead filters in the current panel'}</p>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-[260px_1fr] gap-5">
        <aside className="space-y-4">
          {showWorkspaceTabs ? (
            <Card title="Workspace" subtitle="Choose what you want to configure">
              <div className="space-y-1">
                {[
                  { id: 'display', label: 'Product Display', icon: Layers3 },
                  { id: 'forms', label: 'Popup Form Builder', icon: FileText },
                  { id: 'leads', label: 'Lead Center', icon: MessagesSquare }
                ].map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm transition ${
                        active ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'
                      }`}
                    >
                      <Icon size={15} />
                      <span>{item.label}</span>
                      {active ? <ChevronRight size={14} className="ml-auto" /> : null}
                    </button>
                  );
                })}
              </div>
            </Card>
          ) : null}

          {activeTab === 'display' ? (
            <Card title="Product Picker" subtitle="This module stays separate from old product forms">
              {loadingOptions ? (
                <div className="text-sm text-gray-500">Loading products...</div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <FieldLabel>Select Product</FieldLabel>
                    <SelectInput value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
                      <option value="">Choose product</option>
                      {products.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </SelectInput>
                  </div>
                  {productSummary ? (
                    <div className="rounded-xl border border-white/[0.06] bg-[#11151f] p-3 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-black/20 border border-white/10">
                          {productSummary.featured_image ? (
                            <img src={mediaPreviewUrl(productSummary.featured_image)} alt="" className="w-full h-full object-cover" />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-100 truncate">{productSummary.name}</p>
                          <p className="text-xs text-gray-500 truncate">{productSummary.category_name || 'No category'}</p>
                          <p className="text-xs text-emerald-400 mt-1">{productSummary.price || 'Price not set'}</p>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              )}
            </Card>
          ) : null}

          {activeTab === 'forms' ? (
            <Card title="Form Type" subtitle="Build quote and callback forms without raw JSON">
              <div className="space-y-3">
                <SelectInput
                  value={formsType}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    setFormsType(nextType);
                    setFormEditor({
                      ...emptyFormEditor(nextType),
                      slug: normalizeSlug(nextType === 'quote' ? 'Quote Form' : 'Callback Form')
                    });
                    fetchForms(nextType);
                  }}
                >
                  <option value="quote">Quote Form</option>
                  <option value="callback">Callback Form</option>
                </SelectInput>
                <SelectInput
                  value={formEditor.id || ''}
                  onChange={(e) => {
                    const selected = formsList.find((item) => String(item.id) === e.target.value);
                    if (selected) selectForm(selected);
                  }}
                >
                  <option value="">Create new form</option>
                  {formsList.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </SelectInput>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormEditor({
                      ...emptyFormEditor(formsType),
                      slug: normalizeSlug(formsType === 'quote' ? 'Quote Form' : 'Callback Form')
                    })}
                    className="flex-1 px-3 py-2 rounded-lg border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 text-sm transition"
                  >
                    New Form
                  </button>
                  <button
                    type="button"
                    onClick={deleteCurrentForm}
                    className="px-3 py-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 text-sm transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ) : null}

          {activeTab === 'leads' ? (
            <Card title="Lead Filters" subtitle="Fast filtering for product-wise and category-wise leads">
              <div className="space-y-3">
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" />
                  <TextInput
                    value={leadFilters.search}
                    placeholder="Search mobile, product, name..."
                    className="pl-9"
                    onChange={(e) => setLeadFilters((previous) => ({ ...previous, search: e.target.value, page: 1 }))}
                  />
                </div>
                <TextInput
                  value={leadFilters.mobile_number}
                  placeholder="Filter by mobile number"
                  onChange={(e) => setLeadFilters((previous) => ({ ...previous, mobile_number: e.target.value, page: 1 }))}
                />
                <SelectInput value={leadFilters.product_id} onChange={(e) => setLeadFilters((previous) => ({ ...previous, product_id: e.target.value, page: 1 }))}>
                  <option value="">All products</option>
                  {products.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </SelectInput>
                <SelectInput value={leadFilters.category_id} onChange={(e) => setLeadFilters((previous) => ({ ...previous, category_id: e.target.value, subcategory_id: '', page: 1 }))}>
                  <option value="">All categories</option>
                  {categories.filter((item) => !item.parent_id).map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </SelectInput>
                <SelectInput value={leadFilters.subcategory_id} onChange={(e) => setLeadFilters((previous) => ({ ...previous, subcategory_id: e.target.value, page: 1 }))}>
                  <option value="">All subcategories</option>
                  {leadSubcategories.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </SelectInput>
                <SelectInput value={leadFilters.status} onChange={(e) => setLeadFilters((previous) => ({ ...previous, status: e.target.value, page: 1 }))}>
                  <option value="">All status</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="closed">Closed</option>
                  <option value="archived">Archived</option>
                </SelectInput>
                <SelectInput value={leadFilters.inquiry_type} onChange={(e) => setLeadFilters((previous) => ({ ...previous, inquiry_type: e.target.value, page: 1 }))}>
                  <option value="">All inquiry types</option>
                  <option value="quote">Quote</option>
                  <option value="callback">Callback</option>
                </SelectInput>
                <SelectInput value={leadFilters.source} onChange={(e) => setLeadFilters((previous) => ({ ...previous, source: e.target.value, page: 1 }))}>
                  <option value="">All sources</option>
                  <option value="price_quote_popup">Price/Quote Popup</option>
                  <option value="callback_popup">Callback Popup</option>
                  <option value="product_detail_form">Product Detail Form</option>
                </SelectInput>
                <div className="grid grid-cols-2 gap-2">
                  <TextInput type="date" value={leadFilters.date_from} onChange={(e) => setLeadFilters((previous) => ({ ...previous, date_from: e.target.value, page: 1 }))} />
                  <TextInput type="date" value={leadFilters.date_to} onChange={(e) => setLeadFilters((previous) => ({ ...previous, date_to: e.target.value, page: 1 }))} />
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#11151f] p-3 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Bulk Status Update</p>
                  <SelectInput value={bulkLeadStatus} onChange={(e) => setBulkLeadStatus(e.target.value)}>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="closed">Closed</option>
                    <option value="archived">Archived</option>
                  </SelectInput>
                  <button
                    type="button"
                    disabled={!selectedLeadIds.length || bulkUpdatingLeads}
                    onClick={applyBulkLeadStatus}
                    className="w-full px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium transition"
                  >
                    {bulkUpdatingLeads ? 'Updating...' : `Apply to ${selectedLeadIds.length || 0} selected`}
                  </button>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fetchLeads(leadFilters)}
                    className="flex-1 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={exportLeads}
                    className="px-3 py-2 rounded-lg border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 text-sm transition"
                  >
                    Export
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = {
                      search: '',
                      status: '',
                      source: '',
                      inquiry_type: '',
                      product_id: '',
                      category_id: '',
                      subcategory_id: '',
                      mobile_number: '',
                      date_from: '',
                      date_to: '',
                      page: 1,
                      limit: 20
                    };
                    setLeadFilters(next);
                    fetchLeads(next);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 text-sm transition"
                >
                  Reset Filters
                </button>
              </div>
            </Card>
          ) : null}
        </aside>

        <div className="space-y-5">
          {activeTab === 'display' ? (
            <>
              <Card
                title="Product Display Controls"
                subtitle="Control buttons, popup labels, price line, MOQ line, quantities, units, SEO, breadcrumb, FAQ and schema data."
                right={loadingDisplay ? <span className="text-xs text-gray-500">Loading...</span> : null}
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] px-4 py-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">Display Readiness</p>
                    <p className="mt-1 text-sm font-semibold text-white">{previewGallery.length ? 'Gallery ready' : 'Needs images'}</p>
                    <p className="mt-1 text-[11px] text-gray-500">Primary image and thumbnails for product page preview.</p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] px-4 py-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">Specification Rows</p>
                    <p className="mt-1 text-sm font-semibold text-white">{previewSpecs.length} active rows</p>
                    <p className="mt-1 text-[11px] text-gray-500">Rows visible in the right-side comparison table.</p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] px-4 py-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">CTA Status</p>
                    <p className="mt-1 text-sm font-semibold text-white">{displayConfig.show_quote_button || displayConfig.show_callback_button ? 'Buttons enabled' : 'Buttons hidden'}</p>
                    <p className="mt-1 text-[11px] text-gray-500">Quote and callback actions controlled from this panel.</p>
                  </div>
                  <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] px-4 py-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">SEO Completeness</p>
                    <p className="mt-1 text-sm font-semibold text-white">{displayConfig.seo_title && displayConfig.seo_description ? 'Ready' : 'Pending meta'}</p>
                    <p className="mt-1 text-[11px] text-gray-500">Meta title and description feed product schema and snippets.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>Category</FieldLabel>
                    <SelectInput value={displayConfig.category_id} onChange={(e) => setDisplayField('category_id', e.target.value)}>
                      <option value="">Select category</option>
                      {categories.filter((item) => !item.parent_id).map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </SelectInput>
                  </div>
                  <div>
                    <FieldLabel>Subcategory</FieldLabel>
                    <SelectInput value={displayConfig.subcategory_id} onChange={(e) => setDisplayField('subcategory_id', e.target.value)}>
                      <option value="">Select subcategory</option>
                      {subcategories.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </SelectInput>
                  </div>
                  <div>
                    <FieldLabel>Price Label</FieldLabel>
                    <TextInput value={displayConfig.price_label} onChange={(e) => setDisplayField('price_label', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Price Text</FieldLabel>
                    <TextInput value={displayConfig.price_value_text} onChange={(e) => setDisplayField('price_value_text', e.target.value)} placeholder="160 INR / Kilograms" />
                  </div>
                  <div>
                    <FieldLabel>MOQ Text</FieldLabel>
                    <TextInput value={displayConfig.moq_text} onChange={(e) => setDisplayField('moq_text', e.target.value)} placeholder="MOQ : 500 Kilograms" />
                  </div>
                  <div>
                    <FieldLabel>Quote Button Label</FieldLabel>
                    <TextInput value={displayConfig.quote_button_label} onChange={(e) => setDisplayField('quote_button_label', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Callback Button Label</FieldLabel>
                    <TextInput value={displayConfig.callback_button_label} onChange={(e) => setDisplayField('callback_button_label', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Quote Popup Title</FieldLabel>
                    <TextInput value={displayConfig.quote_popup_title} onChange={(e) => setDisplayField('quote_popup_title', e.target.value)} />
                  </div>
                  <div className="xl:col-span-2">
                    <FieldLabel>Callback Popup Title</FieldLabel>
                    <TextInput value={displayConfig.callback_popup_title} onChange={(e) => setDisplayField('callback_popup_title', e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <Toggle
                    checked={!!displayConfig.show_quote_button}
                    onChange={() => setDisplayField('show_quote_button', displayConfig.show_quote_button ? 0 : 1)}
                    label="Show Quote Button"
                    hint="Controls screenshot-style Get a Price/Quote action."
                  />
                  <Toggle
                    checked={!!displayConfig.show_callback_button}
                    onChange={() => setDisplayField('show_callback_button', displayConfig.show_callback_button ? 0 : 1)}
                    label="Show Callback Button"
                    hint="Controls screenshot-style Request To Call Back action."
                  />
                </div>
              </Card>

              <div className="grid grid-cols-1 2xl:grid-cols-2 gap-5">
                <Card title="Quick Quantity Chips" subtitle="No raw JSON. Add one chip per row.">
                  <ArrayListEditor
                    items={displayConfig.quick_quantities}
                    setItems={(items) => setDisplayField('quick_quantities', items)}
                    addLabel="Add quantity chip"
                    placeholders={['500']}
                  />
                </Card>

                <Card title="Unit Options" subtitle="These units feed the quote popup dropdown.">
                  <ArrayListEditor
                    items={displayConfig.unit_options}
                    setItems={(items) => setDisplayField('unit_options', items)}
                    addLabel="Add unit option"
                    placeholders={['Kilograms']}
                  />
                </Card>
              </div>

              <Card title="Visual Preview Panel" subtitle="Live page and modal mock previews for screenshot-style product display and popup actions.">
                <div className="space-y-5">
                  <div className="rounded-[30px] border border-white/[0.06] bg-[#0f1117] p-5">
                    <div className="rounded-[26px] bg-[#f7f3ef] p-5">
                      <div className="grid grid-cols-1 xl:grid-cols-[1.08fr_0.92fr] gap-6">
                        <div className="space-y-4">
                          <div className="rounded-2xl border border-[#d8b7a0] bg-white p-4">
                            <div className="aspect-square overflow-hidden rounded-xl bg-[#f4f1ec] flex items-center justify-center">
                              {previewPrimaryImage ? (
                                <img src={mediaPreviewUrl(previewPrimaryImage)} alt="" className="w-full h-full object-contain" />
                              ) : (
                                <div className="text-center text-sm text-gray-400">Main image preview</div>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-3 overflow-x-auto pb-1">
                            {(previewGallery.length ? previewGallery : [{ image_url: previewPrimaryImage }]).slice(0, 5).map((item, index) => (
                              <div key={`${item.image_url || 'preview'}-${index}`} className="h-20 w-20 shrink-0 rounded-xl border border-[#d7c8bb] bg-white p-1.5 shadow-sm">
                                {item.image_url ? <img src={mediaPreviewUrl(item.image_url)} alt="" className="w-full h-full object-cover rounded-lg" /> : <div className="w-full h-full rounded-lg bg-[#f4f1ec]" />}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="border-b border-[#ded5ce] pb-4">
                            <h3 className="text-2xl font-bold text-[#141414]">{productSummary?.name || 'Product Title Preview'}</h3>
                            <p className="text-base text-red-600 mt-4">
                              {(displayConfig.price_label || 'Price')} {displayConfig.price_value_text || productSummary?.price || '160 INR / Kilograms'}
                            </p>
                            <p className="text-sm text-[#67605a] mt-2">{displayConfig.moq_text || 'MOQ : 500 Kilograms'}</p>
                          </div>

                          <div className="overflow-hidden rounded-2xl border border-[#ddd2ca]">
                            {(previewSpecs.length ? previewSpecs : [
                              { label: 'Color', value: 'Brown' },
                              { label: 'Layer', value: 'Double' },
                              { label: 'Material', value: 'Polypropylene' }
                            ]).map((row, index) => (
                              <div key={`${row.label}-${index}`} className="grid grid-cols-2">
                                <div className="bg-[#f2ece7] px-3 py-2.5 text-sm text-[#4d4741]">{row.label}</div>
                                <div className="bg-white px-3 py-2.5 text-sm text-[#181818]">{row.value}</div>
                              </div>
                            ))}
                          </div>

                          <div className="space-y-3 pt-2">
                            {displayConfig.show_quote_button ? (
                              <button type="button" className="w-full rounded-xl bg-[#ef1d1d] px-4 py-3 text-sm font-semibold text-white shadow-sm">
                                {displayConfig.quote_button_label || 'Get a Price/Quote'}
                              </button>
                            ) : null}
                            {displayConfig.show_callback_button ? (
                              <button type="button" className="w-full rounded-xl border border-[#ef1d1d] bg-white px-4 py-3 text-sm font-semibold text-[#ef1d1d]">
                                {displayConfig.callback_button_label || 'Request To Call Back'}
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 2xl:grid-cols-2 gap-5">
                    <div className="rounded-[28px] border border-white/[0.06] bg-[#11151f] p-5">
                      <div className="mx-auto max-w-md rounded-[24px] bg-white p-5 shadow-2xl">
                        <p className="text-lg font-semibold text-[#151515]">{displayConfig.quote_popup_title || 'Tell us about your requirement'}</p>
                        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#f3d2d2] bg-[#fff6f6] p-3">
                          <div className="h-14 w-14 rounded-xl overflow-hidden bg-[#f1efec] shrink-0">
                            {previewPrimaryImage ? <img src={mediaPreviewUrl(previewPrimaryImage)} alt="" className="w-full h-full object-cover" /> : null}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#161616]">{productSummary?.name || 'Product Name'}</p>
                            <p className="text-xs text-[#5a5550] mt-1">{displayConfig.price_value_text || productSummary?.price || '160 INR / Kilograms'}</p>
                          </div>
                        </div>
                        <div className="mt-4 grid grid-cols-[1fr_1fr] gap-3">
                          <input className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" placeholder="Quantity" value={displayConfig.quick_quantities?.[0] || '500'} readOnly />
                          <select className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                            {(displayConfig.unit_options || ['Kilograms']).map((item) => <option key={item}>{item}</option>)}
                          </select>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {(displayConfig.quick_quantities || ['500', '650']).slice(0, 5).map((item) => (
                            <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{item}</span>
                          ))}
                        </div>
                        <textarea rows={3} className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm" placeholder="Additional detail" />
                        <div className="mt-3 grid grid-cols-[92px_1fr] gap-3">
                          <select className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                            <option>+91</option>
                          </select>
                          <input className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" placeholder="Mobile number" />
                        </div>
                        <button type="button" className="mt-4 w-full rounded-xl bg-[#ef1d1d] px-4 py-3 text-sm font-semibold text-white">
                          {displayConfig.quote_button_label || 'Submit Now'}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="rounded-[28px] border border-white/[0.06] bg-[#11151f] p-5">
                        <div className="mx-auto max-w-md rounded-[24px] bg-white p-5 shadow-2xl">
                          <p className="text-center text-xl font-semibold text-[#151515]">{displayConfig.callback_popup_title || 'Request a call back'}</p>
                          <p className="mt-2 text-center text-sm text-slate-500">Add a mobile number to receive call from your sales team.</p>
                          <div className="mt-5 grid grid-cols-[92px_1fr] gap-3">
                            <select className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm">
                              <option>+91</option>
                            </select>
                            <input className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm" placeholder="Mobile number" />
                          </div>
                          <button type="button" className="mt-4 w-full rounded-xl bg-[#ef1d1d] px-4 py-3 text-sm font-semibold text-white">
                            {displayConfig.callback_button_label || 'Request To Call Back'}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] p-4">
                          <p className="text-xs uppercase tracking-wider text-gray-500">SEO Snapshot</p>
                          <p className="text-sm font-semibold text-white mt-2">{displayConfig.seo_title || productSummary?.name || 'SEO title preview'}</p>
                          <p className="text-xs text-gray-500 mt-2 line-clamp-4">{displayConfig.seo_description || productSummary?.short_desc || 'Meta description preview will appear here.'}</p>
                        </div>
                        <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] p-4">
                          <p className="text-xs uppercase tracking-wider text-gray-500">Rich Elements</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300">{(displayConfig.quick_quantities || []).length} quantity chips</span>
                            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">{(displayConfig.unit_options || []).length} units</span>
                            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-300">{previewSpecs.length} spec rows</span>
                            <span className="rounded-full bg-fuchsia-500/10 px-3 py-1 text-xs text-fuchsia-300">{previewGallery.length} gallery images</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card title="Product Specification Table" subtitle="These rows power the right-side specification table from your screenshot." right={
                <button type="button" onClick={addSpecRow} className="inline-flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition">
                  <Plus size={13} /> Add Row
                </button>
              }>
                <div className="space-y-3">
                  {specRows.length === 0 ? <p className="text-sm text-gray-500">No specification rows yet.</p> : null}
                  {specRows.map((row, index) => (
                    <div key={row.id || `spec-${index}`} className="grid grid-cols-1 xl:grid-cols-[1fr_1fr_120px_120px_48px] gap-3 items-start rounded-xl border border-white/[0.06] bg-[#11151f] p-3">
                      <TextInput value={row.label} placeholder="Label" onChange={(e) => setSpecRows((previous) => previous.map((item, currentIndex) => currentIndex === index ? { ...item, label: e.target.value } : item))} />
                      <TextInput value={row.value} placeholder="Value" onChange={(e) => setSpecRows((previous) => previous.map((item, currentIndex) => currentIndex === index ? { ...item, value: e.target.value } : item))} />
                      <TextInput type="number" value={row.sort_order} placeholder="Sort" onChange={(e) => setSpecRows((previous) => previous.map((item, currentIndex) => currentIndex === index ? { ...item, sort_order: e.target.value } : item))} />
                      <SelectInput value={row.is_active ? '1' : '0'} onChange={(e) => setSpecRows((previous) => previous.map((item, currentIndex) => currentIndex === index ? { ...item, is_active: e.target.value === '1' } : item))}>
                        <option value="1">Active</option>
                        <option value="0">Hidden</option>
                      </SelectInput>
                      <button type="button" onClick={() => removeSpecRow(index)} className="h-[42px] flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="Image Gallery Manager" subtitle="Main image + thumbnails for the screenshot-style product gallery." right={
                <button type="button" onClick={addGalleryItem} className="inline-flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition">
                  <ImagePlus size={13} /> Add Image
                </button>
              }>
                <div className="space-y-3">
                  {galleryItems.length === 0 ? <p className="text-sm text-gray-500">No gallery items yet.</p> : null}
                  {galleryItems.map((item, index) => (
                    <div key={item.id || `gallery-${index}`} className="grid grid-cols-1 xl:grid-cols-[100px_1fr_140px_120px_48px] gap-3 rounded-xl border border-white/[0.06] bg-[#11151f] p-3 items-start">
                      <div className="w-[100px] h-[100px] rounded-xl overflow-hidden border border-white/10 bg-black/20">
                        {item.image_url ? <img src={mediaPreviewUrl(item.image_url)} alt="" className="w-full h-full object-cover" /> : null}
                      </div>
                      <div className="space-y-2">
                        <TextInput value={item.image_url} placeholder="/uploads/file.jpg or https://..." onChange={(e) => setGalleryItems((previous) => previous.map((entry, currentIndex) => currentIndex === index ? { ...entry, image_url: e.target.value } : entry))} />
                        <TextInput value={item.alt_text} placeholder="Alt text" onChange={(e) => setGalleryItems((previous) => previous.map((entry, currentIndex) => currentIndex === index ? { ...entry, alt_text: e.target.value } : entry))} />
                      </div>
                      <div className="space-y-2">
                        <TextInput type="number" value={item.sort_order} placeholder="Sort" onChange={(e) => setGalleryItems((previous) => previous.map((entry, currentIndex) => currentIndex === index ? { ...entry, sort_order: e.target.value } : entry))} />
                        <SelectInput value={item.is_active ? '1' : '0'} onChange={(e) => setGalleryItems((previous) => previous.map((entry, currentIndex) => currentIndex === index ? { ...entry, is_active: e.target.value === '1' } : entry))}>
                          <option value="1">Active</option>
                          <option value="0">Hidden</option>
                        </SelectInput>
                      </div>
                      <div className="space-y-2">
                        <Toggle checked={item.is_primary} onChange={() => setGalleryItems((previous) => previous.map((entry, currentIndex) => ({ ...entry, is_primary: currentIndex === index })))} label="Primary" />
                      </div>
                      <button type="button" onClick={() => removeGalleryItem(index)} className="h-[42px] flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="SEO, Schema and Rich Results" subtitle="Fully SEO-friendly product setup with canonical, OG, schema.org Product, breadcrumb and FAQ controls.">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>SEO Title</FieldLabel>
                    <TextInput value={displayConfig.seo_title} onChange={(e) => setDisplayField('seo_title', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Canonical Path</FieldLabel>
                    <TextInput value={displayConfig.canonical_path} onChange={(e) => setDisplayField('canonical_path', e.target.value)} placeholder="/products/new-vision-tarpaulins" />
                  </div>
                  <div className="xl:col-span-2">
                    <FieldLabel>SEO Description</FieldLabel>
                    <TextArea rows={3} value={displayConfig.seo_description} onChange={(e) => setDisplayField('seo_description', e.target.value)} />
                  </div>
                  <div className="xl:col-span-2">
                    <FieldLabel>SEO Keywords</FieldLabel>
                    <TextArea rows={2} value={displayConfig.seo_keywords} onChange={(e) => setDisplayField('seo_keywords', e.target.value)} placeholder="tarpaulin, hdpe tarpaulin, laminated woven fabric" />
                  </div>
                  <div>
                    <FieldLabel>Robots</FieldLabel>
                    <TextInput value={displayConfig.robots_directive} onChange={(e) => setDisplayField('robots_directive', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Open Graph Image</FieldLabel>
                    <TextInput value={displayConfig.og_image} onChange={(e) => setDisplayField('og_image', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>OG Title</FieldLabel>
                    <TextInput value={displayConfig.og_title} onChange={(e) => setDisplayField('og_title', e.target.value)} />
                  </div>
                  <div className="xl:col-span-2">
                    <FieldLabel>OG Description</FieldLabel>
                    <TextArea rows={3} value={displayConfig.og_description} onChange={(e) => setDisplayField('og_description', e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                  <div>
                    <FieldLabel>Schema Brand</FieldLabel>
                    <TextInput value={displayConfig.schema_brand} onChange={(e) => setDisplayField('schema_brand', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Schema Model</FieldLabel>
                    <TextInput value={displayConfig.schema_model} onChange={(e) => setDisplayField('schema_model', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Schema SKU</FieldLabel>
                    <TextInput value={displayConfig.schema_sku} onChange={(e) => setDisplayField('schema_sku', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Schema MPN</FieldLabel>
                    <TextInput value={displayConfig.schema_mpn} onChange={(e) => setDisplayField('schema_mpn', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Schema GTIN</FieldLabel>
                    <TextInput value={displayConfig.schema_gtin} onChange={(e) => setDisplayField('schema_gtin', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Price Currency</FieldLabel>
                    <TextInput value={displayConfig.schema_price_currency} onChange={(e) => setDisplayField('schema_price_currency', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Price Valid Until</FieldLabel>
                    <TextInput type="date" value={displayConfig.schema_price_valid_until || ''} onChange={(e) => setDisplayField('schema_price_valid_until', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Availability</FieldLabel>
                    <TextInput value={displayConfig.schema_availability} onChange={(e) => setDisplayField('schema_availability', e.target.value)} />
                  </div>
                  <div>
                    <FieldLabel>Condition</FieldLabel>
                    <TextInput value={displayConfig.schema_condition} onChange={(e) => setDisplayField('schema_condition', e.target.value)} />
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 2xl:grid-cols-2 gap-5">
                <Card title="Breadcrumb Controls" subtitle="Manage breadcrumb entries without typing JSON." right={
                  <button type="button" onClick={addBreadcrumb} className="inline-flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition">
                    <Plus size={13} /> Add Breadcrumb
                  </button>
                }>
                  <div className="space-y-3">
                    {displayConfig.breadcrumb_items.map((item, index) => (
                      <div key={index} className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_48px] gap-3 rounded-xl border border-white/[0.06] bg-[#11151f] p-3">
                        <TextInput value={item.name} placeholder="Label" onChange={(e) => setDisplayField('breadcrumb_items', displayConfig.breadcrumb_items.map((entry, currentIndex) => currentIndex === index ? { ...entry, name: e.target.value } : entry))} />
                        <TextInput value={item.url} placeholder="/products" onChange={(e) => setDisplayField('breadcrumb_items', displayConfig.breadcrumb_items.map((entry, currentIndex) => currentIndex === index ? { ...entry, url: e.target.value } : entry))} />
                        <button type="button" onClick={() => setDisplayField('breadcrumb_items', displayConfig.breadcrumb_items.filter((_, currentIndex) => currentIndex !== index))} className="h-[42px] flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card title="FAQ Controls" subtitle="Add SEO FAQ rich results without raw JSON." right={
                  <button type="button" onClick={addFaqItem} className="inline-flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition">
                    <Plus size={13} /> Add FAQ
                  </button>
                }>
                  <div className="space-y-3">
                    {displayConfig.faq_items.length === 0 ? <p className="text-sm text-gray-500">No FAQ items yet.</p> : null}
                    {displayConfig.faq_items.map((item, index) => (
                      <div key={index} className="rounded-xl border border-white/[0.06] bg-[#11151f] p-3 space-y-2">
                        <TextInput value={item.question} placeholder="Question" onChange={(e) => setDisplayField('faq_items', displayConfig.faq_items.map((entry, currentIndex) => currentIndex === index ? { ...entry, question: e.target.value } : entry))} />
                        <TextArea rows={3} value={item.answer} placeholder="Answer" onChange={(e) => setDisplayField('faq_items', displayConfig.faq_items.map((entry, currentIndex) => currentIndex === index ? { ...entry, answer: e.target.value } : entry))} />
                        <div className="flex justify-end">
                          <button type="button" onClick={() => setDisplayField('faq_items', displayConfig.faq_items.filter((_, currentIndex) => currentIndex !== index))} className="inline-flex items-center gap-2 text-xs font-medium text-red-400 hover:text-red-300 transition">
                            <Trash2 size={13} /> Remove FAQ
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </>
          ) : null}

          {activeTab === 'forms' ? (
            <>
              <Card title="Form Header Controls" subtitle="Full form builder with clean admin controls and auto-generated technical values.">
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                  <div>
                    <FieldLabel>Form Name</FieldLabel>
                    <TextInput value={formEditor.name} onChange={(e) => setFormEditor((previous) => ({ ...previous, name: e.target.value, slug: normalizeSlug(e.target.value) }))} />
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">Auto Slug</p>
                    <p className="mt-1 text-sm text-gray-200">{formEditor.slug || normalizeSlug(formEditor.name) || 'form-slug'}</p>
                    <p className="mt-1 text-[11px] text-gray-500">Generated automatically from the form name.</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
                    <p className="text-[11px] uppercase tracking-wider text-gray-500">Form Identity</p>
                    <p className="mt-1 text-sm text-gray-200">{formEditor.id ? 'Saved form' : 'New form draft'}</p>
                    <p className="mt-1 text-[11px] text-gray-500">{formEditor.id ? `${formsType} configuration loaded from admin records.` : 'Technical ids stay hidden until save completes.'}</p>
                  </div>
                  <div className="xl:col-span-2">
                    <FieldLabel>Category Scope</FieldLabel>
                    <SelectInput value={formEditor.category_id} onChange={(e) => setFormEditor((previous) => ({ ...previous, category_id: e.target.value }))}>
                      <option value="">Global default</option>
                      {categories.filter((item) => !item.parent_id).map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </SelectInput>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Toggle checked={!!formEditor.is_default} onChange={() => setFormEditor((previous) => ({ ...previous, is_default: !previous.is_default }))} label="Default Form" />
                    <Toggle checked={!!formEditor.is_active} onChange={() => setFormEditor((previous) => ({ ...previous, is_active: !previous.is_active }))} label="Active Form" />
                  </div>
                </div>
              </Card>

              <Card title="Dynamic Field Builder" subtitle="Fluent form-style field builder with reusable presets, simple settings and true drag-and-drop controls." right={
                <button
                  type="button"
                  onClick={() => setFormEditor((previous) => ({
                    ...previous,
                    fields: normalizeFieldSort([
                      ...previous.fields,
                      {
                        id: null,
                        field_key: '',
                        field_label: '',
                        field_type: 'text',
                        placeholder: '',
                        help_text: '',
                        default_value: '',
                        is_required: false,
                        sort_order: previous.fields.length + 1,
                        is_active: true,
                        options: []
                      }
                    ])
                  }))}
                  className="inline-flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition"
                >
                  <Plus size={13} /> Add Custom Field
                </button>
              }>
                <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] p-4 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-white">Reusable Presets</p>
                    <p className="text-xs text-gray-500 mt-1">One click adds common quote and callback fields with icons and ready defaults.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
                    {fieldPresets.map((preset) => {
                      const Icon = preset.icon;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => addPresetField(preset)}
                          className="rounded-xl border border-white/[0.06] bg-[#0f1117] p-3 text-left hover:border-blue-500/40 hover:bg-blue-500/5 transition"
                        >
                          <div className="flex items-center gap-2 text-blue-300">
                            <Icon size={15} />
                            <span className="text-sm font-medium">{preset.label}</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-2">{preset.field.field_type} field preset</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  {formEditor.fields.length === 0 ? <p className="text-sm text-gray-500">No fields yet.</p> : null}
                  {formEditor.fields.map((field, index) => (
                    <div key={field.id || `field-${index}`} className="rounded-2xl border border-white/[0.06] bg-[#11151f] p-4 space-y-4">
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            draggable
                            onDragStart={() => setDraggedFieldIndex(index)}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={() => moveFieldByDrag(draggedFieldIndex, index)}
                            onDragEnd={() => setDraggedFieldIndex(null)}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-gray-400 cursor-grab active:cursor-grabbing ${
                              draggedFieldIndex === index ? 'border-blue-500/40 bg-blue-500/10' : 'border-white/[0.06] bg-[#0f1117]'
                            }`}
                          >
                            <GripVertical size={14} />
                            <span className="text-[11px] uppercase tracking-wider">Drag</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{field.field_label || `Field ${index + 1}`}</p>
                            <p className="text-xs text-gray-500 mt-1">{field.field_type} - sort {field.sort_order || index + 1}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`rounded-full px-2 py-1 text-[11px] ${field.is_required ? 'bg-amber-500/10 text-amber-300' : 'bg-gray-500/10 text-gray-400'}`}>
                            {field.is_required ? 'Required' : 'Optional'}
                          </span>
                          <span className={`rounded-full px-2 py-1 text-[11px] ${field.is_active ? 'bg-emerald-500/10 text-emerald-300' : 'bg-gray-500/10 text-gray-400'}`}>
                            {field.is_active ? 'Active' : 'Hidden'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
                        <TextInput
                          value={field.field_label}
                          placeholder="Field label"
                          onChange={(e) => updateFieldAt(index, {
                            field_label: e.target.value,
                            field_key: normalizeFieldKey(e.target.value)
                          })}
                        />
                        <div className="rounded-lg border border-white/[0.08] bg-[#0f1117] px-3 py-2.5">
                          <p className="text-[11px] uppercase tracking-wider text-gray-500">Auto Field Key</p>
                          <p className="mt-1 text-sm text-gray-300">{field.field_key || normalizeFieldKey(field.field_label) || 'auto_generated_key'}</p>
                        </div>
                        <SelectInput value={field.field_type} onChange={(e) => updateFieldAt(index, { field_type: e.target.value })}>
                          <option value="text">Text</option>
                          <option value="textarea">Textarea</option>
                          <option value="number">Number</option>
                          <option value="select">Select</option>
                          <option value="phone">Phone</option>
                          <option value="hidden">Hidden</option>
                          <option value="radio">Radio</option>
                          <option value="checkbox">Checkbox</option>
                        </SelectInput>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-[#0f1117] px-4 py-3">
                        <p className="text-[11px] uppercase tracking-wider text-gray-500">Content Settings</p>
                        <p className="mt-1 text-xs text-gray-500">Manage the wording that visitors see inside this element, including hints and starting values.</p>
                      </div>
                      <div className="grid grid-cols-1 xl:grid-cols-4 gap-3">
                        <TextInput value={field.placeholder} placeholder="Placeholder" onChange={(e) => updateFieldAt(index, { placeholder: e.target.value })} />
                        <TextInput value={field.help_text} placeholder="Help text" onChange={(e) => updateFieldAt(index, { help_text: e.target.value })} />
                        <TextInput value={field.default_value} placeholder="Default value" onChange={(e) => updateFieldAt(index, { default_value: e.target.value })} />
                        <TextInput type="number" value={field.sort_order} placeholder="Sort order" onChange={(e) => updateFieldAt(index, { sort_order: e.target.value })} />
                      </div>
                      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
                        <div className="rounded-xl border border-white/[0.06] bg-[#0f1117] px-3 py-3">
                          <p className="text-[11px] uppercase tracking-wider text-gray-500">Element Name</p>
                          <p className="mt-1 text-sm text-white">{field.field_label || 'Untitled field'}</p>
                          <p className="mt-1 text-[11px] text-gray-500">Simple wording that the user sees on the form.</p>
                        </div>
                        <div className="rounded-xl border border-white/[0.06] bg-[#0f1117] px-3 py-3">
                          <p className="text-[11px] uppercase tracking-wider text-gray-500">Element Type</p>
                          <p className="mt-1 text-sm text-white capitalize">{field.field_type}</p>
                          <p className="mt-1 text-[11px] text-gray-500">Pick text, textarea, select, phone or another input style.</p>
                        </div>
                        <div className="rounded-xl border border-white/[0.06] bg-[#0f1117] px-3 py-3">
                          <p className="text-[11px] uppercase tracking-wider text-gray-500">Element Behavior</p>
                          <p className="mt-1 text-sm text-white">{field.is_active ? 'Visible to visitors' : 'Hidden from visitors'}</p>
                          <p className="mt-1 text-[11px] text-gray-500">{field.is_required ? 'Required before submit.' : 'Optional extra input.'}</p>
                        </div>
                      </div>
                      <div className="rounded-xl border border-white/[0.06] bg-[#0f1117] px-4 py-3">
                        <p className="text-[11px] uppercase tracking-wider text-gray-500">Behavior Settings</p>
                        <p className="mt-1 text-xs text-gray-500">Control whether this element is visible and whether the visitor must complete it before submit.</p>
                      </div>
                      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
                        <Toggle checked={!!field.is_required} onChange={() => updateFieldAt(index, { is_required: !field.is_required })} label="Required Field" />
                        <Toggle checked={!!field.is_active} onChange={() => updateFieldAt(index, { is_active: !field.is_active })} label="Active Field" />
                      </div>
                      {['select', 'radio', 'checkbox'].includes(field.field_type) ? (
                        <div>
                          <div className="rounded-xl border border-white/[0.06] bg-[#0f1117] px-4 py-3 mb-3">
                            <p className="text-[11px] uppercase tracking-wider text-gray-500">Choice Settings</p>
                            <p className="mt-1 text-xs text-gray-500">Arrange the visitor-facing choices in the exact order you want them shown inside the popup.</p>
                          </div>
                          <FieldLabel>Field Options</FieldLabel>
                          <ArrayListEditor
                            items={field.options || []}
                            setItems={(items) => setFormEditor((previous) => ({
                              ...previous,
                              fields: previous.fields.map((entry, currentIndex) => currentIndex === index ? { ...entry, options: items } : entry)
                            }))}
                            addLabel="Add option"
                            placeholders={['Option value']}
                          />
                        </div>
                      ) : null}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => removeFieldAt(index)}
                          className="inline-flex items-center gap-2 text-xs font-medium text-red-400 hover:text-red-300 transition"
                        >
                          <Trash2 size={13} /> Remove Field
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="Rendered Popup Preview" subtitle="Live Fluent-form style preview for the current quote or callback configuration.">
                <div className="grid grid-cols-1 2xl:grid-cols-[0.95fr_1.05fr] gap-5">
                  <div className="rounded-[28px] border border-white/[0.06] bg-[#11151f] p-6">
                    <div className="mx-auto max-w-md rounded-[24px] bg-white p-5 shadow-2xl">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-lg font-semibold text-slate-900">{formEditor.name || 'Popup Form'}</p>
                          <p className="text-xs text-slate-500 mt-1">{formsType === 'quote' ? displayConfig.quote_popup_title : displayConfig.callback_popup_title}</p>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 capitalize">{formsType}</span>
                      </div>

                                            {formsType === 'quote' ? (
                        <div className="mt-4 rounded-2xl border border-[#f2d3d3] bg-[#fff6f6] p-3">
                          <div className="flex items-center gap-3">
                            <div className="h-14 w-14 rounded-xl overflow-hidden bg-[#f0ece7] shrink-0">
                              {previewPrimaryImage ? <img src={mediaPreviewUrl(previewPrimaryImage)} alt="" className="w-full h-full object-cover" /> : null}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900">{productSummary?.name || 'Selected Product'}</p>
                              <p className="text-xs text-slate-500 mt-1">{displayConfig.price_value_text || productSummary?.price || '160 INR / Kilograms'}</p>
                            </div>
                          </div>
                        </div>
                      ) : null}

                      <div className="mt-5 space-y-3">
                        {formsType === 'quote' ? (
                          <>
                            <div className="grid grid-cols-[1fr_1fr] gap-3">
                              <input className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none" readOnly value={displayConfig.quick_quantities?.[0] || '500'} />
                              <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none">
                                {(displayConfig.unit_options || ['Kilograms']).map((item) => <option key={item}>{item}</option>)}
                              </select>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {(displayConfig.quick_quantities || []).slice(0, 5).map((item) => (
                                <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">{item}</span>
                              ))}
                            </div>
                          </>
                        ) : null}

                        {activePreviewFields.length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-400">
                            Add fields or choose a preset to preview the popup form.
                          </div>
                        ) : (
                          activePreviewFields.map((field, index) => {
                              const Icon = fieldTypeIcon(field.field_type);
                              return (
                                <div key={field.id || `preview-${index}`} className="space-y-1.5">
                                  <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    <Icon size={13} />
                                    <span>{field.field_label || field.field_key || `Field ${index + 1}`}</span>
                                    {field.is_required ? <span className="text-rose-500">*</span> : null}
                                  </label>
                                  {field.field_type === 'textarea' ? (
                                    <textarea rows={3} placeholder={field.placeholder || 'Type here...'} className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none" />
                                  ) : field.field_type === 'select' ? (
                                    <select className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none">
                                      <option>{field.placeholder || `Select ${field.field_label || 'option'}`}</option>
                                      {(field.options || []).map((option, optionIndex) => (
                                        <option key={`${option}-${optionIndex}`}>{option}</option>
                                      ))}
                                    </select>
                                  ) : (
                                    <input
                                      type={field.field_type === 'number' ? 'number' : 'text'}
                                      placeholder={field.placeholder || field.default_value || 'Enter value'}
                                      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none"
                                    />
                                  )}
                                  {field.help_text ? <p className="text-[11px] text-slate-400">{field.help_text}</p> : null}
                                </div>
                              );
                            })
                        )}
                      </div>

                      <button type="button" className="mt-5 w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white">
                        {formsType === 'quote' ? (displayConfig.quote_button_label || 'Submit Quote Request') : (displayConfig.callback_button_label || 'Request Callback')}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] p-4">
                      <p className="text-xs uppercase tracking-wider text-gray-500">Form Stats</p>
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        <div className="rounded-xl bg-[#0f1117] px-3 py-3">
                          <p className="text-[11px] text-gray-500 uppercase tracking-wider">Fields</p>
                          <p className="text-lg font-bold text-white mt-1">{formEditor.fields.length}</p>
                        </div>
                        <div className="rounded-xl bg-[#0f1117] px-3 py-3">
                          <p className="text-[11px] text-gray-500 uppercase tracking-wider">Required</p>
                          <p className="text-lg font-bold text-white mt-1">{formEditor.fields.filter((field) => field.is_required).length}</p>
                        </div>
                        <div className="rounded-xl bg-[#0f1117] px-3 py-3">
                          <p className="text-[11px] text-gray-500 uppercase tracking-wider">Active</p>
                          <p className="text-lg font-bold text-white mt-1">{formEditor.fields.filter((field) => field.is_active).length}</p>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] p-4">
                      <p className="text-xs uppercase tracking-wider text-gray-500">CTA Header Card</p>
                      <div className="mt-3 rounded-2xl border border-white/[0.06] bg-[#0f1117] p-4">
                        <p className="text-sm font-semibold text-white">{formsType === 'quote' ? (displayConfig.quote_popup_title || 'Tell us about your requirement') : (displayConfig.callback_popup_title || 'Request a call back')}</p>
                        <p className="text-xs text-gray-500 mt-2">{formsType === 'quote' ? 'This preview uses your configured quantity chips, unit selector and product summary card.' : 'This preview stays lean for callback capture and faster conversions.'}</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-white/[0.06] bg-[#11151f] p-4">
                      <p className="text-xs uppercase tracking-wider text-gray-500">Builder Notes</p>
                      <div className="mt-3 space-y-2 text-sm text-gray-400">
                        <p>Use presets first, then fine-tune placeholders, help text and defaults.</p>
                        <p>Drag the handle on each element card to reorder the popup flow naturally.</p>
                        <p>Keep quote forms richer and callback forms shorter for better conversions.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </>
          ) : null}

          {activeTab === 'leads' ? (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Leads', value: leadStats.total || 0 },
                  { label: 'New', value: leadStats.by_status?.new || 0 },
                  { label: 'Quote', value: leadStats.by_type?.quote || 0 },
                  { label: 'Callback', value: leadStats.by_type?.callback || 0 }
                ].map((item) => (
                  <div key={item.label} className="bg-[#1a1d27] border border-white/[0.06] rounded-2xl p-4">
                    <p className="text-xs uppercase tracking-wider text-gray-500">{item.label}</p>
                    <p className="text-2xl font-bold text-white mt-2">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 2xl:grid-cols-[1.4fr_1fr] gap-5">
                <Card title="Lead List" subtitle="Product-wise, category-wise and popup source wise collection.">
                  {loadingLeads ? (
                    <div className="py-20 text-center text-gray-500 text-sm">Loading leads...</div>
                  ) : leadRows.length === 0 ? (
                    <div className="py-20 text-center text-gray-500 text-sm">No leads found.</div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#11151f] px-4 py-3">
                        <button
                          type="button"
                          onClick={toggleAllLeadSelection}
                          className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white transition"
                        >
                          {selectedLeadIds.length === leadRows.length && leadRows.length > 0 ? <CheckSquare size={15} /> : <Square size={15} />}
                          <span>Select page</span>
                        </button>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <span>{selectedLeadIds.length} selected</span>
                          <span>·</span>
                          <span>{leadRows.length} visible</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-[46px_1.15fr_190px_120px] items-center gap-3 rounded-xl border border-white/[0.04] bg-white/[0.02] px-4 py-2 text-[11px] uppercase tracking-wider text-gray-500">
                        <span>Select</span>
                        <span>Lead / Product</span>
                        <span>Category / Type</span>
                        <span>Status</span>
                      </div>
                      {leadRows.map((lead) => (
                        <div
                          key={lead.id}
                          className={`rounded-2xl border transition ${
                            selectedLead?.id === lead.id
                              ? 'border-blue-500 bg-blue-500/10'
                              : 'border-white/[0.06] bg-[#11151f] hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="grid grid-cols-[46px_1.15fr_190px_120px] items-center gap-3 px-4 py-3">
                            <button
                              type="button"
                              onClick={() => toggleLeadSelection(lead.id)}
                              className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                                selectedLeadIds.includes(lead.id)
                                  ? 'border-blue-500 bg-blue-500/15 text-blue-300'
                                  : 'border-white/10 text-gray-500 hover:border-white/20 hover:text-white'
                              }`}
                            >
                              {selectedLeadIds.includes(lead.id) ? <CheckSquare size={15} /> : <Square size={15} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => openLead(lead.id)}
                              className="min-w-0 text-left"
                            >
                              <p className="text-sm font-semibold text-gray-100 truncate">{lead.product_name_snapshot || 'Unknown product'}</p>
                              <p className="text-xs text-gray-500 truncate">{lead.mobile_number || 'No mobile'} • {lead.source || 'direct'}</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                <span className="rounded-full bg-white/[0.05] px-2 py-1 text-[11px] text-gray-300">
                                  {formatDateTime(lead.created_at)}
                                </span>
                              </div>
                            </button>
                            <div className="flex flex-wrap gap-2">
                              {lead.category_name_snapshot ? <span className="rounded-full bg-white/[0.05] px-2 py-1 text-[11px] text-gray-300">{lead.category_name_snapshot}</span> : null}
                              {lead.subcategory_name_snapshot ? <span className="rounded-full bg-white/[0.03] px-2 py-1 text-[11px] text-gray-400">{lead.subcategory_name_snapshot}</span> : null}
                              {lead.inquiry_type ? <span className="rounded-full bg-blue-500/10 px-2 py-1 text-[11px] text-blue-300 capitalize">{lead.inquiry_type}</span> : null}
                            </div>
                            <div className="flex flex-col items-start gap-2">
                              <span className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] capitalize ${leadStatusClasses(lead.status)}`}>{lead.status || 'new'}</span>
                              <button
                                type="button"
                                onClick={() => openLead(lead.id)}
                                className="inline-flex items-center gap-1 text-xs text-blue-300 hover:text-blue-200 transition"
                              >
                                Open <ChevronRight size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div className="flex items-center justify-between pt-2 text-xs text-gray-500">
                        <span>Page {leadPagination.page} of {Math.max(Math.ceil((leadPagination.total || 0) / (leadPagination.limit || 20)), 1)}</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={leadPagination.page <= 1}
                            onClick={() => {
                              const next = { ...leadFilters, page: Math.max((leadPagination.page || 1) - 1, 1) };
                              setLeadFilters(next);
                              fetchLeads(next);
                            }}
                            className="px-3 py-1 rounded-lg border border-white/10 disabled:opacity-40"
                          >
                            Prev
                          </button>
                          <button
                            type="button"
                            disabled={(leadPagination.page || 1) * (leadPagination.limit || 20) >= (leadPagination.total || 0)}
                            onClick={() => {
                              const next = { ...leadFilters, page: (leadPagination.page || 1) + 1 };
                              setLeadFilters(next);
                              fetchLeads(next);
                            }}
                            className="px-3 py-1 rounded-lg border border-white/10 disabled:opacity-40"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>

                <Card title="Lead Detail" subtitle="Status, notes, payload snapshot and audit trail.">
                  {!selectedLead ? (
                    <div className="py-20 text-center text-gray-500 text-sm">Select a lead to inspect and update it.</div>
                  ) : (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-white/[0.06] bg-[#11151f] p-4 space-y-2">
                        <p className="text-sm font-semibold text-white">{selectedLead.product_name_snapshot || 'Unknown product'}</p>
                        <p className="text-xs text-gray-500">{selectedLead.category_name_snapshot || 'No category'} • {selectedLead.source}</p>
                        <p className="text-xs text-gray-400">{selectedLead.mobile_number}</p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
                          <p className="text-[11px] uppercase tracking-wider text-gray-500">Inquiry Type</p>
                          <p className="mt-1 text-sm text-white capitalize">{selectedLead.inquiry_type || 'General'}</p>
                        </div>
                        <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
                          <p className="text-[11px] uppercase tracking-wider text-gray-500">Created</p>
                          <p className="mt-1 text-sm text-white">{formatDateTime(selectedLead.created_at)}</p>
                        </div>
                        <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
                          <p className="text-[11px] uppercase tracking-wider text-gray-500">Current Status</p>
                          <p className="mt-1 text-sm text-white capitalize">{selectedLead.status || 'new'}</p>
                        </div>
                      </div>
                      <div>
                        <FieldLabel>Status</FieldLabel>
                        <SelectInput value={leadStatus} onChange={(e) => setLeadStatus(e.target.value)}>
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="qualified">Qualified</option>
                          <option value="closed">Closed</option>
                          <option value="archived">Archived</option>
                        </SelectInput>
                      </div>
                      <div>
                        <FieldLabel>Admin Notes</FieldLabel>
                        <TextArea rows={5} value={leadNotes} onChange={(e) => setLeadNotes(e.target.value)} />
                      </div>
                      <div>
                        <FieldLabel>Submitted Field Values</FieldLabel>
                        <div className="grid grid-cols-1 gap-2">
                          {normalizeLeadPayloadEntries(selectedLead.raw_form_payload || {}).length === 0 ? (
                            <div className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3 text-sm text-gray-500">
                              No submitted field details available.
                            </div>
                          ) : (
                            normalizeLeadPayloadEntries(selectedLead.raw_form_payload || {}).map((entry) => (
                              <div key={entry.key} className="rounded-xl border border-white/[0.06] bg-[#11151f] px-3 py-3">
                                <p className="text-[11px] uppercase tracking-wider text-gray-500">{entry.label}</p>
                                <p className="mt-1 text-sm text-gray-200 break-words">{entry.value}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={saveLeadChanges}
                          disabled={savingLead}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium transition"
                        >
                          <Save size={14} /> {savingLead ? 'Saving...' : 'Save Lead'}
                        </button>
                        <button
                          type="button"
                          onClick={() => navigator.clipboard.writeText(
                            normalizeLeadPayloadEntries(selectedLead.raw_form_payload || {})
                              .map((entry) => `${entry.label}: ${entry.value}`)
                              .join('\n')
                          )}
                          className="px-4 py-2 rounded-xl border border-white/10 text-gray-300 hover:text-white hover:bg-white/5 transition"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                      <div>
                        <FieldLabel>Audit Timeline</FieldLabel>
                        <div className="space-y-2">
                          {(selectedLead.audit_logs || []).map((item) => (
                            <div key={item.id} className="rounded-xl border border-white/[0.06] bg-[#11151f] p-3">
                              <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">{item.action}</p>
                              <p className="text-[11px] text-gray-500 mt-1">{new Date(item.created_at).toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
