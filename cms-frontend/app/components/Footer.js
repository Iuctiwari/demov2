'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getApiOrigin, toAbsoluteMediaUrl } from '../../lib/runtime-url';

const SOCIAL_ICONS = {
  facebook:  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/></svg>,
  instagram: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" strokeWidth="0"/></svg>,
  linkedin:  <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-4 0v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/></svg>,
  twitter:   <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/></svg>,
  youtube:   <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 00-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 00-1.95 1.96A29 29 0 001 12a29 29 0 00.46 5.58A2.78 2.78 0 003.41 19.6C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 001.95-1.95A29 29 0 0023 12a29 29 0 00-.46-5.58z"/><polygon fill="white" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02"/></svg>,
};

const PhoneIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.12 1.18 2 2 0 012.1 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.16 6.16l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
  </svg>
);

const EmailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);

const MapPinIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

function NewsletterForm({ API }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');

    try {
      const res = await fetch(`${API}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Newsletter',
          email,
          message: 'Newsletter subscription',
          inquiry_type: 'general',
          subject: 'Newsletter Subscription'
        }),
      });

      const data = await res.json();
      if (data.success) {
        setStatus('done');
        setEmail('');
      } else {
        setStatus('error');
      }
    } catch (_) {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div style={{ background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.24)', borderRadius:'10px', padding:'12px', color:'#6ee7b7', textAlign:'center', fontSize:'13px' }}>
        Thank you for subscribing.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
        placeholder="Your email address"
        style={{
          width:'100%',
          padding:'12px 14px',
          background:'rgba(255,255,255,0.07)',
          border:'1px solid rgba(255,255,255,0.1)',
          borderRadius:'10px',
          color:'#fff',
          marginBottom:'10px',
          fontSize:'14px'
        }}
      />
      <button
        type="submit"
        disabled={status === 'loading'}
        style={{
          width:'100%',
          padding:'12px',
          background:'#10b981',
          color:'#fff',
          fontWeight:700,
          borderRadius:'10px',
          cursor:'pointer',
          border:'none'
        }}
      >
        {status === 'loading' ? 'Subscribing...' : 'Subscribe Now'}
      </button>
    </form>
  );
}

export default function Footer() {
  const [settings, setSettings] = useState({});
  const [footer, setFooter] = useState({});
  const [footerLinks, setFooterLinks] = useState([]);
  const [headerLinks, setHeaderLinks] = useState([]);
  const [pages, setPages] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const API = getApiOrigin();

  useEffect(() => {
    async function load() {
      try {
        const [sRes, fRes, footerRes, headerRes, pagesRes, productsRes] = await Promise.all([
          fetch(`${API}/api/settings/site`),
          fetch(`${API}/api/settings/footer`),
          fetch(`${API}/api/menus/footer`),
          fetch(`${API}/api/menus/header`),
          fetch(`${API}/api/pages`),
          fetch(`${API}/api/products`)
        ]);

        const [s, f, footerMenu, headerMenu, allPages, allProducts] = await Promise.all([
          sRes.json(), fRes.json(), footerRes.json(), headerRes.json(), pagesRes.json(), productsRes.json()
        ]);

        if (s?.success) setSettings(s.data || {});
        if (f?.success) setFooter(f.data || {});
        if (footerMenu?.success) setFooterLinks(footerMenu.data?.items || []);
        if (headerMenu?.success) setHeaderLinks(headerMenu.data?.items || []);
        if (allPages?.success) setPages(allPages.data || []);
        if (allProducts?.success) setProducts(allProducts.data || []);
      } catch (err) {
        console.error('Footer Load Error:', err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [API]);

  if (loading) return null;

  const logo = toAbsoluteMediaUrl(footer.footer_logo || settings.logo_url || '');
  const footerBg = footer.bg_color || '#0f2345';
  const textColor = footer.text_color || '#ffffff';

  const legalLinks = [
    { label: 'Privacy Policy', url: '/privacy-policy' },
    { label: 'Terms & Conditions', url: '/terms-and-conditions' },
    { label: 'Disclaimer', url: '/disclaimer' }
  ];

  const hiddenFooterLabels = new Set(['portfolio', 'gallery', 'services', 'fdss']);

  const links = [...headerLinks, ...footerLinks]
    .map((item) => ({ label: item.label, url: item.url }))
    .concat((pages || []).map((page) => ({ label: page.title, url: page.slug === 'home' ? '/' : `/${page.slug}` })))
    .filter((item) => item.label && item.url);

  const quickLinks = Array.from(new Map(links.map((item) => [item.url, item])).values());
  const visibleQuickLinks = quickLinks.filter(
    (link) => !hiddenFooterLabels.has(String(link.label || '').trim().toLowerCase())
  );
  const productLinks = (products || []).slice(0, 5);
  const socials = ['facebook','instagram','linkedin','twitter','youtube']
    .map(k => ({ key:k, url:settings[k+'_url'] }))
    .filter(s => s.url);

  return (
    <footer style={{ background: footerBg, color: textColor }}>
      <div style={{ maxWidth:'1320px', margin:'0 auto', padding:'0 20px' }}>

        {/* ── CTA BAR ── */}
        <div style={{ transform:'translateY(-22px)' }}>
          <div className="footer-cta-bar" style={{ background:'linear-gradient(90deg, #1458b8 0%, #1458b8 77%, #e8edf4 77%, #e8edf4 100%)' }}>
            <div className="footer-cta-angle" />
            <div className="footer-cta-copy">
              <div className="footer-cta-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3 6 5.8v5.1c0 4.3 2.7 8 6 9.9 3.3-1.9 6-5.6 6-9.9V5.8L12 3Z" />
                  <path d="m9.5 12 1.7 1.7 3.3-3.6" />
                </svg>
              </div>
              <div>
                <p style={{ margin:'0 0 4px', color:'#ffffff', fontSize:'15px', fontWeight:700 }}>
                  {settings.footer_cta_title || 'Need a Custom Solution?'}
                </p>
                <p style={{ margin:0, color:'rgba(255,255,255,0.88)', fontSize:'14px' }}>
                  {settings.footer_cta_desc || 'Our experts are ready to help you find the perfect fabric solution for your business needs.'}
                </p>
              </div>
            </div>
            <div className="footer-cta-action">
              <Link
                href={settings.footer_cta_button_url || '/contact'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: '160px',
                  padding: '13px 32px',
                  borderRadius: '12px',
                  background: '#1fb56a',
                  color: '#fff',
                  textDecoration: 'none',
                  fontWeight: 700,
                  fontSize: '15px',
                  letterSpacing: '0.3px',
                  border: '2px solid rgba(255,255,255,0.22)',
                  boxShadow: '0 4px 16px rgba(31,181,106,0.35), inset 0 1px 0 rgba(255,255,255,0.2)',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.18s, box-shadow 0.18s, transform 0.15s',
                  position: 'relative',
                  zIndex: 1,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#18a85f';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 6px 22px rgba(31,181,106,0.45), inset 0 1px 0 rgba(255,255,255,0.22)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#1fb56a';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 16px rgba(31,181,106,0.35), inset 0 1px 0 rgba(255,255,255,0.2)';
                }}
              >
                {settings.footer_cta_button_text || 'Contact Now'}
              </Link>
            </div>
          </div>
        </div>

        {/* ── MAIN GRID ── */}
        <div className="footer-main-grid">

          {/* Brand column — CHANGED: description + Read More link */}
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'14px' }}>
              {logo
                ? <img src={logo} alt={settings.site_title || 'Logo'} style={{ height:'48px', width:'auto', objectFit:'contain' }} />
                : <span style={{ fontSize:'30px', fontWeight:800 }}>{settings.site_title || 'Company'}</span>
              }
            </div>

            {/* ── CHANGED: new about text with Read More ── */}
            <p style={{ margin:'0 0 10px', color:'rgba(255,255,255,0.72)', fontSize:'14px', lineHeight:1.75 }}>
              {footer.about_text ||
                'Established in 2009, Megatex was built on a vision to deliver reliable, high-quality waterproofing and protective fabric solutions. Backed by 30+ years of industry experience, we have grown into a trusted industrial brand.'}
            </p>
            <Link href="/about" className="footer-read-more">
              Read More &rarr;
            </Link>

            {footer.show_social !== 0 && socials.length > 0 && (
              <div style={{ display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'18px' }}>
                {socials.map((social) => (
                  <a key={social.key} href={social.url} target="_blank" rel="noreferrer" className="footer-social">
                    {SOCIAL_ICONS[social.key]}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links (unchanged) */}
          <div>
            <p className="footer-title">{settings.footer_links_title || 'Quick Links'}</p>
            <div className="footer-link-list">
              {visibleQuickLinks.map((link) => (
                <Link key={link.url} href={link.url} className="footer-link">{link.label}</Link>
              ))}
            </div>
          </div>

          {/* Legal Links — separate column */}
          <div>
            <p className="footer-title">Legal Links</p>
            <div className="footer-link-list">
              {legalLinks.map((link) => (
                <Link key={link.url} href={link.url} className="footer-link">{link.label}</Link>
              ))}
            </div>
          </div>

          {/* Contact Info — CHANGED: phone now visible + legalLinks appended below */}
          <div>
            <p className="footer-title">{settings.footer_contact_title || 'Contact Info'}</p>
            <div className="footer-contact">
              {/* Phone — shows settings.site_phone; fallback to hardcoded number so it's always visible */}
              <p style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <span style={{ flexShrink: 0, marginTop: '2px', color: 'rgba(255,255,255,0.9)' }}><PhoneIcon /></span>
                <span>{settings.site_phone || '+91 9860067776'}</span>
              </p>
              {settings.site_email && (
                <p style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <span style={{ flexShrink: 0, marginTop: '2px', color: 'rgba(255,255,255,0.9)' }}><EmailIcon /></span>
                  <span>{settings.site_email}</span>
                </p>
              )}
              {settings.site_address && (
                <p style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', whiteSpace:'pre-line' }}>
                  <span style={{ flexShrink: 0, marginTop: '2px', color: 'rgba(255,255,255,0.9)' }}><MapPinIcon /></span>
                  <span>{settings.site_address}</span>
                </p>
              )}
            </div>
          </div>

        </div>

        {/* Copyright bar (unchanged) */}
        <div className="footer-copy">
          {footer.copyright_text || settings.footer_text || `© ${new Date().getFullYear()} ${settings.site_title || 'Company'}. All rights reserved.`}
        </div>
      </div>

      <style jsx>{`
        .footer-cta-bar {
          position: relative;
          border-radius: 18px;
          padding: 18px 22px;
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: center;
          gap: 18px;
          box-shadow: 0 20px 44px rgba(15,23,42,0.2);
        }

        .footer-cta-angle {
          position: absolute;
          top: 0;
          bottom: 0;
          left: calc(77% - 38px);
          width: 76px;
          background: #1458b8;
          clip-path: polygon(0 0, 100% 0, 30% 100%, 0 100%);
          pointer-events: none;
        }

        .footer-cta-copy {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .footer-cta-action {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px 10px 6px 26px;
        }

        .footer-cta-icon {
          width: 64px;
          height: 64px;
          border-radius: 999px;
          background: rgba(255,255,255,0.12);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        /* ── CHANGED: Contact Now button — proper radius, padding, shadow ── */
        .footer-cta-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 160px;
          padding: 13px 32px;
          border-radius: 12px;
          position: relative;
          z-index: 1;
          background: #1fb56a;
          color: #fff !important;
          text-decoration: none;
          font-weight: 700;
          font-size: 15px;
          letter-spacing: 0.3px;
          border: 2px solid rgba(255,255,255,0.2);
          box-shadow: 0 4px 16px rgba(31,181,106,0.35), inset 0 1px 0 rgba(255,255,255,0.2);
          transition: background 0.18s, box-shadow 0.18s, transform 0.15s;
          white-space: nowrap;
        }

        .footer-cta-btn:hover {
          background: #18a85f !important;
          border-color: rgba(255,255,255,0.25) !important;
          box-shadow: 0 6px 22px rgba(31,181,106,0.45), inset 0 1px 0 rgba(255,255,255,0.22);
          transform: translateY(-1px);
        }

        .footer-cta-btn:active {
          transform: translateY(0);
        }

        .footer-main-grid {
          padding: 14px 0 28px;
          display: grid;
          grid-template-columns: 1.05fr 0.85fr 0.85fr 0.9fr;
          gap: 30px;
        }

        .footer-title {
          margin: 0 0 14px;
          font-size: 18px;
          font-weight: 700;
          color: #fff;
        }

        .footer-link-list {
          display: grid;
          gap: 8px;
        }

        .footer-link,
        .footer-legal-link {
          color: rgba(255,255,255,0.78);
          text-decoration: none;
          font-size: 15px;
          transition: color 0.15s;
        }

        .footer-link:hover,
        .footer-legal-link:hover {
          color: #ffffff;
        }

        /* ── CHANGED: Read More link styling ── */
        .footer-read-more {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #4ade80;
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none;
          transition: color 0.15s, gap 0.15s;
        }

        .footer-read-more:hover {
          color: #86efac;
          gap: 8px;
        }

        /* ── CHANGED: legal links block below contact info ── */
        .footer-legal-block {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 18px;
          padding-top: 14px;
          border-top: 1px solid rgba(255,255,255,0.1);
        }

        .footer-legal-link {
          font-size: 13px !important;
          color: rgba(255,255,255,0.55) !important;
        }

        .footer-legal-link:hover {
          color: rgba(255,255,255,0.85) !important;
        }

        .footer-contact {
          display: grid;
          gap: 10px;
          color: rgba(255,255,255,0.78);
          font-size: 15px;
          line-height: 1.65;
        }

        .footer-contact p {
          margin: 0;
        }

        .footer-social {
          width: 38px;
          height: 38px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1px solid rgba(255,255,255,0.18);
          color: #fff;
          text-decoration: none;
          background: rgba(255,255,255,0.05);
          transition: background 0.15s, border-color 0.15s;
        }

        .footer-social:hover {
          background: rgba(255,255,255,0.12);
          border-color: rgba(255,255,255,0.3);
        }

        .footer-copy {
          border-top: 1px solid rgba(255,255,255,0.1);
          padding: 16px 0 24px;
          color: rgba(255,255,255,0.56);
          font-size: 13px;
        }

        @media (max-width: 1100px) {
          .footer-main-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 760px) {
          .footer-cta-bar {
            grid-template-columns: 1fr;
            background: linear-gradient(180deg, #1458b8 0%, #1458b8 58%, #e8edf4 58%, #e8edf4 100%) !important;
          }

          .footer-cta-copy {
            align-items: flex-start;
            flex-direction: column;
          }

          .footer-cta-angle {
            display: none;
          }

          .footer-cta-btn {
            width: 100%;
            min-width: 0;
          }

          .footer-cta-action {
            padding: 0;
          }

          .footer-main-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </footer>
  );
}