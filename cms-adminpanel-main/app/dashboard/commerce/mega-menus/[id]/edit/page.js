'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Eye,
  Image as ImageIcon,
  Link2,
  Monitor,
  MousePointerClick,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Tablet,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import {
  bindProductMegaMenu,
  deleteProductMegaMenu,
  duplicateProductMegaMenu,
  getProductMegaMenu,
  getProductMegaMenuOptions,
  publishProductMegaMenu,
  resolveProductMegaMenuPreview,
  saveProductMegaMenuSection,
  unpublishProductMegaMenu,
  updateProductMegaMenu
} from '../../../../../../lib/productMegaMenus';

function cardClass() {
  return 'rounded-[28px] border border-white/[0.07] bg-[#171b25] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.18)]';
}

function inputClass() {
  return 'w-full rounded-2xl border border-white/[0.08] bg-[#0f131c] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500/40';
}

function subtleButtonClass(active = false) {
  return `inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-sm transition ${
    active
      ? 'border-blue-500/30 bg-blue-500/15 text-blue-100'
      : 'border-white/[0.08] bg-[#10141d] text-gray-200 hover:bg-white/[0.04]'
  }`;
}

function solidButtonClass(kind = 'primary') {
  if (kind === 'danger') return 'inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60';
  if (kind === 'success') return 'inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-60';
  return 'inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60';
}

function emptyCategorySource(sort = 1) {
  return {
    source_mode: 'manual',
    category_id: '',
    custom_label: '',
    icon_type: 'media',
    icon_value: '',
    badge_text: '',
    sort_order: sort,
    is_active: 1
  };
}

function emptyFooter(sort = 1) {
  return {
    label: '',
    value: '',
    icon_type: 'media',
    icon_value: '',
    link_url: '',
    sort_order: sort,
    is_active: 1
  };
}

function fallbackPromo() {
  return {
    title: '',
    subtitle: '',
    description: '',
    image_url: '',
    button_primary_label: '',
    button_primary_url: '',
    button_secondary_label: '',
    button_secondary_url: '',
    brochure_label: '',
    brochure_url: '',
    background_style: 'soft-panel',
    align_mode: 'center',
    is_active: 1
  };
}

function fallbackStyle(theme = 'corporate-blue') {
  return {
    theme_key: theme,
    border_radius: 24,
    shadow_style: 'xl-soft',
    column_gap: 24,
    row_gap: 16,
    title_color: '#0f2748',
    text_color: '#1f2937',
    muted_color: '#6b7280',
    accent_color: '#1d4ed8',
    background_color: '#ffffff',
    panel_background: '#ffffff',
    hover_background: '#eff6ff',
    badge_background: '#dbeafe',
    badge_text_color: '#1d4ed8',
    button_primary_style: 'solid-blue',
    button_secondary_style: 'outline-blue',
    custom_css: ''
  };
}

function fallbackBinding(location = 'header') {
  return {
    menu_id: '',
    menu_item_id: '',
    location,
    is_active: 1
  };
}

function fallbackSettings(data) {
  return {
    name: data?.name || '',
    slug: data?.slug || '',
    status: data?.status || 'draft',
    menu_location: data?.menu_location || 'header',
    trigger_type: data?.trigger_type || 'hover',
    layout_type: 'categories-subcategories-products-promo',
    theme_key: data?.theme_key || 'corporate-blue',
    width_mode: 'container',
    container_mode: 'boxed',
    show_promo_panel: Number(data?.show_promo_panel ?? 1),
    show_footer_strip: 0,
    animation_type: data?.animation_type || 'fade-slide',
    open_delay_ms: Number(data?.open_delay_ms ?? 120),
    close_delay_ms: Number(data?.close_delay_ms ?? 180),
    default_active_category_id: data?.default_active_category_id || '',
    default_active_subcategory_id: data?.default_active_subcategory_id || '',
    is_active: Number(data?.is_active ?? 1)
  };
}

function snapshot(value) {
  return JSON.stringify(value);
}

function buildBaseline(settings, categorySources, promo, footerBlocks, styles, binding) {
  return {
    settings: snapshot(settings),
    content: snapshot(categorySources),
    promo: snapshot(promo),
    footer: snapshot(footerBlocks),
    style: snapshot(styles),
    binding: snapshot(binding)
  };
}

function ensureId(value) {
  if (value === null || value === undefined || value === '') return '';
  return String(value);
}

function isActive(value) {
  return value === undefined || value === null || Number(value) === 1;
}

function isMediaPath(value) {
  const text = String(value || '').toLowerCase();
  return text.includes('/uploads/') || text.endsWith('.png') || text.endsWith('.svg') || text.endsWith('.jpg') || text.endsWith('.jpeg') || text.endsWith('.webp');
}

function buildFixedColumns(showPromoPanel = 1) {
  const columns = [
    { column_key: 'categories', column_type: 'category-list', title: 'Product Categories', width_units: 3, sort_order: 1, is_active: 1 },
    { column_key: 'subcategories', column_type: 'subcategory-list', title: 'Sub Categories', width_units: 3, sort_order: 2, is_active: 1 },
    { column_key: 'products', column_type: 'product-list', title: 'Products', width_units: 4, sort_order: 3, is_active: 1 }
  ];

  if (Number(showPromoPanel) === 1) {
    columns.push({ column_key: 'promo', column_type: 'promo-panel', title: 'Promo Panel', width_units: 3, sort_order: 4, is_active: 1 });
  }

  return columns;
}

