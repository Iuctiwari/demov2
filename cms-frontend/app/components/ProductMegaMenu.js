'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { toAbsoluteMediaUrl } from '../../lib/runtime-url';

const FALLBACK_PROMO_IMAGE = '/uploads/banner1.png';

function getImage(url) {
  return toAbsoluteMediaUrl(url) || FALLBACK_PROMO_IMAGE;
}

function normalizeBullet(text) {
  return String(text || '')
    .replace(/\s*(ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢|Ã¢â‚¬Â¢|â€¢|•)\s*/g, ' • ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function isImageLike(value) {
  const raw = String(value || '').trim().toLowerCase();
  return raw.startsWith('/uploads/')
    || raw.startsWith('uploads/')
    || raw.startsWith('http')
    || raw.endsWith('.svg')
    || raw.endsWith('.png')
    || raw.endsWith('.jpg')
    || raw.endsWith('.jpeg')
    || raw.endsWith('.webp');
}

function IconBase({ children, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function iconSvg(name, size = 18) {
  switch (name) {
    case 'leaf':
      return <IconBase size={size}><path d="M6 20c7-1 11-5 12-14-9 1-13 5-14 12" /><path d="M8 16c2-1 4-3 6-6" /></IconBase>;
    case 'layers-3':
      return <IconBase size={size}><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></IconBase>;
    case 'truck':
      return <IconBase size={size}><path d="M10 17H6a2 2 0 0 1-2-2V7h10v10Z" /><path d="M14 10h3l3 3v4h-6" /><circle cx="7.5" cy="17.5" r="1.5" /><circle cx="17.5" cy="17.5" r="1.5" /></IconBase>;
    case 'grid-2x2':
      return <IconBase size={size}><rect x="4" y="4" width="6" height="6" rx="1.5" /><rect x="14" y="4" width="6" height="6" rx="1.5" /><rect x="4" y="14" width="6" height="6" rx="1.5" /><rect x="14" y="14" width="6" height="6" rx="1.5" /></IconBase>;
    case 'download':
      return <IconBase size={size}><path d="M12 4v10" /><path d="m8 10 4 4 4-4" /><path d="M4 19h16" /></IconBase>;
    case 'support':
      return <IconBase size={size}><path d="M4 13a8 8 0 1 1 16 0" /><path d="M5 14a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h1v-5H5Z" /><path d="M19 14a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-1v-5h1Z" /><path d="M9 20c.8.7 1.8 1 3 1s2.2-.3 3-1" /></IconBase>;
    case 'shield':
      return <IconBase size={size}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></IconBase>;
    case 'sun':
      return <IconBase size={size}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></IconBase>;
    case 'droplet':
      return <IconBase size={size}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" /></IconBase>;
    case 'chat':
      return <IconBase size={size}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></IconBase>;
    case 'heart':
      return <IconBase size={size}><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></IconBase>;
    case 'tarpaulin':
      return <IconBase size={size}><rect x="3" y="8" width="18" height="10" rx="2" /><path d="M3 8l4-4h10l4 4" /><path d="M7 8v10" /><path d="M17 8v10" /></IconBase>;
    case 'package':
    default:
      return <IconBase size={size}><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="M12 12 4 7.5" /><path d="M12 12l8-4.5" /><path d="M12 12v9" /></IconBase>;
  }
}

function ArrowRightSmall() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" /><path d="m13 5 7 7-7 7" />
    </svg>
  );
}

function ChevronRight({ size = 16, active = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        transition: 'transform 0.2s ease',
        transform: active ? 'rotate(90deg)' : 'rotate(0deg)'
      }}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function CategoryIcon({ item }) {
  if (isImageLike(item.icon_value || item.image)) {
    return <img src={getImage(item.icon_value || item.image)} alt={item.name} style={{ width: 20, height: 20, objectFit: 'contain' }} />;
  }
  return iconSvg(item.icon_value || item.icon_type || 'package', 20);
}

function SubcategoryIcon({ name }) {
  const lower = (name || '').toLowerCase();
  let icon = 'layers-3';
  if (lower.includes('pvc')) icon = 'tarpaulin';
  else if (lower.includes('canvas')) icon = 'layers-3';
  else if (lower.includes('laminate')) icon = 'layers-3';
  else if (lower.includes('flame') || lower.includes('retardant')) icon = 'sun';
  else if (lower.includes('hdpe')) icon = 'tarpaulin';
  else if (lower.includes('woven')) icon = 'grid-2x2';
  return iconSvg(icon, 16);
}

function buildFallbackProducts(products, activeCategoryId, activeSubcategoryId) {
  const filtered = products.filter((item) => {
    if (activeSubcategoryId) return Number(item.subcategory_id) === Number(activeSubcategoryId);
    return Number(item.category_id) === Number(activeCategoryId);
  });
  return filtered.slice(0, 8).map((product) => ({
    id: product.id,
    title: product.name,
    subtitle: normalizeBullet([product.price, product.short_desc].filter(Boolean).join(' • ')) || 'Product available',
    image: product.featured_image || product.images?.[0]?.image_url || null,
    url: `/products/${product.slug}`,
    badge_text: product.is_featured ? 'Best Seller' : null,
  }));
}

const C = {
  blue: '#1a4fc4',
  blueDark: '#153fa0',
  blueLight: '#eff6ff',
  blueBorder: 'rgba(26,79,196,0.22)',
  border: 'rgba(226,232,240,0.9)',
  text: '#0f172a',
  muted: '#64748b',
  badgeBg: '#22c55e',
};

/* Max height for scrollable columns — fits ~5-6 items before scroll kicks in */
const COL_MAX_H = 380;

const styles = {
  desktopPanel: {
    width: '1180px',
    maxWidth: 'calc(100vw - 56px)',
    background: 'rgba(255,255,255,0.99)',
    border: `1px solid ${C.border}`,
    borderRadius: '20px',
    boxShadow: '0 26px 60px rgba(15,23,42,0.13)',
    padding: '24px',
    display: 'grid',
    gridTemplateColumns: '270px 210px minmax(0,1fr) 270px',
    gap: '20px',
    position: 'relative',
  },
  notch: {
    position: 'absolute',
    top: '-9px',
    left: '63%',
    width: '16px',
    height: '16px',
    background: '#fff',
    borderLeft: `1px solid ${C.border}`,
    borderTop: `1px solid ${C.border}`,
    transform: 'rotate(45deg)',
  },
  colTitle: {
    fontSize: '11px',
    fontWeight: 800,
    letterSpacing: '1.4px',
    textTransform: 'uppercase',
    color: C.blue,
    marginBottom: '14px',
    flexShrink: 0,
  },
  /* Scrollable list area */
  scrollList: {
    overflowY: 'auto',
    maxHeight: COL_MAX_H,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    /* thin custom scrollbar */
    scrollbarWidth: 'thin',
    scrollbarColor: `${C.blueBorder} transparent`,
  },

  catRow: {
    width: '100%',
    textAlign: 'left',
    border: `1px solid ${C.border}`,
    background: '#fff',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    minHeight: '52px',
    padding: '10px 14px',
    color: C.text,
    cursor: 'pointer',
    transition: 'all 0.18s ease',
    flexShrink: 0,
  },
  catRowActive: {
    borderColor: C.blueBorder,
    background: C.blueLight,
    color: C.blue,
  },
  catIconWrap: {
    width: '32px',
    height: '32px',
    borderRadius: '10px',
    background: '#f1f5f9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  catIconWrapActive: {
    background: 'rgba(26,79,196,0.12)',
    color: C.blue,
  },

  subRow: {
    width: '100%',
    textAlign: 'left',
    border: `1px solid ${C.border}`,
    background: '#fff',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minHeight: '48px',
    padding: '10px 14px',
    color: C.text,
    cursor: 'pointer',
    transition: 'all 0.18s ease',
    fontSize: '14px',
    fontWeight: 600,
    flexShrink: 0,
  },
  subRowActive: {
    borderColor: C.blueBorder,
    background: C.blueLight,
    color: C.blue,
  },
  subIconWrap: {
    width: '28px',
    height: '28px',
    borderRadius: '8px',
    background: '#f1f5f9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: C.muted,
  },
  subIconWrapActive: {
    background: 'rgba(26,79,196,0.12)',
    color: C.blue,
  },
  viewAllTypesBtn: {
    width: '100%',
    textAlign: 'left',
    border: `1px solid ${C.blueBorder}`,
    background: '#fff',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    minHeight: '46px',
    padding: '10px 14px',
    color: C.blue,
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 700,
    textDecoration: 'none',
    marginTop: '8px',
    flexShrink: 0,
  },

  /* Product cards — NO line-clamp, full text visible */
  productCard: {
    display: 'flex',
    alignItems: 'flex-start',   /* top-align so long titles don't squash image */
    gap: '14px',
    padding: '10px 12px',
    borderRadius: '12px',
    border: `1px solid ${C.border}`,
    background: '#fff',
    color: C.text,
    textDecoration: 'none',
    transition: 'all 0.18s ease',
    position: 'relative',
    overflow: 'visible',        /* never clip text */
    flexShrink: 0,
  },
  productCardActive: {
    borderColor: C.blueBorder,
    background: C.blueLight,
  },
  productImg: {
    width: '70px',
    height: '54px',
    objectFit: 'cover',
    borderRadius: '10px',
    flexShrink: 0,
    background: '#f1f5f9',
    marginTop: '2px',
  },
  productTitle: {
    fontSize: '13.5px',
    fontWeight: 700,
    lineHeight: 1.4,
    marginBottom: '4px',
    color: C.text,
    /* NO overflow/clamp — let it wrap naturally */
    whiteSpace: 'normal',
    overflowWrap: 'break-word',
  },
  productSub: {
    fontSize: '12px',
    color: C.muted,
    lineHeight: 1.6,
    whiteSpace: 'normal',
    overflowWrap: 'break-word',
  },
  badge: {
    position: 'absolute',
    top: '8px',
    left: '8px',
    background: C.badgeBg,
    color: '#fff',
    fontSize: '9px',
    fontWeight: 800,
    letterSpacing: '0.06em',
    padding: '2px 7px',
    borderRadius: '4px',
    textTransform: 'uppercase',
  },

  supportCard: {
    marginTop: '14px',
    borderRadius: '14px',
    background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
    padding: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0,
  },
  supportIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '999px',
    background: 'rgba(255,255,255,0.92)',
    color: C.blue,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  promoImgWrap: {
    width: '100%',
    borderRadius: '14px',
    overflow: 'hidden',
    marginBottom: '16px',
    position: 'relative',
    flexShrink: 0,
  },
  promoImg: {
    width: '100%',
    height: '180px',
    objectFit: 'cover',
    display: 'block',
  },
  promoFavBtn: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    width: '34px',
    height: '34px',
    borderRadius: '999px',
    background: '#fff',
    border: `1px solid ${C.border}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: C.muted,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  featureIconsRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '16px',
    justifyContent: 'flex-start',
    flexShrink: 0,
  },
  featureIconChip: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '5px',
    flex: 1,
    fontSize: '10.5px',
    fontWeight: 600,
    color: C.muted,
    textAlign: 'center',
  },
  featureIconCircle: {
    width: '36px',
    height: '36px',
    borderRadius: '999px',
    background: C.blueLight,
    color: C.blue,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  promoTitle: {
    fontSize: '18px',
    lineHeight: 1.25,
    fontWeight: 800,
    color: C.text,
    margin: '0 0 8px',
    letterSpacing: '-0.02em',
  },
  promoCopy: {
    fontSize: '13px',
    color: C.muted,
    lineHeight: 1.7,
    margin: '0 0 16px',
  },
  secondaryBtn: {
    minHeight: '44px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textDecoration: 'none',
    fontSize: '13.5px',
    fontWeight: 700,
    padding: '0 16px',
    border: `1px solid ${C.blueBorder}`,
    color: C.blue,
    background: '#fff',
    width: '100%',
  },
  primaryBtn: {
    minHeight: '44px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    textDecoration: 'none',
    fontSize: '13.5px',
    fontWeight: 700,
    padding: '0 16px',
    background: `linear-gradient(135deg, ${C.blue} 0%, #1e40af 100%)`,
    color: '#fff',
    width: '100%',
    boxShadow: '0 4px 14px rgba(26,79,196,0.28)',
  },

  mobileSection: {
    border: `1px solid ${C.border}`,
    background: '#fff',
    borderRadius: '18px',
    padding: '16px',
  },
};

const PROMO_FEATURES = [
  { icon: 'shield', label: 'UV Stabilized' },
  { icon: 'sun', label: 'Tear Resistant' },
  { icon: 'droplet', label: 'Water Proof' },
];

export default function ProductMegaMenu({
  megaMenu,
  allProducts = [],
  allCategories = [],
  mobile = false,
  onNavigate = null,
  /* NEW: parent passes this to close the menu */
  onClose = null,
}) {
  const panelRef = useRef(null);

  /* ── Close on outside click ── */
  useEffect(() => {
    if (!onClose) return;
    function handleClick(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  const categories = useMemo(() => {
    const configured = megaMenu?.categories || [];
    const seen = new Set(configured.map((item) => Number(item.id)));
    const topLevel = (allCategories || [])
      .filter((item) => !item.parent_id)
      .map((item) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        image: item.image || null,
        url: `/products?category=${item.slug}`,
        icon_type: 'package',
        icon_value: item.image || null,
        badge_text: null,
      }))
      .filter((item) => !seen.has(Number(item.id)));
    return [...configured, ...topLevel];
  }, [allCategories, megaMenu]);

  const defaultCategoryId = megaMenu?.interaction?.default_active_category_id || categories[0]?.id || null;
  const defaultSubcategoryId = megaMenu?.interaction?.default_active_subcategory_id || megaMenu?.subcategories?.[0]?.id || null;

  const [activeCategoryId, setActiveCategoryId] = useState(defaultCategoryId);
  const [activeSubcategoryId, setActiveSubcategoryId] = useState(defaultSubcategoryId);

  useEffect(() => setActiveCategoryId(defaultCategoryId), [defaultCategoryId]);
  useEffect(() => setActiveSubcategoryId(defaultSubcategoryId), [defaultSubcategoryId]);

  const categoryMap = useMemo(() => new Map((allCategories || []).map((item) => [Number(item.id), item])), [allCategories]);

  const fallbackSubcategories = useMemo(() => {
    if (!activeCategoryId) return [];
    const activeCategory = categoryMap.get(Number(activeCategoryId));
    return (allCategories || [])
      .filter((item) => Number(item.parent_id) === Number(activeCategoryId))
      .map((item) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        url: activeCategory
          ? `/products?category=${activeCategory.slug}&subcategory=${item.slug}`
          : `/products?subcategory=${item.slug}`,
      }));
  }, [activeCategoryId, allCategories, categoryMap]);

  const subcategories = useMemo(() => {
    if (Number(activeCategoryId) === Number(defaultCategoryId) && megaMenu?.subcategories?.length) return megaMenu.subcategories;
    return fallbackSubcategories;
  }, [activeCategoryId, defaultCategoryId, fallbackSubcategories, megaMenu]);

  useEffect(() => {
    if (!subcategories.length) { setActiveSubcategoryId(null); return; }
    if (!subcategories.some((item) => Number(item.id) === Number(activeSubcategoryId))) {
      setActiveSubcategoryId(subcategories[0]?.id || null);
    }
  }, [subcategories, activeSubcategoryId]);

  const products = useMemo(() => {
    const fallback = buildFallbackProducts(allProducts || [], activeCategoryId, activeSubcategoryId);
    if (
      Number(activeCategoryId) === Number(defaultCategoryId) &&
      Number(activeSubcategoryId || 0) === Number(defaultSubcategoryId || 0) &&
      megaMenu?.products?.length
    ) {
      const merged = [...megaMenu.products];
      const seen = new Set(merged.map((item) => Number(item.id)));
      for (const item of fallback) {
        if (seen.has(Number(item.id))) continue;
        merged.push(item);
        seen.add(Number(item.id));
        if (merged.length >= 6) break;
      }
      return merged;
    }
    return fallback;
  }, [activeCategoryId, activeSubcategoryId, allProducts, defaultCategoryId, defaultSubcategoryId, megaMenu]);

  const promo = megaMenu?.promo_block || null;
  const activeCategory = categories.find((item) => Number(item.id) === Number(activeCategoryId)) || categories[0] || null;
  const activeSubcategory = subcategories.find((item) => Number(item.id) === Number(activeSubcategoryId)) || null;
  const viewAllHref = activeSubcategory?.url || activeCategory?.url || megaMenu?.view_all_link || '/products';
  const viewAllTypesHref = activeCategory?.url || '/products';
  const viewAllLabel = activeSubcategory ? `View all ${activeSubcategory.name}` : `View all ${activeCategory?.name || 'products'}`;

  if (!megaMenu || !categories.length) return null;

  /* ══════════ MOBILE ══════════ */
  if (mobile) {
    return (
      <div style={{ display: 'grid', gap: 18, padding: '14px 0 6px' }}>
        <div style={styles.mobileSection}>
          <div style={styles.colTitle}>Product Categories</div>
          <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 2 }}>
            {categories.map((item) => {
              const active = Number(activeCategoryId) === Number(item.id);
              return (
                <button key={item.id} type="button" onClick={() => { setActiveCategoryId(item.id); onClose?.(); }}
                  style={{ ...styles.catRow, minHeight: 40, padding: '8px 12px', whiteSpace: 'nowrap', ...(active ? styles.catRowActive : {}) }}>
                  <span style={{ ...styles.catIconWrap, ...(active ? styles.catIconWrapActive : {}) }}><CategoryIcon item={item} /></span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {!!subcategories.length && (
          <div style={styles.mobileSection}>
            <div style={styles.colTitle}>Product Types</div>
            <div style={{ display: 'grid', gap: 8 }}>
              {subcategories.map((item) => {
                const active = Number(activeSubcategoryId) === Number(item.id);
                return (
                  <button key={item.id} type="button" onClick={() => { setActiveSubcategoryId(item.id); onClose?.(); }}
                    style={{ ...styles.subRow, ...(active ? styles.subRowActive : {}), justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ ...styles.subIconWrap, ...(active ? styles.subIconWrapActive : {}) }}><SubcategoryIcon name={item.name} /></span>
                      {item.name}
                    </span>
                    <ChevronRight />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div style={styles.mobileSection}>
          <div style={styles.colTitle}>Products</div>
          <div style={{ display: 'grid', gap: 10 }}>
            {products.map((product, i) => (
              <Link key={product.id} href={product.url} onClick={onNavigate}
                style={{ ...styles.productCard, ...(i === 0 ? styles.productCardActive : {}) }}>
                {product.badge_text && <span style={styles.badge}>{product.badge_text}</span>}
                <img src={getImage(product.image)} alt={product.title} style={{ ...styles.productImg, width: 56, height: 56 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={styles.productTitle}>{product.title}</div>
                  <div style={styles.productSub}>{normalizeBullet(product.subtitle)}</div>
                </div>
                <ChevronRight />
              </Link>
            ))}
          </div>
          <Link href={viewAllHref} onClick={onNavigate}
            style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6, color: C.blue, fontSize: 13, fontWeight: 700, textDecoration: 'none' }}>
            {viewAllLabel} <ArrowRightSmall />
          </Link>
        </div>

        {promo && (
          <div style={{ ...styles.mobileSection, textAlign: 'center' }}>
            <img src={getImage(promo.image_url)} alt={promo.title || 'Promo'} style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 12, marginBottom: 14 }} />
            <div style={{ fontSize: 20, fontWeight: 800, color: C.text, marginBottom: 8 }}>{promo.title}</div>
            <p style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.6, marginBottom: 14 }}>{promo.description}</p>
            <div style={{ display: 'grid', gap: 10 }}>
              {promo.brochure_label && promo.brochure_url && <Link href={promo.brochure_url} onClick={onNavigate} style={styles.secondaryBtn}>{iconSvg('download', 16)}{promo.brochure_label}</Link>}
              {promo.button_primary_label && promo.button_primary_url && <Link href={promo.button_primary_url} onClick={onNavigate} style={styles.primaryBtn}>{iconSvg('chat', 16)}{promo.button_primary_label}</Link>}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ══════════ DESKTOP ══════════ */
  return (
    <div
      ref={panelRef}
      style={styles.desktopPanel}
      /* Close when mouse fully leaves the panel */
      onMouseLeave={() => onClose?.()}
    >
      <div style={styles.notch} />

      {/* ── Col 1: Categories ── */}
      <div style={{ borderRight: `1px solid ${C.border}`, paddingRight: 20, display: 'flex', flexDirection: 'column' }}>
        <div style={styles.colTitle}>Product Categories</div>

        {/* Scrollable list */}
        <div style={styles.scrollList}>
          {categories.map((item) => {
            const active = Number(activeCategoryId) === Number(item.id);
            return (
              <button key={item.id} type="button"
                onMouseEnter={() => setActiveCategoryId(item.id)}
                onClick={() => { setActiveCategoryId(item.id); onClose?.(); }}
                style={{ ...styles.catRow, ...(active ? styles.catRowActive : {}) }}>
                <span style={{ ...styles.catIconWrap, ...(active ? styles.catIconWrapActive : {}) }}>
                  <CategoryIcon item={item} />
                </span>
                <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{item.name}</span>
                <ChevronRight size={15} active={active} />
              </button>
            );
          })}
        </div>

        {/* Support card — always visible below scroll */}
        <div style={styles.supportCard}>
          <div style={styles.supportIcon}>{iconSvg('support', 18)}</div>
          <div>
            <div style={{ fontSize: 12.5, lineHeight: 1.45, color: '#334155', fontWeight: 600, marginBottom: 2 }}>
              Need help choosing the right product?
            </div>
            <Link href="/contact" style={{ fontSize: 13, fontWeight: 700, color: C.blue, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5 }}>
              Talk to our product expert <ArrowRightSmall />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Col 2: Subcategories ── */}
      <div style={{ borderRight: `1px solid ${C.border}`, paddingRight: 20, display: 'flex', flexDirection: 'column' }}>
        <div style={styles.colTitle}>Product Types</div>

        <div style={styles.scrollList}>
          {subcategories.map((item) => {
            const active = Number(activeSubcategoryId) === Number(item.id);
            return (
              <button key={item.id} type="button"
                onMouseEnter={() => setActiveSubcategoryId(item.id)}
                onClick={() => { setActiveSubcategoryId(item.id); onClose?.(); }}
                style={{ ...styles.subRow, ...(active ? styles.subRowActive : {}) }}>
                <span style={{ ...styles.subIconWrap, ...(active ? styles.subIconWrapActive : {}) }}>
                  <SubcategoryIcon name={item.name} />
                </span>
                <span style={{ flex: 1 }}>{item.name}</span>
                <ChevronRight size={14} active={active} />
              </button>
            );
          })}
        </div>

        <Link href={viewAllTypesHref} style={styles.viewAllTypesBtn}>
          <span style={{ ...styles.subIconWrap, background: C.blueLight, color: C.blue }}>
            {iconSvg('grid-2x2', 14)}
          </span>
          View all types
        </Link>
      </div>

      {/* ── Col 3: Products ── */}
      <div style={{ borderRight: `1px solid ${C.border}`, paddingRight: 20, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <div style={styles.colTitle}>Products</div>

        <div style={{ ...styles.scrollList, flex: 1 }}>
          {products.map((product, i) => (
            <Link key={product.id} href={product.url} onClick={onNavigate}
              style={{ ...styles.productCard, ...(i === 0 ? styles.productCardActive : {}) }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <img src={getImage(product.image)} alt={product.title} style={styles.productImg} />
                {product.badge_text && <span style={styles.badge}>{product.badge_text}</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Full title — no truncation */}
                <div style={styles.productTitle}>{product.title}</div>
                <div style={styles.productSub}>{normalizeBullet(product.subtitle)}</div>
              </div>
              <span style={{ color: C.muted, flexShrink: 0, alignSelf: 'center' }}><ChevronRight size={15} /></span>
            </Link>
          ))}
        </div>

        <Link href={viewAllHref} onClick={onNavigate}
          style={{ marginTop: 14, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 700, color: C.blue, textDecoration: 'none' }}>
          {viewAllLabel} <ArrowRightSmall />
        </Link>
      </div>

      {/* ── Col 4: Promo ── */}
      <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', overflowY: 'auto', maxHeight: COL_MAX_H + 60, scrollbarWidth: 'thin', scrollbarColor: `${C.blueBorder} transparent` }}>
        <div style={styles.promoImgWrap}>
          <img
            src={promo?.image_url ? getImage(promo.image_url) : FALLBACK_PROMO_IMAGE}
            alt={promo?.title || activeCategory?.name || 'Featured'}
            style={styles.promoImg}
          />
          <button type="button" style={styles.promoFavBtn} aria-label="Save">
            {iconSvg('heart', 15)}
          </button>
        </div>

        <div style={styles.featureIconsRow}>
          {PROMO_FEATURES.map((f) => (
            <div key={f.label} style={styles.featureIconChip}>
              <span style={styles.featureIconCircle}>{iconSvg(f.icon, 16)}</span>
              <span>{f.label}</span>
            </div>
          ))}
        </div>

        <h3 style={styles.promoTitle}>{promo?.title || activeCategory?.name || 'Featured Products'}</h3>
        <p style={styles.promoCopy}>
          {promo?.description || 'Explore premium industrial products with brochure downloads and quick quote actions.'}
        </p>

        <div style={{ display: 'grid', gap: 10, marginTop: 'auto' }}>
          {promo?.brochure_label && promo?.brochure_url && (
            <Link href={promo.brochure_url} onClick={onNavigate} style={styles.secondaryBtn}>
              {iconSvg('download', 15)}
              <span>{promo.brochure_label}</span>
            </Link>
          )}
          {promo?.button_primary_label && promo?.button_primary_url && (
            <Link href={promo.button_primary_url} onClick={onNavigate} style={styles.primaryBtn}>
              {iconSvg('chat', 15)}
              <span>{promo.button_primary_label}</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}