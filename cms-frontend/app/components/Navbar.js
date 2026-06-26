import NavbarClient from './NavbarClient';

const DEFAULT_PUBLIC_API_URL = 'http://localhost:5000/api';

const FALLBACK_MENU_ITEMS = [
  { id: 1, label: 'Home', url: '/' },
  { id: 2, label: 'About', url: '/about' },
  { id: 3, label: 'Products', url: '/products' },
  { id: 4, label: 'Contact', url: '/contact' },
];
const FALLBACK_FETCH_TIMEOUT_MS = 2500;

function getApiBase() {
  const configured =
    process.env.API_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_PUBLIC_API_URL;

  const cleaned = String(configured || '').trim().replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

function getFetchTimeoutMs() {
  const configured = Number.parseInt(process.env.NAVBAR_FETCH_TIMEOUT_MS || '', 10);
  if (Number.isFinite(configured) && configured > 0) return configured;
  return FALLBACK_FETCH_TIMEOUT_MS;
}

async function fetchJson(path) {
  try {
    const signal =
      typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
        ? AbortSignal.timeout(getFetchTimeoutMs())
        : undefined;

    const res = await fetch(`${getApiBase()}${path}`, {
      cache: 'no-store',
      next: { revalidate: 0 },
      signal,
    });

    if (!res.ok) return null;
    return await res.json();
  } catch (_) {
    return null;
  }
}

export default async function Navbar(props) {
  const [siteData, headerData, menuData, megaMenuData, productsData, categoriesData] = await Promise.all([
    fetchJson('/settings/site'),
    fetchJson('/settings/header'),
    fetchJson('/menus/header'),
    fetchJson('/product-mega-menus/bootstrap/header'),
    fetchJson('/products'),
    fetchJson('/categories'),
  ]);

  return (
    <NavbarClient
      {...props}
      initialSettings={siteData?.success ? siteData.data || {} : {}}
      initialHeader={headerData?.success ? headerData.data || {} : {}}
      initialMenuItems={menuData?.success ? menuData.data?.items || FALLBACK_MENU_ITEMS : FALLBACK_MENU_ITEMS}
      initialMegaMenu={megaMenuData?.success ? megaMenuData.data?.mega_menu || null : null}
      initialProductCatalog={productsData?.success ? productsData.data || [] : []}
      initialCategoryCatalog={categoriesData?.success ? categoriesData.data || [] : []}
    />
  );
}
