'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { getApiBaseUrl, getApiOrigin, toAbsoluteMediaUrl } from '../../lib/runtime-url';
import ProductMegaMenu from './ProductMegaMenu';

const PhoneIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.12 1.18 2 2 0 012.1 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.16 6.16l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
  </svg>
);

const MailIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);

const ChevronDown = ({ open }) => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
  >
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const MenuIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="6" x2="21" y2="6"/>
    <line x1="3" y1="12" x2="21" y2="12"/>
    <line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);

const CloseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const SOCIAL_ICONS = {
  facebook: <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>,
  instagram: <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" strokeWidth="0"/></svg>,
  linkedin: <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>,
  twitter: <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>,
  youtube: <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 00-1.95 1.96A29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58z"/><polygon fill="white" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>,
};

const FALLBACK_MENU_ITEMS = [
  { id: 1, label: 'Home', url: '/' },
  { id: 2, label: 'About', url: '/about' },
  { id: 3, label: 'Products', url: '/products' },
  { id: 4, label: 'Contact', url: '/contact' },
];

export default function NavbarClient({
  invertOnScroll = true,
  initialSettings = {},
  initialHeader = {},
  initialMenuItems = FALLBACK_MENU_ITEMS,
  initialMegaMenu = null,
  initialProductCatalog = [],
  initialCategoryCatalog = [],
}) {
  const [settings, setSettings] = useState(initialSettings || {});
  const [header, setHeader] = useState(initialHeader || {});
  const [menuItems, setMenuItems] = useState(initialMenuItems?.length ? initialMenuItems : FALLBACK_MENU_ITEMS);
  const [megaMenu, setMegaMenu] = useState(initialMegaMenu || null);
  const [productCatalog, setProductCatalog] = useState(initialProductCatalog || []);
  const [categoryCatalog, setCategoryCatalog] = useState(initialCategoryCatalog || []);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileSubs, setMobileSubs] = useState({});
  const [logoIdx, setLogoIdx] = useState(0);

  const API_BASE = getApiBaseUrl();

  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest('[data-dd]')) setOpenDropdown(null);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const loadNavbarData = useCallback(async () => {
    if (!API_BASE) {
      setMenuItems(FALLBACK_MENU_ITEMS);
      return;
    }

    const fetchJson = async (path) => {
      try {
        const res = await fetch(`${API_BASE}${path}`, { cache: 'no-store' });
        if (!res.ok) return null;
        return await res.json();
      } catch (_) {
        return null;
      }
    };

    const [siteData, headerData, menuData] = await Promise.all([
      fetchJson('/settings/site'),
      fetchJson('/settings/header'),
      fetchJson('/menus/header'),
    ]);

    const [megaMenuData, productsData, categoriesData] = await Promise.all([
      fetchJson('/product-mega-menus/bootstrap/header'),
      fetchJson('/products'),
      fetchJson('/categories'),
    ]);

    if (siteData?.success) setSettings(siteData.data || {});
    if (headerData?.success) setHeader(headerData.data || {});
    setMenuItems(menuData?.success ? (menuData.data?.items || []) : FALLBACK_MENU_ITEMS);
    setMegaMenu(megaMenuData?.success ? megaMenuData.data?.mega_menu || null : null);
    setProductCatalog(productsData?.success ? productsData.data || [] : []);
    setCategoryCatalog(categoriesData?.success ? categoriesData.data || [] : []);
  }, [API_BASE]);

  useEffect(() => {
    const loadTimer = window.setTimeout(() => {
      loadNavbarData();
    }, 0);
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(loadTimer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [loadNavbarData]);

  const logoRaw = String(header.logo_url || settings.logo_url || '').trim();
  const normalizedLogo = logoRaw.startsWith('uploads/') ? `/${logoRaw}` : logoRaw;
  const localhostReplaced = normalizedLogo.replace(
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i,
    `${typeof window !== 'undefined' ? window.location.protocol : 'http:'}//${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:5000`
  );
  const logoCandidates = [...new Set([
    normalizedLogo ? toAbsoluteMediaUrl(normalizedLogo) : '',
    normalizedLogo,
    localhostReplaced,
    normalizedLogo.startsWith('/') ? `${getApiOrigin()}${normalizedLogo}` : '',
    toAbsoluteMediaUrl('/uploads/mlogo.jpg'),
  ].filter(Boolean))];
  const safeLogoIdx = logoIdx;
  const logo = safeLogoIdx < logoCandidates.length ? (logoCandidates[safeLogoIdx] || '') : '';

  useEffect(() => {
    const resetTimer = window.setTimeout(() => setLogoIdx(0), 0);
    return () => window.clearTimeout(resetTimer);
  }, [logoRaw]);

  const phone = header.phone_number || settings.site_phone;
  const email = settings.site_email;
  const showPhone = header.show_phone !== 0;
  const stickyNav = header.is_sticky !== 0;
  const isInverted = invertOnScroll && scrolled;
  const navBg = 'rgba(255, 255, 255, 0.98)';
  const navTextColor = '#0f172a';
  const navBorderColor = 'rgba(226, 232, 240, 0.9)';
  const navScrolledBorder = 'rgba(226, 232, 240, 1)';

  const socials = ['facebook', 'instagram', 'linkedin', 'twitter', 'youtube']
    .map((k) => ({ key: k, url: settings[`${k}_url`] }))
    .filter((s) => s.url);

  const normalizeUrl = (url) => {
    const cleaned = String(url || '').trim();
    if (cleaned === '/home' || cleaned === 'home') return '/';
    if (cleaned === '/contact-us' || cleaned === 'contact-us') return '/contact';
    if (cleaned === '/about-us' || cleaned === 'about-us') return '/about';
    return cleaned || '/';
  };

  const isMegaMenuTarget = (item) => {
    if (!megaMenu) return false;
    const label = String(item?.label || '').trim().toLowerCase();
    const normalizedUrl = normalizeUrl(item?.url || '');
    return label === 'products' || normalizedUrl === '/products';
  };

  const getMenuItemStyles = (item) => {
    const textColor = item.text_color || '#0f172a';
    return {
      fontFamily: "'Poppins', sans-serif",
      color: textColor,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      fontWeight: 600,
      fontSize: '15px',
      textDecoration: 'none',
      display: 'block',
      padding: '10px 16px',
      borderRadius: '10px',
      border: '1px solid transparent',
      position: 'relative',
      overflow: 'hidden',
    };
  };

  const getMenuHoverHandlers = (item) => {
    const hoverColor = item.hover_color || '#2249B8';
    const textColor = item.text_color || '#0f172a';
    const animation = item.animation || 'underline';

    if (animation === 'none') {
      return {
        onMouseEnter: (e) => { e.currentTarget.style.color = hoverColor; },
        onMouseLeave: (e) => { e.currentTarget.style.color = textColor; },
      };
    }

    if (animation === 'underline') {
      return {
        onMouseEnter: (e) => {
          e.currentTarget.style.color = hoverColor;
          const after = e.currentTarget.querySelector('.nav-underline');
          if (after) after.style.width = '80%';
        },
        onMouseLeave: (e) => {
          e.currentTarget.style.color = textColor;
          const after = e.currentTarget.querySelector('.nav-underline');
          if (after) after.style.width = '0%';
        },
      };
    }

    return {
      onMouseEnter: (e) => {
        e.currentTarget.style.color = '#2249B8';
        e.currentTarget.style.background = 'rgba(34, 73, 184, 0.06)';
        e.currentTarget.style.borderColor = 'rgba(34, 73, 184, 0.12)';
        e.currentTarget.style.transform = 'translateY(-1px)';
      },
      onMouseLeave: (e) => {
        e.currentTarget.style.color = textColor;
        e.currentTarget.style.background = 'transparent';
        e.currentTarget.style.borderColor = 'transparent';
        e.currentTarget.style.transform = 'translateY(0)';
      },
    };
  };

  return (
    <>
      <div
        className="nav-topbar"
        style={{
          background: 'rgba(255, 255, 255, 0.98)',
          borderBottom: '1px solid rgba(226, 232, 240, 0.9)',
          fontSize: '13px',
          fontFamily: "'Poppins', sans-serif",
          height: '44px',
          display: 'flex',
          alignItems: 'center',
          position: 'relative',
          zIndex: 20,
        }}
      >
        <div className="nav-topbar-inner" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div className="nav-topbar-contact" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {showPhone && phone && (
              <a
                href={`tel:${phone}`}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', textDecoration: 'none', fontWeight: 500, fontSize: '13px', transition: 'all 0.25s ease' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#2249B8'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#475569'; }}
              >
                <PhoneIcon />
                <span>{phone}</span>
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', textDecoration: 'none', fontWeight: 500, fontSize: '13px', transition: 'all 0.25s ease' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#2249B8'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#475569'; }}
              >
                <MailIcon />
                <span>{email}</span>
              </a>
            )}
          </div>
          <div className="nav-topbar-socials" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {socials.map((s) => (
              <a
                key={s.key}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', textDecoration: 'none', transition: 'all 0.25s ease', border: '1px solid rgba(226,232,240,0.95)' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#2249B8';
                  e.currentTarget.style.color = '#fff';
                  e.currentTarget.style.borderColor = '#2249B8';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#ffffff';
                  e.currentTarget.style.color = '#475569';
                  e.currentTarget.style.borderColor = 'rgba(226,232,240,0.95)';
                }}
              >
                {SOCIAL_ICONS[s.key]}
              </a>
            ))}
          </div>
        </div>
      </div>

      <nav
        className={`main-nav ${isInverted ? 'nav-inverted' : ''}`}
        style={{
          background: navBg,
          width: '100%',
          zIndex: 1001,
          position: stickyNav ? 'sticky' : 'relative',
          top: stickyNav ? 0 : 'auto',
          transformOrigin: 'top center',
          boxShadow: scrolled ? '0 12px 34px rgba(15, 23, 42, 0.08)' : 'none',
          backdropFilter: 'blur(10px)',
          transition: 'all 0.35s ease',
          borderBottom: scrolled ? `1px solid ${navScrolledBorder}` : `1px solid ${navBorderColor}`,
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        <div className="nav-main-inner" style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 32px', display: 'flex', alignItems: 'center', height: scrolled ? '72px' : '74px', gap: '40px', transition: 'height 0.3s ease' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0, marginRight: '8px', transition: 'transform 0.3s ease' }}>
            {logo ? (
              <img
                src={logo}
                alt={settings.site_title || 'Logo'}
                onError={() => {
                  if (safeLogoIdx < logoCandidates.length - 1) setLogoIdx((i) => i + 1);
                  else setLogoIdx(logoCandidates.length);
                }}
                style={{ height: scrolled ? '46px' : '48px', width: 'auto', objectFit: 'contain', transition: 'height 0.3s ease' }}
              />
            ) : (
              <span style={{ fontSize: '22px', fontWeight: 700, color: navTextColor, letterSpacing: '0.5px', textTransform: 'uppercase', fontFamily: "'Poppins', sans-serif" }}>
                {settings.site_title || 'Polyester Co.'}
              </span>
            )}
          </Link>

          <ul className="nav-desktop-only" style={{ display: 'flex', alignItems: 'center', gap: '4px', listStyle: 'none', margin: 0, padding: 0, flex: 1, justifyContent: 'center' }}>
            {menuItems.map((item) => (
              <li
                key={item.id}
                style={{ position: isMegaMenuTarget(item) ? 'static' : 'relative' }}
                className={isMegaMenuTarget(item) ? 'mega-target-item' : ''}
                data-dd="true"
                onMouseEnter={() => {
                  if (isMegaMenuTarget(item)) setOpenDropdown(item.id);
                }}
                onMouseLeave={() => {
                  if (isMegaMenuTarget(item) && megaMenu?.trigger_type !== 'click') setOpenDropdown(null);
                }}
              >
                {isMegaMenuTarget(item) ? (
                  <>
                    <button
                      onClick={() => setOpenDropdown(openDropdown === item.id ? null : item.id)}
                      className="mega-trigger-btn"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '10px 16px',
                        borderRadius: '10px',
                        color: openDropdown === item.id ? '#2249B8' : '#0f172a',
                        background: openDropdown === item.id ? 'rgba(34, 73, 184, 0.06)' : 'transparent',
                        border: `1px solid ${openDropdown === item.id ? 'rgba(34, 73, 184, 0.12)' : 'transparent'}`,
                        cursor: 'pointer',
                        fontSize: '15px',
                        fontWeight: 600,
                        transition: 'all 0.25s ease',
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      {item.label} <ChevronDown open={openDropdown === item.id} />
                    </button>
                    {megaMenu && (
                      <div className={`mega-menu-popover ${openDropdown === item.id ? 'open' : ''}`}>
                        <ProductMegaMenu
                          megaMenu={megaMenu}
                          allProducts={productCatalog}
                          allCategories={categoryCatalog}
                          onNavigate={() => setOpenDropdown(null)}
                        />
                      </div>
                    )}
                  </>
                ) : item.children?.length > 0 ? (
                  <>
                    <button
                      onClick={() => setOpenDropdown(openDropdown === item.id ? null : item.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '10px 16px',
                        borderRadius: '10px',
                        color: openDropdown === item.id ? '#2249B8' : '#0f172a',
                        background: openDropdown === item.id ? 'rgba(34, 73, 184, 0.06)' : 'transparent',
                        border: `1px solid ${openDropdown === item.id ? 'rgba(34, 73, 184, 0.12)' : 'transparent'}`,
                        cursor: 'pointer',
                        fontSize: '15px',
                        fontWeight: 600,
                        transition: 'all 0.25s ease',
                        fontFamily: "'Poppins', sans-serif",
                      }}
                    >
                      {item.label} <ChevronDown open={openDropdown === item.id} />
                    </button>
                    {openDropdown === item.id && (
                      <div style={{ position: 'absolute', top: 'calc(100% + 12px)', left: '50%', transform: 'translateX(-50%)', minWidth: '220px', zIndex: 200, animation: 'dropIn 0.25s ease' }}>
                        <div style={{ background: '#ffffff', border: '1px solid rgba(226,232,240,0.95)', borderRadius: '16px', padding: '12px', boxShadow: '0 18px 40px rgba(15,23,42,0.10)', backdropFilter: 'blur(12px)' }}>
                          {item.children.map((child) => (
                            <Link
                              key={child.id}
                              href={normalizeUrl(child.url)}
                              target={child.target || '_self'}
                              onClick={() => setOpenDropdown(null)}
                              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', borderRadius: '10px', color: '#475569', textDecoration: 'none', fontSize: '14px', fontWeight: 500, transition: 'all 0.2s', borderLeft: '3px solid transparent' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.color = '#2249B8';
                                e.currentTarget.style.background = 'rgba(34,73,184,0.06)';
                                e.currentTarget.style.borderLeft = '3px solid #2249B8';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.color = '#475569';
                                e.currentTarget.style.background = 'transparent';
                                e.currentTarget.style.borderLeft = '3px solid transparent';
                              }}
                            >
                              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#2249B8', flexShrink: 0 }}/>
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <Link href={normalizeUrl(item.url)} target={item.target || '_self'} style={getMenuItemStyles(item)} {...getMenuHoverHandlers(item)}>
                    {item.label}
                    {(!item.animation || item.animation === 'underline') && (
                      <span
                        className="nav-underline"
                        style={{
                          position: 'absolute',
                          bottom: '8px',
                          left: '50%',
                          width: '0%',
                          height: '2px',
                          background: item.hover_color || '#3b82f6',
                          transition: 'all 0.3s ease',
                          transform: 'translateX(-50%)',
                        }}
                      />
                    )}
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
            {header.cta_text && (
              <Link
                href={header.cta_url || '/contact'}
                className="nav-cta-hide"
                style={{ padding: '13px 28px', borderRadius: '10px', background: '#2249B8', color: '#fff', fontSize: '14px', fontWeight: 600, textDecoration: 'none', whiteSpace: 'nowrap', transition: 'all 0.25s ease', fontFamily: "'Poppins', sans-serif" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#1c3d99'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#2249B8'; }}
              >
                {header.cta_text}
              </Link>
            )}
            <button
              onClick={() => setMobileOpen((value) => !value)}
              className="nav-mobile-toggle"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              style={{ display: 'none', background: 'none', border: 'none', color: '#0f172a', cursor: 'pointer', padding: '6px', borderRadius: '8px' }}
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        <div className="nav-mobile-panel" style={{ display: mobileOpen ? 'block' : 'none', background: '#ffffff', borderTop: '1px solid rgba(226,232,240,0.95)', padding: mobileOpen ? '12px 24px 24px' : '0 24px', backdropFilter: 'blur(12px)' }}>
          {menuItems.map((item) => (
            <div key={item.id} style={{ borderBottom: '1px solid rgba(226,232,240,0.9)' }}>
              {isMegaMenuTarget(item) ? (
                <>
                  <button
                    onClick={() => setMobileSubs((s) => ({ ...s, [item.id]: !s[item.id] }))}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '16px 0', color: '#0f172a', background: 'none', border: 'none', cursor: 'pointer', fontSize: '15px', fontWeight: 600, borderBottom: mobileSubs[item.id] ? '1px solid rgba(226,232,240,0.9)' : 'none' }}
                  >
                    <span>{item.label}</span>
                    <ChevronDown open={mobileSubs[item.id]} />
                  </button>
                  {mobileSubs[item.id] && (
                    <ProductMegaMenu
                      megaMenu={megaMenu}
                      allProducts={productCatalog}
                      allCategories={categoryCatalog}
                      mobile
                      onNavigate={() => setMobileOpen(false)}
                    />
                  )}
                </>
              ) : item.children?.length > 0 ? (
                <>
                  <button
                    onClick={() => setMobileSubs((s) => ({ ...s, [item.id]: !s[item.id] }))}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', padding: '16px 0', color: '#0f172a', background: 'none', border: 'none', cursor: 'pointer', fontSize: '15px', fontWeight: 600, borderBottom: mobileSubs[item.id] ? '1px solid rgba(226,232,240,0.9)' : 'none' }}
                  >
                    <span>{item.label}</span>
                    <ChevronDown open={mobileSubs[item.id]} />
                  </button>
                  {mobileSubs[item.id] && (
                    <div style={{ paddingLeft: '16px', paddingBottom: '12px' }}>
                      {item.children.map((child) => (
                        <Link
                          key={child.id}
                          href={normalizeUrl(child.url)}
                          onClick={() => setMobileOpen(false)}
                          style={{ display: 'block', padding: '12px 12px', color: '#475569', textDecoration: 'none', fontSize: '14px', borderBottom: '1px solid rgba(226,232,240,0.8)', borderLeft: '3px solid transparent' }}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link href={normalizeUrl(item.url)} onClick={() => setMobileOpen(false)} style={{ display: 'block', padding: '16px 0', color: '#0f172a', textDecoration: 'none', fontSize: '15px', fontWeight: 600 }}>
                  {item.label}
                </Link>
              )}
            </div>
          ))}
          {header.cta_text && (
            <div style={{ paddingTop: '24px', marginTop: '8px', borderTop: '1px solid rgba(226,232,240,0.9)' }}>
              <Link href={header.cta_url || '/contact'} onClick={() => setMobileOpen(false)} style={{ display: 'block', textAlign: 'center', padding: '14px', background: '#2249B8', color: '#fff', borderRadius: '10px', fontWeight: 700, textDecoration: 'none', fontSize: '14px' }}>
                {header.cta_text}
              </Link>
            </div>
          )}
        </div>
      </nav>

      <style>{`
        @keyframes dropIn {
          from { opacity: 0; transform: translateX(-50%) translateY(-8px) scale(0.95); }
          to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
        }

        .mega-menu-popover {
          position: absolute;
          top: calc(100% + 16px);
          left: 50%;
          transform: translateX(-50%);
          z-index: 220;
          opacity: 0;
          visibility: hidden;
          pointer-events: none;
          transition: opacity 0.2s ease, visibility 0.2s ease, transform 0.2s ease;
          transform: translateX(-50%) translateY(8px);
          width: max-content;
          max-width: calc(100vw - 32px);
        }

        .mega-target-item:hover .mega-menu-popover,
        .mega-menu-popover.open,
        .mega-target-item:focus-within .mega-menu-popover {
          opacity: 1;
          visibility: visible;
          pointer-events: auto;
          transform: translateX(-50%) translateY(0);
          animation: dropIn 0.22s ease;
        }

        .mega-target-item:hover .mega-trigger-btn,
        .mega-trigger-btn:focus-visible,
        .mega-menu-popover.open ~ .mega-trigger-btn {
          color: #2249B8 !important;
          background: rgba(34, 73, 184, 0.06) !important;
          border-color: rgba(34, 73, 184, 0.12) !important;
        }

        .main-nav {
          will-change: transform, background-color, box-shadow;
        }

        .main-nav a,
        .main-nav button {
          position: relative;
          overflow: hidden;
        }

        .main-nav a::after,
        .main-nav button::after {
          content: '';
          position: absolute;
          bottom: 6px;
          left: 50%;
          width: 0;
          height: 2px;
          background: #2249B8;
          transition: all 0.3s ease;
          transform: translateX(-50%);
        }

        .main-nav a:hover::after,
        .main-nav button:hover::after {
          width: 80%;
        }

        @media (max-width: 1024px) {
          .nav-desktop-only { display: none !important; }
          .nav-mobile-toggle { display: flex !important; }
          .nav-cta-hide { display: none !important; }
          .main-nav { transform: none !important; }
          .nav-main-inner {
            padding: 0 20px !important;
            gap: 18px !important;
            height: 68px !important;
          }
          .nav-mobile-panel {
            padding-left: 20px !important;
            padding-right: 20px !important;
          }
        }

        @media (max-width: 640px) {
          .nav-topbar {
            height: auto !important;
            min-height: 38px;
          }
          .nav-topbar-inner {
            padding: 8px 12px !important;
            flex-direction: column;
            align-items: flex-start !important;
            gap: 8px;
          }
          .nav-topbar-contact {
            width: 100%;
            flex-wrap: wrap;
            gap: 10px 16px !important;
          }
          .nav-topbar-socials {
            width: 100%;
            justify-content: flex-start;
            flex-wrap: wrap;
          }
          .nav-main-inner {
            padding: 0 14px !important;
            height: 64px !important;
          }
          .nav-main-inner img {
            max-width: 170px;
            height: auto !important;
            max-height: 42px;
          }
          .nav-mobile-panel {
            padding-left: 14px !important;
            padding-right: 14px !important;
          }
        }
      `}</style>
    </>
  );
}