function sectionActionButton({ children, onClick, kind = 'soft', disabled = false }) {
  if (kind === 'primary') {
    return (
      <button type="button" onClick={onClick} className={solidButtonClass()} disabled={disabled}>
        {children}
      </button>
    );
  }
  return (
    <button type="button" onClick={onClick} className={subtleButtonClass()} disabled={disabled}>
      {children}
    </button>
  );
}

function Section({ title, description, actions, children }) {
  return (
    <section className={cardClass()}>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {description ? <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-400">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">{label}</span>
      {children}
      {hint ? <span className="mt-2 block text-xs text-gray-500">{hint}</span> : null}
    </label>
  );
}

function ToggleTile({ label, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm transition ${
        checked ? 'border-blue-500/30 bg-blue-500/15 text-blue-100' : 'border-white/[0.08] bg-[#10141d] text-gray-300'
      }`}
    >
      <span>{label}</span>
      <span className={`relative h-5 w-10 rounded-full transition ${checked ? 'bg-blue-600' : 'bg-gray-700'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${checked ? 'left-5' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

function MediaPickerModal({ open, media, onClose, onPick }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const filtered = media.filter((item) => {
    const haystack = [item.file_name, item.file_type, item.file_path, item.file_url].join(' ').toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/75 p-4 md:p-8">
      <div className="mx-auto flex h-full max-w-6xl flex-col rounded-[30px] border border-white/[0.08] bg-[#10141d] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-white">Pick Image / Icon</h3>
            <p className="mt-1 text-sm text-gray-400">PNG ya SVG choose karo. Preview me same fixed size me fit ho jayega.</p>
          </div>
          <button type="button" onClick={onClose} className={subtleButtonClass()}>
            <X size={14} />
            Close
          </button>
        </div>
        <div className="mt-4">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search uploaded media"
            className={inputClass()}
          />
        </div>
        <div className="mt-5 grid flex-1 grid-cols-2 gap-4 overflow-auto pr-1 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const imagePath = item.file_path || item.file_url;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPick(imagePath)}
                className="overflow-hidden rounded-3xl border border-white/[0.06] bg-[#171b25] text-left transition hover:border-blue-500/30 hover:bg-[#1d2230]"
              >
                <div className="aspect-[1.15/1] bg-[#0b0e15]">
                  {imagePath ? (
                    <img src={imagePath} alt={item.file_name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-500">
                      <ImageIcon size={18} />
                    </div>
                  )}
                </div>
                <div className="space-y-1 p-4">
                  <div className="line-clamp-2 text-sm font-medium text-white">{item.file_name || 'Media item'}</div>
                  <div className="text-xs text-gray-500">{item.file_type || 'file'}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function IconPreview({ value, name }) {
  if (isMediaPath(value)) {
    return (
      <span className="inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] border border-[#d9e6ff] bg-[#f8fbff] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
        <img src={value} alt={name || 'Icon'} className="h-5 w-5 object-contain" />
      </span>
    );
  }
  return (
    <span className="inline-flex h-11 w-11 items-center justify-center rounded-[14px] border border-[#d9e6ff] bg-[#f8fbff] text-[11px] font-semibold text-[#1d4ed8] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
      {(name || 'CT').slice(0, 2).toUpperCase()}
    </span>
  );
}

export default function EditMegaMenuPage() {
  const params = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [options, setOptions] = useState(null);
  const [settings, setSettings] = useState(null);
  const [categorySources, setCategorySources] = useState([]);
  const [promo, setPromo] = useState(fallbackPromo());
  const [footerBlocks, setFooterBlocks] = useState([]);
  const [styles, setStyles] = useState(fallbackStyle());
  const [binding, setBinding] = useState(fallbackBinding());
  const [baseline, setBaseline] = useState(null);
  const [savingKey, setSavingKey] = useState('');
  const [previewPayload, setPreviewPayload] = useState(null);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [previewTrigger, setPreviewTrigger] = useState('hover');
  const [previewCategoryId, setPreviewCategoryId] = useState('');
  const [previewSubcategoryId, setPreviewSubcategoryId] = useState('');
  const [mediaPicker, setMediaPicker] = useState({ open: false, target: '', index: -1 });

  const menuOptions = options?.menu_items?.menus || [];
  const menuItems = options?.menu_items?.items || [];
  const categories = options?.categories || [];
  const media = options?.media || [];
  const themeOptions = options?.themes || [];

  async function loadData() {
    try {
      setLoading(true);
      setError('');
      const [detailRes, optionsRes] = await Promise.all([getProductMegaMenu(params.id), getProductMegaMenuOptions()]);
      const detail = detailRes?.data;
      const nextSettings = fallbackSettings(detail);
      const nextCategorySources = (detail?.category_sources?.length ? detail.category_sources : [emptyCategorySource(1)]).map((item, index) => ({
        ...emptyCategorySource(index + 1),
        ...item,
        category_id: ensureId(item.category_id),
        icon_value: item.icon_value || ''
      }));
      const nextPromo = detail?.promo_block ? { ...fallbackPromo(), ...detail.promo_block } : fallbackPromo();
      const nextFooter = [];
      const nextStyles = detail?.styles ? { ...fallbackStyle(detail.theme_key), ...detail.styles } : fallbackStyle(detail?.theme_key);
      const nextBinding = detail?.binding
        ? { ...fallbackBinding(detail.menu_location), ...detail.binding, menu_id: ensureId(detail.binding.menu_id), menu_item_id: ensureId(detail.binding.menu_item_id) }
        : fallbackBinding(detail?.menu_location);

      setOptions(optionsRes?.data);
      setSettings(nextSettings);
      setCategorySources(nextCategorySources);
      setPromo(nextPromo);
      setFooterBlocks(nextFooter);
      setStyles(nextStyles);
      setBinding(nextBinding);
      setPreviewTrigger(nextSettings.trigger_type || 'hover');
      setPreviewCategoryId(ensureId(nextSettings.default_active_category_id));
      setPreviewSubcategoryId(ensureId(nextSettings.default_active_subcategory_id));
      setBaseline(buildBaseline(nextSettings, nextCategorySources, nextPromo, nextFooter, nextStyles, nextBinding));
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Simple builder load nahi ho paya.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (params.id) loadData();
  }, [params.id]);

  const filteredMenuItems = useMemo(() => {
    if (!binding?.menu_id) return menuItems;
    return menuItems.filter((item) => String(item.menu_id) === String(binding.menu_id));
  }, [binding?.menu_id, menuItems]);

  const dirtyMap = useMemo(() => {
    if (!baseline || !settings) return {};
    return {
      settings: baseline.settings !== snapshot(settings),
      content: baseline.content !== snapshot(categorySources),
      promo: baseline.promo !== snapshot(promo),
      footer: baseline.footer !== snapshot(footerBlocks),
      style: baseline.style !== snapshot(styles),
      binding: baseline.binding !== snapshot(binding)
    };
  }, [baseline, settings, categorySources, promo, footerBlocks, styles, binding]);

  const hasUnsavedChanges = Object.values(dirtyMap).some(Boolean);

  useEffect(() => {
    const handler = (event) => {
      if (!hasUnsavedChanges) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedChanges]);

  const activeCategoriesCount = useMemo(
    () => categorySources.filter((item) => isActive(item.is_active) && item.category_id).length,
    [categorySources]
  );

  const publishIssues = useMemo(() => {
    const issues = [];
    if (!binding.menu_id || !binding.menu_item_id) issues.push('Menu binding complete karo');
    if (!activeCategoriesCount) issues.push('At least one active category chahiye');
    return issues;
  }, [binding, activeCategoriesCount]);

  async function resolvePreview() {
    if (!settings) return;
    try {
      const response = await resolveProductMegaMenuPreview({
        mega_menu_id: Number(params.id),
        menu_location: settings.menu_location,
        layout_type: 'categories-subcategories-products-promo',
        theme_key: styles.theme_key || settings.theme_key,
        default_active_category_id: previewCategoryId ? Number(previewCategoryId) : null,
        default_active_subcategory_id: previewSubcategoryId ? Number(previewSubcategoryId) : null,
        category_sources: categorySources.map((item, index) => ({
          ...item,
          category_id: item.category_id ? Number(item.category_id) : null,
          sort_order: index + 1
        })),
        product_sources: [],
        promo,
        style: styles
      });
      setPreviewPayload(response?.data || null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Preview load nahi hua.');
    }
  }

  useEffect(() => {
    if (!loading && settings) {
      resolvePreview();
    }
  }, [loading, settings?.menu_location, settings?.theme_key]);

  useEffect(() => {
    if (!loading && settings) {
      resolvePreview();
    }
  }, [previewCategoryId, previewSubcategoryId, previewTrigger]);

  function setCategoryItem(index, key, value) {
    setCategorySources((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: value } : item)));
  }

  function setFooterItem(index, key, value) {
    setFooterBlocks((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, [key]: value } : item)));
  }

  function removeCategory(index) {
    setCategorySources((current) => current.filter((_, itemIndex) => itemIndex !== index).map((item, itemIndex) => ({ ...item, sort_order: itemIndex + 1 })));
  }

  function removeFooter(index) {
    setFooterBlocks((current) => current.filter((_, itemIndex) => itemIndex !== index).map((item, itemIndex) => ({ ...item, sort_order: itemIndex + 1 })));
  }

  function openMediaPicker(target, index = -1) {
    setMediaPicker({ open: true, target, index });
  }

  function applyMediaSelection(value) {
    if (mediaPicker.target === 'promo') {
      setPromo((current) => ({ ...current, image_url: value }));
    }
    if (mediaPicker.target === 'category-icon' && mediaPicker.index >= 0) {
      setCategoryItem(mediaPicker.index, 'icon_value', value);
    }
    if (mediaPicker.target === 'footer-icon' && mediaPicker.index >= 0) {
      setFooterItem(mediaPicker.index, 'icon_value', value);
    }
    setMediaPicker({ open: false, target: '', index: -1 });
  }

  function resetSection(section) {
    if (!baseline) return;
    if (section === 'settings') setSettings(JSON.parse(baseline.settings));
    if (section === 'content') setCategorySources(JSON.parse(baseline.content));
    if (section === 'promo') setPromo(JSON.parse(baseline.promo));
    if (section === 'footer') setFooterBlocks(JSON.parse(baseline.footer));
    if (section === 'style') setStyles(JSON.parse(baseline.style));
    if (section === 'binding') setBinding(JSON.parse(baseline.binding));
    setNotice(`${section} discard ho gaya`);
  }

  async function saveAll() {
    if (!settings) return;
    try {
      setSavingKey('all');
      setError('');
      await updateProductMegaMenu(params.id, { ...settings, show_footer_strip: 0, layout_type: 'categories-subcategories-products-promo' });
      await bindProductMegaMenu(params.id, binding);
      await saveProductMegaMenuSection(params.id, 'structure', { columns: buildFixedColumns(settings.show_promo_panel) });
      await saveProductMegaMenuSection(params.id, 'content', { category_sources: categorySources, product_sources: [] });
      await saveProductMegaMenuSection(params.id, 'promo', promo);
      await saveProductMegaMenuSection(params.id, 'footer', { blocks: [] });
      await saveProductMegaMenuSection(params.id, 'style', styles);
      setBaseline(buildBaseline(settings, categorySources, promo, footerBlocks, styles, binding));
      setNotice('Simple mega menu builder save ho gaya');
      await resolvePreview();
    } catch (err) {
      const details = err.response?.data?.errors?.map((item) => item.message).join(', ');
      setError(details || err.response?.data?.message || err.message || 'Builder save fail ho gaya.');
    } finally {
      setSavingKey('');
    }
  }

  async function handleDuplicate() {
    const name = window.prompt('Duplicate builder name', `${settings.name} Copy`);
    if (!name) return;
    const slug = window.prompt('Duplicate builder slug', `${settings.slug}-copy`);
    if (!slug) return;
    try {
      const result = await duplicateProductMegaMenu(params.id, { name, slug });
      const newId = result?.data?.id;
      if (newId) window.location.href = `/dashboard/commerce/mega-menus/${newId}/edit`;
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Duplicate fail ho gaya.');
    }
  }

  async function handlePublishAction() {
    if (publishIssues.length) {
      setError(`Publish se pehle ye complete karo: ${publishIssues.join(', ')}`);
      return;
    }
    try {
      setError('');
      if (settings.status === 'published') {
        await unpublishProductMegaMenu(params.id);
      } else {
        await publishProductMegaMenu(params.id);
      }
      await loadData();
      setNotice(settings.status === 'published' ? 'Mega menu unpublished' : 'Mega menu published');
    } catch (err) {
      const details = err.response?.data?.errors?.map((item) => item.message).join(', ');
      setError(details || err.response?.data?.message || err.message || 'Publish action fail ho gaya.');
    }
  }

  const previewCategories = previewPayload?.categories || [];
  const previewSubcategories = previewPayload?.subcategories || [];
  const previewProducts = previewPayload?.products || [];
  const previewPromo = previewPayload?.promo_block || promo;
  const previewStyle = previewPayload?.style_tokens || styles;
  const activePreviewCategoryId = String(previewCategoryId || previewPayload?.interaction?.default_active_category_id || previewCategories[0]?.id || '');
  const activePreviewSubcategoryId = String(previewSubcategoryId || previewPayload?.interaction?.default_active_subcategory_id || previewSubcategories[0]?.id || '');
  const previewModeMeta = {
    desktop: {
      label: 'Desktop Preview',
      hint: 'Full 4-column mega menu, same screenshot feel.',
      frameClass: '',
      bodyClass: 'grid p-7 xl:grid-cols-[1.08fr,0.92fr,1.55fr,1.08fr]'
    },
    tablet: {
      label: 'Tablet Preview',
      hint: 'Two-row balanced layout, readable touch-friendly preview.',
      frameClass: 'mx-auto max-w-5xl',
      bodyClass: 'grid gap-4 p-5 md:grid-cols-2'
    },
    mobile: {
      label: 'Mobile Preview',
      hint: 'Stacked cards, one below another, clear mobile feel.',
      frameClass: 'mx-auto max-w-sm',
      bodyClass: 'space-y-4 p-4'
    }
  };
  const currentPreviewModeMeta = previewModeMeta[previewMode] || previewModeMeta.desktop;

  useEffect(() => {
    if (!previewPayload) return;
    if (!previewCategoryId && previewPayload?.interaction?.default_active_category_id) {
      setPreviewCategoryId(String(previewPayload.interaction.default_active_category_id));
    }
    if (!previewSubcategoryId && previewPayload?.interaction?.default_active_subcategory_id) {
      setPreviewSubcategoryId(String(previewPayload.interaction.default_active_subcategory_id));
    }
  }, [previewPayload]);

  if (loading || !settings) {
    return (
      <div className="space-y-5">
        <div className="h-40 animate-pulse rounded-[28px] bg-[#171b25]" />
        <div className="grid gap-5 xl:grid-cols-[0.95fr,1.25fr]">
          <div className="h-[900px] animate-pulse rounded-[28px] bg-[#171b25]" />
          <div className="h-[900px] animate-pulse rounded-[28px] bg-[#171b25]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <MediaPickerModal
        open={mediaPicker.open}
        media={media}
        onClose={() => setMediaPicker({ open: false, target: '', index: -1 })}
        onPick={applyMediaSelection}
      />

      <section className={cardClass()}>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
              <Sparkles size={13} />
              Simple Product Mega Menu Builder
            </div>
            <h1 className="mt-4 text-3xl font-semibold text-white">{settings.name}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-400">
              Ye builder simple rakha gaya hai. Category choose karo, subcategories aur products auto aayenge, promo panel set karo aur preview me responsive dekh lo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/commerce/mega-menus" className={subtleButtonClass()}>
              <Link2 size={14} />
              Back
            </Link>
            <button type="button" onClick={loadData} className={subtleButtonClass()}>
              <RefreshCw size={14} />
              Reload
            </button>
            <button type="button" onClick={handleDuplicate} className={subtleButtonClass()}>
              <Copy size={14} />
              Duplicate
            </button>
            <button type="button" onClick={handlePublishAction} className={settings.status === 'published' ? solidButtonClass('success') : solidButtonClass()}>
              <CheckCircle2 size={14} />
              {settings.status === 'published' ? 'Unpublish' : 'Publish'}
            </button>
            <button type="button" onClick={saveAll} className={solidButtonClass()} disabled={savingKey === 'all'}>
              <Save size={14} />
              Save All
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Categories</div>
            <div className="mt-2 text-2xl font-semibold text-white">{activeCategoriesCount}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Resolved Products</div>
            <div className="mt-2 text-2xl font-semibold text-white">{previewProducts.length}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Responsive Preview</div>
            <div className="mt-2 text-2xl font-semibold text-white">{previewMode}</div>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
            <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Status</div>
            <div className="mt-2 text-2xl font-semibold text-white">{settings.status}</div>
          </div>
        </div>
      </section>

      {error ? <div className="rounded-[28px] border border-rose-500/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">{error}</div> : null}
      {notice ? <div className="rounded-[28px] border border-emerald-500/20 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-200">{notice}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[0.95fr,1.25fr]">
        <div className="space-y-6">
          <Section
            title="Basic Setup"
            description="Sirf essential controls. Layout fixed hi rahega image jaisa."
            actions={
              <>
                {sectionActionButton({ onClick: () => resetSection('settings'), children: <><RotateCcw size={14} />Discard</>, disabled: !dirtyMap.settings })}
              </>
            }
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <Field label="Builder name"><input className={inputClass()} value={settings.name} onChange={(event) => setSettings((current) => ({ ...current, name: event.target.value }))} /></Field>
              <Field label="Slug"><input className={inputClass()} value={settings.slug} onChange={(event) => setSettings((current) => ({ ...current, slug: event.target.value }))} /></Field>
              <Field label="Menu">
                <select className={inputClass()} value={binding.menu_id} onChange={(event) => setBinding((current) => ({ ...current, menu_id: event.target.value, menu_item_id: '' }))}>
                  <option value="">Select menu</option>
                  {menuOptions.map((menu) => (
                    <option key={menu.id} value={menu.id}>{menu.name} ({menu.location})</option>
                  ))}
                </select>
              </Field>
              <Field label="Menu item">
                <select className={inputClass()} value={binding.menu_item_id} onChange={(event) => setBinding((current) => ({ ...current, menu_item_id: event.target.value }))}>
                  <option value="">Select menu item</option>
                  {filteredMenuItems.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Theme">
                <select className={inputClass()} value={styles.theme_key || settings.theme_key} onChange={(event) => {
                  setSettings((current) => ({ ...current, theme_key: event.target.value }));
                  setStyles((current) => ({ ...current, theme_key: event.target.value }));
                }}>
                  {themeOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Trigger">
                <select className={inputClass()} value={settings.trigger_type} onChange={(event) => {
                  setSettings((current) => ({ ...current, trigger_type: event.target.value }));
                  setPreviewTrigger(event.target.value);
                }}>
                  <option value="hover">hover</option>
                  <option value="click">click</option>
                </select>
              </Field>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <ToggleTile label="Show promo panel" checked={Boolean(settings.show_promo_panel)} onChange={() => setSettings((current) => ({ ...current, show_promo_panel: current.show_promo_panel ? 0 : 1 }))} />
              <div className="rounded-2xl border border-white/[0.08] bg-[#10141d] px-4 py-3 text-sm text-gray-400">
                Footer strip removed for this simple builder
              </div>
            </div>
          </Section>

          <Section
            title="Category Cards"
            description="Yahin se left side ke cards banenge. Category ke andar ki subcategory aur products auto aayenge."
            actions={
              <>
                {sectionActionButton({ onClick: () => setCategorySources((current) => [...current, emptyCategorySource(current.length + 1)]), children: <><Plus size={14} />Add Category</> })}
                {sectionActionButton({ onClick: () => resetSection('content'), children: <><RotateCcw size={14} />Discard</>, disabled: !dirtyMap.content })}
              </>
            }
          >
            <div className="space-y-4">
              {categorySources.map((item, index) => (
                <div key={`category-${index}`} className="rounded-3xl border border-white/[0.06] bg-[#10141d] p-4">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <IconPreview value={item.icon_value} name={item.custom_label || 'Category'} />
                      <div>
                        <div className="text-sm font-semibold text-white">Category card #{index + 1}</div>
                        <div className="text-xs text-gray-500">Simple row. Sirf category, label, icon aur badge.</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => removeCategory(index)} className={solidButtonClass('danger')}>
                      <Trash2 size={14} />
                      Remove
                    </button>
                  </div>
                  <div className="grid gap-3 lg:grid-cols-2">
                    <Field label="Category">
                      <select className={inputClass()} value={item.category_id || ''} onChange={(event) => setCategoryItem(index, 'category_id', event.target.value)}>
                        <option value="">Select category</option>
                        {categories.filter((entry) => !entry.parent_id).map((category) => (
                          <option key={category.id} value={category.id}>{category.name}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Custom label"><input className={inputClass()} value={item.custom_label || ''} onChange={(event) => setCategoryItem(index, 'custom_label', event.target.value)} /></Field>
                    <Field label="Badge (optional)"><input className={inputClass()} value={item.badge_text || ''} onChange={(event) => setCategoryItem(index, 'badge_text', event.target.value)} /></Field>
                    <Field label="Icon image (PNG/SVG)">
                      <div className="flex gap-2">
                        <input className={inputClass()} value={item.icon_value || ''} onChange={(event) => setCategoryItem(index, 'icon_value', event.target.value)} placeholder="/uploads/icon.svg" />
                        <button type="button" className={subtleButtonClass()} onClick={() => openMediaPicker('category-icon', index)}>
                          <Upload size={14} />
                        </button>
                      </div>
                    </Field>
                  </div>
                  <div className="mt-3">
                    <ToggleTile label="Category active" checked={Boolean(item.is_active)} onChange={() => setCategoryItem(index, 'is_active', item.is_active ? 0 : 1)} />
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section
            title="Promo Panel"
            description="Right side image, text aur CTA. Simple hi rakha gaya hai."
            actions={
              <>
                {sectionActionButton({ onClick: () => resetSection('promo'), children: <><RotateCcw size={14} />Discard</>, disabled: !dirtyMap.promo })}
              </>
            }
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <Field label="Promo title"><input className={inputClass()} value={promo.title || ''} onChange={(event) => setPromo((current) => ({ ...current, title: event.target.value }))} /></Field>
              <Field label="Promo subtitle"><input className={inputClass()} value={promo.subtitle || ''} onChange={(event) => setPromo((current) => ({ ...current, subtitle: event.target.value }))} /></Field>
              <Field label="Promo description">
                <textarea className={`${inputClass()} min-h-28`} value={promo.description || ''} onChange={(event) => setPromo((current) => ({ ...current, description: event.target.value }))} />
              </Field>
              <Field label="Promo image">
                <div className="flex gap-2">
                  <input className={inputClass()} value={promo.image_url || ''} onChange={(event) => setPromo((current) => ({ ...current, image_url: event.target.value }))} />
                  <button type="button" className={subtleButtonClass()} onClick={() => openMediaPicker('promo')}>
                    <Upload size={14} />
                  </button>
                </div>
              </Field>
              <Field label="Brochure button"><input className={inputClass()} value={promo.brochure_label || ''} onChange={(event) => setPromo((current) => ({ ...current, brochure_label: event.target.value }))} /></Field>
              <Field label="Brochure link"><input className={inputClass()} value={promo.brochure_url || ''} onChange={(event) => setPromo((current) => ({ ...current, brochure_url: event.target.value }))} /></Field>
              <Field label="Primary button"><input className={inputClass()} value={promo.button_primary_label || ''} onChange={(event) => setPromo((current) => ({ ...current, button_primary_label: event.target.value }))} /></Field>
              <Field label="Primary button link"><input className={inputClass()} value={promo.button_primary_url || ''} onChange={(event) => setPromo((current) => ({ ...current, button_primary_url: event.target.value }))} /></Field>
            </div>
          </Section>

          <Section
            title="Look & Feel"
            description="Bas few style controls. Baaki layout image jaisa fixed rahega."
            actions={
              <>
                {sectionActionButton({ onClick: () => resetSection('style'), children: <><RotateCcw size={14} />Discard</>, disabled: !dirtyMap.style })}
              </>
            }
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <Field label="Accent color"><input className={inputClass()} value={styles.accent_color || ''} onChange={(event) => setStyles((current) => ({ ...current, accent_color: event.target.value }))} /></Field>
              <Field label="Panel background"><input className={inputClass()} value={styles.panel_background || ''} onChange={(event) => setStyles((current) => ({ ...current, panel_background: event.target.value }))} /></Field>
              <Field label="Hover background"><input className={inputClass()} value={styles.hover_background || ''} onChange={(event) => setStyles((current) => ({ ...current, hover_background: event.target.value }))} /></Field>
              <Field label="Border radius"><input type="number" className={inputClass()} value={styles.border_radius || 24} onChange={(event) => setStyles((current) => ({ ...current, border_radius: Number(event.target.value) }))} /></Field>
            </div>
          </Section>

          <Section title="Danger Zone" description="Builder delete karne se existing products/categories break nahi honge, sirf mega menu config remove hogi.">
            <button
              type="button"
              className={solidButtonClass('danger')}
              onClick={async () => {
                if (!window.confirm('Is mega menu ko delete karna hai?')) return;
                await deleteProductMegaMenu(params.id);
                window.location.href = '/dashboard/commerce/mega-menus';
              }}
            >
              <Trash2 size={14} />
              Delete Mega Menu
            </button>
          </Section>
        </div>

        <div className="space-y-6">
          <Section
            title="Responsive Preview"
            description="Desktop me screenshot jaisa full panel, tablet me balanced grid, aur mobile me stacked cards feel. Device buttons click karke har mode alag dekh sakte ho."
            actions={
              <>
                {[
                  ['desktop', Monitor],
                  ['tablet', Tablet],
                  ['mobile', Smartphone]
                ].map(([key, Icon]) => (
                  <button key={key} type="button" onClick={() => setPreviewMode(key)} className={subtleButtonClass(previewMode === key)}>
                    <Icon size={14} />
                    {previewModeMeta[key].label.replace(' Preview', '')}
                  </button>
                ))}
                <button type="button" onClick={() => setPreviewTrigger((current) => current === 'hover' ? 'click' : 'hover')} className={subtleButtonClass()}>
                  <MousePointerClick size={14} />
                  {previewTrigger}
                </button>
                <button type="button" onClick={resolvePreview} className={solidButtonClass()}>
                  <Eye size={14} />
                  Refresh
                </button>
              </>
            }
          >
            <div className="mb-4 grid gap-3 md:grid-cols-2">
              <Field label="Preview category">
                <select className={inputClass()} value={previewCategoryId} onChange={(event) => {
                  setPreviewCategoryId(event.target.value);
                  setPreviewSubcategoryId('');
                }}>
                  <option value="">Auto category</option>
                  {previewCategories.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="Preview subcategory">
                <select className={inputClass()} value={previewSubcategoryId} onChange={(event) => setPreviewSubcategoryId(event.target.value)}>
                  <option value="">Auto subcategory</option>
                  {previewSubcategories.map((item) => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="mb-4 grid gap-3 xl:grid-cols-3">
              <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-4">
                <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Device logic</div>
                <div className="mt-2 text-sm font-semibold text-white">{currentPreviewModeMeta.label}</div>
                <div className="mt-2 text-xs leading-5 text-gray-400">{currentPreviewModeMeta.hint}</div>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-4">
                <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Selected category</div>
                <div className="mt-2 text-sm font-semibold text-white">{previewCategories.find((item) => String(item.id) === activePreviewCategoryId)?.name || 'Auto category'}</div>
                <div className="mt-2 text-xs leading-5 text-gray-400">Is category ke niche subcategories aur products auto resolve ho rahe hain.</div>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-4">
                <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Selected subcategory</div>
                <div className="mt-2 text-sm font-semibold text-white">{previewSubcategories.find((item) => String(item.id) === activePreviewSubcategoryId)?.name || 'Auto subcategory'}</div>
                <div className="mt-2 text-xs leading-5 text-gray-400">Product list yahin se dynamic tarike se feed hoti hai.</div>
              </div>
            </div>

            <div className={`overflow-hidden rounded-[34px] border border-[#dfe9ff] bg-[#f7faff] shadow-[0_34px_90px_rgba(9,34,86,0.18)] ${currentPreviewModeMeta.frameClass}`}>
              <div className="border-b border-[#dde8ff] bg-white px-7 py-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e8f0ff] text-[#0f4bb8] shadow-[0_8px_18px_rgba(15,75,184,0.10)]">
                      <Sparkles size={18} />
                    </div>
                    <div>
                      <div className="text-[30px] font-black tracking-tight text-[#0f4bb8]">MEGA-TEX</div>
                      <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7f93b3]">{currentPreviewModeMeta.label}</div>
                    </div>
                  </div>
                  {previewMode !== 'mobile' ? (
                    <div className="hidden items-center gap-8 text-[17px] font-semibold text-[#0f2748] lg:flex">
                      <span>Home</span>
                      <span>About Us</span>
                      <span className="relative border-b-2 border-[#1d4ed8] pb-1 text-[#1d4ed8]">Products</span>
                      <span>Blog</span>
                      <span>Contact Us</span>
                    </div>
                  ) : null}
                  <button className="rounded-[18px] bg-[#1d4ed8] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(29,78,216,0.24)]">Get a Quote</button>
                </div>
              </div>

              <div className={currentPreviewModeMeta.bodyClass} style={{ columnGap: `${previewStyle.column_gap || 22}px`, rowGap: `${previewStyle.row_gap || 16}px` }}>
                <div className={`rounded-[28px] bg-white p-5 ${previewMode === 'desktop' ? 'border-r border-[#edf2ff]' : ''}`}>
                  <div className="mb-5 text-[13px] font-bold uppercase tracking-[0.14em] text-[#4470bb]">Product Categories</div>
                  <div className="space-y-2.5">
                    {previewCategories.slice(0, 7).map((item) => {
                      const active = activePreviewCategoryId === String(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => previewTrigger === 'hover' && setPreviewCategoryId(String(item.id))}
                          onClick={() => setPreviewCategoryId(String(item.id))}
                          className={`flex w-full items-center justify-between rounded-[18px] border px-4 py-3.5 text-left text-[15px] transition ${
                            active ? 'border-[#c7dafd] bg-[#eef5ff] text-[#0f4bb8] shadow-[0_10px_22px_rgba(29,78,216,0.08)]' : 'border-white text-[#1f2937] hover:border-[#e2ebff] hover:bg-[#f8fbff]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <IconPreview value={item.icon_value} name={item.name} />
                            <div>
                              <div className="font-medium">{item.name}</div>
                              {item.badge_text ? <div className="mt-1 text-[11px] font-semibold text-[#4470bb]">{item.badge_text}</div> : null}
                            </div>
                          </div>
                          <span className="text-[16px] text-[#7f93b3]">&gt;</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-5 rounded-[20px] bg-[#eef5ff] px-4 py-4 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]">
                    <div className="text-sm font-semibold text-[#0f4bb8]">Need help choosing the right product?</div>
                    <div className="mt-1 text-xs leading-5 text-[#4470bb]">Talk to our product expert and shortlist the right category for your requirement.</div>
                  </div>
                </div>

                <div className={`rounded-[28px] bg-white p-5 ${previewMode === 'desktop' ? 'border-r border-[#edf2ff]' : ''}`}>
                  <div className="mb-6 text-[13px] font-bold uppercase tracking-[0.14em] text-[#4470bb]">Sub Categories</div>
                  <div className="space-y-[18px]">
                    {previewSubcategories.length ? (
                      previewSubcategories.slice(0, 7).map((item) => {
                        const active = activePreviewSubcategoryId === String(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => previewTrigger === 'hover' && setPreviewSubcategoryId(String(item.id))}
                            onClick={() => setPreviewSubcategoryId(String(item.id))}
                            className={`block text-left text-[17px] leading-[1.55] transition ${active ? 'font-semibold text-[#0f4bb8]' : 'text-[#1f2937]'}`}
                          >
                            {item.name}
                          </button>
                        );
                      })
                    ) : (
                      <div className="rounded-2xl border border-dashed border-[#dbe7ff] bg-[#f8fbff] px-4 py-3 text-sm text-[#4470bb]">Selected category ke andar subcategories yahan auto aayengi.</div>
                    )}
                  </div>
                </div>

                <div className={`rounded-[28px] bg-white p-5 ${previewMode === 'desktop' ? 'border-r border-[#edf2ff]' : ''}`}>
                  <div className="mb-6 text-[13px] font-bold uppercase tracking-[0.14em] text-[#4470bb]">Products</div>
                  <div className="space-y-[18px]">
                    {previewProducts.length ? (
                      previewProducts.slice(0, 5).map((item) => (
                        <div key={item.id} className="flex items-center gap-3.5 border-b border-[#edf2ff] pb-[18px] last:border-b-0">
                          <div className="h-[68px] w-[96px] overflow-hidden rounded-[14px] bg-[#eef5ff] shadow-[0_10px_18px_rgba(15,39,72,0.08)]">
                            {item.image ? <img src={item.image} alt={item.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-[#4470bb]"><Package size={16} /></div>}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-2 text-[15px] font-semibold leading-[1.45] text-[#0f2748]">{item.title}</div>
                            <div className="mt-1.5 text-[12px] tracking-[0.02em] text-[#6b7280]">{item.subtitle || 'Auto product card line'}</div>
                          </div>
                          <span className="text-[16px] font-semibold text-[#1d4ed8]">&gt;</span>
                        </div>
                      ))
                    ) : (
                      <div className="rounded-2xl border border-dashed border-[#dbe7ff] bg-[#f8fbff] px-4 py-3 text-sm text-[#4470bb]">Category aur subcategory ke according products auto fill honge.</div>
                    )}
                  </div>
                  <div className="mt-6 text-[15px] font-semibold text-[#1d4ed8]">View all {previewSubcategories.find((item) => String(item.id) === activePreviewSubcategoryId)?.name || 'products'} &gt;</div>
                </div>

                {settings.show_promo_panel ? (
                  <div className="rounded-[28px] bg-white p-6">
                    <div className="space-y-6">
                      <div className="mx-auto h-44 w-44 overflow-hidden rounded-full bg-[#eef5ff] shadow-[0_16px_34px_rgba(29,78,216,0.10)]">
                        {previewPromo.image_url ? <img src={previewPromo.image_url} alt={previewPromo.title || 'Promo'} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-[#4470bb]"><ImageIcon size={18} /></div>}
                      </div>
                      <div className="space-y-2.5">
                        <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4470bb]">{previewPromo.subtitle || 'Featured Product'}</div>
                        <div className="text-[34px] font-semibold leading-[1.08] text-[#0f2748]">{previewPromo.title || 'Promo title'}</div>
                      </div>
                      <div className="text-[15px] leading-[1.85] text-[#4b5563]">{previewPromo.description || 'Promo description will appear here.'}</div>
                      <div className="space-y-3.5 pt-1">
                        <button className="w-full rounded-[16px] border border-[#1d4ed8] px-4 py-3.5 text-[15px] font-semibold text-[#1d4ed8]">{previewPromo.brochure_label || 'Download Brochure'}</button>
                        <button className="w-full rounded-[16px] bg-[#1d4ed8] px-4 py-3.5 text-[15px] font-semibold text-white shadow-[0_14px_28px_rgba(29,78,216,0.24)]">{previewPromo.button_primary_label || 'Request Bulk Quote'}</button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-4">
                <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Preview status</div>
                <div className="mt-2 text-sm text-white">{previewPayload ? 'Preview ready' : 'Preview loading'}</div>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-4">
                <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Responsive mode</div>
                <div className="mt-2 text-sm text-white">{currentPreviewModeMeta.label}</div>
              </div>
            </div>
          </Section>

          <Section title="Publish Check" description="Is simple builder ke liye bas basic cheezein complete honi chahiye.">
            {publishIssues.length ? (
              <div className="space-y-3">
                {publishIssues.map((issue) => (
                  <div key={issue} className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
                    <div className="flex items-center gap-2">
                      <AlertTriangle size={14} />
                      {issue}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
                Simple mega menu publish-ready hai.
              </div>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}
