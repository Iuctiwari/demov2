'use client';
import { useState, useEffect, useRef } from 'react';
import { Fragment } from 'react';
import Link from 'next/link';
import { getApiOrigin, toAbsoluteMediaUrl } from '../lib/runtime-url';
import FeaturedApplicationsSlider from './components/home/FeaturedApplicationsSlider';
import BrandPartnersMarquee from './components/home/BrandPartnersMarquee';
import CoreValuesProcessSection from './components/home/CoreValuesProcessSection';
import PartnersLogoStrip from './components/home/PartnersLogoStrip';
import HomeTestimonialsSection from './components/home/testimonials/HomeTestimonialsSection';
import HomeHeroShowcase from './components/home/HomeHeroShowcase';

const API = getApiOrigin();

// ── DATA FETCHER ─────────────────────────────────────────────
function useData(endpoint) {
  const [data, setData] = useState(null);
  useEffect(() => {
    fetch(`${API}${endpoint}`)
      .then(r => r.json())
      .then(d => { if (d.success) setData(d.data); })
      .catch(() => {});
  }, [endpoint]);
  return data;
}

function toContentObject(section) {
  if (!section) return {};
  if (typeof section.content === 'string') {
    try {
      return JSON.parse(section.content || '{}');
    } catch (_) {
      return {};
    }
  }
  return section.content || {};
}

function hasHeroImageData(section) {
  const c = toContentObject(section);
  const hasBannerImage = !!String(
    c.background_image ||
    c.background_image_url ||
    c.bg_image ||
    c.banner_image ||
    c.image ||
    ''
  ).trim();
  const hasSliderImages = Array.isArray(c.slider_images) && c.slider_images.some((item) => String(item?.image || '').trim());
  return hasBannerImage || hasSliderImages;
}

function pickBestHeroSection(sections = []) {
  const heroes = sections.filter((s) => s.section_type === 'hero' && s.is_active !== 0);
  if (!heroes.length) return null;

  const sliderWithImage = heroes.find((s) => {
    const c = toContentObject(s);
    const isSlider = String(c.display_mode || '').toLowerCase() === 'slider';
    const hasImages = Array.isArray(c.slider_images) && c.slider_images.some((item) => String(item?.image || '').trim());
    return isSlider && hasImages;
  });
  if (sliderWithImage) return sliderWithImage;

  const heroWithImage = heroes.find(hasHeroImageData);
  if (heroWithImage) return heroWithImage;

  return heroes[0];
}

// ── ICONS ────────────────────────────────────────────────────
const ArrowRight = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>;
const Check = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>;
const Star = ({ on }) => <svg width="15" height="15" viewBox="0 0 24 24" fill={on ? 'var(--primary)' : 'none'} stroke="var(--primary)" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;

// ── ANIMATED NUMBER ──────────────────────────────────────────
function Counter({ value }) {
  const [n, setN] = useState(0);
  const ref = useRef(); const done = useRef(false);
  const num = parseInt((value || '0').replace(/\D/g, '')) || 0;
  const suffix = (value || '').replace(/[0-9]/g, '');
  useEffect(() => {
    const ob = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !done.current) {
        done.current = true;
        let i = 0; const steps = 50;
        const t = setInterval(() => {
          i++; setN(Math.round(num * i / steps));
          if (i >= steps) clearInterval(t);
        }, 40);
      }
    }, { threshold: 0.4 });
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, [num]);
  return <span ref={ref}>{n}{suffix}</span>;
}

// ── BUTTON STYLES ────────────────────────────────────────────
const B = {
  gold: { display:'inline-flex', alignItems:'center', gap:'8px', padding:'13px 30px', borderRadius:'4px', background:'var(--primary)', color:'#fff', fontWeight:700, fontSize:'14px', textDecoration:'none', border:'2px solid var(--primary)', transition:'all .2s', whiteSpace:'nowrap' },
  outline: { display:'inline-flex', alignItems:'center', gap:'8px', padding:'13px 30px', borderRadius:'4px', background:'transparent', color:'#fff', fontWeight:700, fontSize:'14px', textDecoration:'none', border:'2px solid rgba(255,255,255,0.45)', transition:'all .2s', whiteSpace:'nowrap' },
  dark: { display:'inline-flex', alignItems:'center', gap:'8px', padding:'13px 30px', borderRadius:'4px', background:'var(--ink)', color:'#fff', fontWeight:700, fontSize:'14px', textDecoration:'none', border:'2px solid var(--ink)', transition:'all .2s', whiteSpace:'nowrap' },
};

function adjustColor(color, amount) {
  const c = String(color || '#2563eb');
  if (!/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c)) return c;
  const hex = c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c;
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (num >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0xff) + amount));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function renderMultiAccentHeading(heading, colors = []) {
  if (!heading) return null;
  const parts = heading.split(/\[([^\]]+)\]/);
  if (parts.length === 1) return heading;

  let accentIndex = 0;
  return parts.map((part, i) => {
    if (i % 2 === 0) return part;
    const color = colors[accentIndex] || colors[colors.length - 1] || '#2249B8';
    accentIndex += 1;
    return <span key={i} style={{ color }}>{part}</span>;
  });
}

function sectionBtn(c = {}, fallback = 'dark') {
  const style = c.btn_style || (fallback === 'light' ? 'primary' : 'solid');
  const bg = c.btn_bg_color || (fallback === 'light' ? '#2563eb' : '#0f172a');
  const txt = c.btn_text_color || '#ffffff';
  const radius = c.btn_radius || '10px';
  const padding = c.btn_padding || '12px 28px';
  const fontSize = c.btn_font_size || '15px';
  const shadow = c.btn_shadow !== false;

  let background = bg;
  let border = `2px solid ${bg}`;
  let color = txt;

  if (style === 'primary') background = `linear-gradient(135deg, ${bg} 0%, ${adjustColor(bg, -20)} 100%)`;
  if (style === 'outline') {
    background = 'transparent';
    border = `2px solid ${bg}`;
    color = bg;
  }
  if (style === 'ghost') {
    background = 'transparent';
    border = '2px solid transparent';
    color = bg;
  }

  return {
    display:'inline-flex',
    alignItems:'center',
    gap:'8px',
    padding,
    borderRadius: radius,
    background,
    color,
    fontWeight: 700,
    fontSize,
    textDecoration:'none',
    border,
    transition:'all .2s',
    whiteSpace:'nowrap',
    boxShadow: shadow && style !== 'outline' && style !== 'ghost' ? `0 10px 24px ${bg}40` : 'none'
  };
}

// ── SECTION HEADER ───────────────────────────────────────────
function SHead({ badge, title, sub, light }) {
  if (!title) return null;
  return (
    <div style={{ textAlign:'center', marginBottom:'52px' }}>
      {badge && <p style={{ color:'var(--primary)', fontSize:'12px', fontWeight:700, letterSpacing:'4px', textTransform:'uppercase', margin:'0 0 12px' }}>{badge}</p>}
      <h2 style={{ fontSize:'clamp(1.8rem,3.5vw,2.8rem)', fontWeight:900, color:light?'#fff':'var(--ink)', margin:'0 0 14px', letterSpacing:'-0.5px', lineHeight:1.15 }}>{title}</h2>
      {sub && <p style={{ color:light?'rgba(255,255,255,0.55)':'#64748b', fontSize:'16px', maxWidth:'560px', margin:'0 auto', lineHeight:1.7 }}>{sub}</p>}
    </div>
  );
}

// ── CONTAINER ────────────────────────────────────────────────
const Con = ({ children, style={} }) => (
  <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'0 24px', ...style }}>{children}</div>
);

const FRONTEND_PROJECT_STATS = [
  {
    value: '16+',
    label: 'Years Of Experience',
    description: 'Industry Expertise',
    color: '#10b981',
    icon: 'experience'
  },
  {
    value: '5000',
    label: 'MT Annual Production',
    description: 'High-Quality Output',
    color: '#2249B8',
    icon: 'production'
  },
  {
    value: '40+',
    label: 'Countries Served',
    description: 'Global Presence',
    color: '#11244c',
    icon: 'global'
  },
  {
    value: '100%',
    label: 'Waterproof Performance',
    description: 'Performance',
    color: '#10b981',
    icon: 'shield'
  }
];

const PPT_PRODUCT_CATEGORIES = [
  'PVC Coated Truck Tarpaulin',
  'PVC Tent Tarpaulin',
  'PVC Biofloc Tank Tarpaulin',
  'PVC Laminated Tarpaulin',
  'HDPE Laminated Tarpaulin',
  'HDPE Woven & Laminated Fabric',
  'HDPE Pond Liner',
  'HDPE Vermi Bed',
  'HDPE Azolla Cultivation Bed',
  'Polypropylene FIBC / Jumbo Bags',
  'Utility Covers & Custom Tarpaulin Solutions'
];

function FrontendStatsStrip() {
  return (
    <div style={{ marginTop:'28px' }}>
      <div style={{ background:'#ffffff', borderRadius:'28px', border:'1px solid rgba(226,232,240,0.95)', boxShadow:'0 20px 40px rgba(15,23,42,0.08)', padding:'20px 24px' }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4, minmax(0, 1fr))', gap:'20px' }} className="res-grid-2">
        {FRONTEND_PROJECT_STATS.map((item) => (
          <div
            key={item.label}
            style={{
              display:'flex',
              alignItems:'center',
              gap:'12px',
              minWidth:0
            }}
          >
            <div style={{ width:'60px', height:'60px', borderRadius:'999px', background:item.color, display:'inline-flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:`0 8px 14px ${item.color}22` }}>
              <HeroStatIcon kind={item.icon} color={item.color} />
            </div>
            <div style={{ minWidth:0 }}>
              <p style={{ margin:'0 0 2px', color:item.color, fontSize:'clamp(1.7rem, 3vw, 2.2rem)', lineHeight:1, fontWeight:800, letterSpacing:'-0.04em' }}>{item.value}</p>
              <p style={{ margin:'0 0 2px', color:'#0f172a', fontSize:'14px', lineHeight:1.25, fontWeight:700 }}>{item.label}</p>
              <p style={{ margin:0, color:'#64748b', fontSize:'12px', lineHeight:1.35 }}>{item.description}</p>
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
//  PAGE
// ═══════════════════════════════════════════════════════════
export default function HomePage() {
  const page         = useData('/api/pages/slug/home');
  const sliders      = useData('/api/sliders');
  const services     = useData('/api/services');
  const products     = useData('/api/products?featured=1');
  const testimonials = useData('/api/testimonials');
  const blogs        = useData('/api/blogs');

  // ── Pull sections by type ──────────────────────────────
  const secs = page?.sections || [];
  const sec  = (type) => secs.find(s => s.section_type === type && s.is_active !== 0);
  const allSecs = secs.filter(s => s.is_active !== 0);

  const heroSec        = pickBestHeroSection(secs);
  const aboutSec       = sec('about');
  const statsSec       = sec('stats');
  const ctaSec         = sec('cta');
  const whySec         = sec('image_text');
  const cardsSec       = sec('cards');
  const videoSec       = sec('video');
  const faqSec         = sec('faq');
  const gallerySec     = sec('gallery');
  const teamSec        = sec('team');
  const testSec        = sec('testimonials');
  const textSec        = sec('text');

  return (
    <>
      {/* ─── HERO ──────────────────────────────────────── */}
      <HomeHeroShowcase heroSec={heroSec} sliders={sliders} />

      {/* ─── SERVICES STRIP (amber bar) ────────────────── */}
      <ServicesStrip services={services} />

      

      {/* ─── RENDER ALL SECTIONS IN ORDER ─────────────── */}
      {allSecs.filter((s) => s.section_type !== 'testimonials').map((s) => (
        <Fragment key={s.id}>
          <SectionBlock section={s} services={services} products={products} testimonials={testimonials} blogs={blogs} />
        </Fragment>
      ))}

      <FeaturedApplicationsSlider />
      <BrandPartnersMarquee />
      <CoreValuesProcessSection />
      <HomeTestimonialsSection section={testSec} testimonials={testimonials} />
      <PartnersLogoStrip />
    </>
  );
}

function HeroStatIcon({ kind, color }) {
  const common = { width:'22', height:'22', viewBox:'0 0 24 24', fill:'none', stroke:'#ffffff', strokeWidth:'2', strokeLinecap:'round', strokeLinejoin:'round' };
  switch (kind) {
    case 'experience':
      return <svg {...common}><path d="M8 7V5a4 4 0 0 1 8 0v2" /><rect x="4" y="7" width="16" height="13" rx="3" /><path d="M9 12h6" /><path d="M12 9v6" /></svg>;
    case 'production':
      return <svg {...common}><circle cx="8" cy="8" r="3" /><circle cx="16" cy="8" r="3" /><path d="M4 19a4 4 0 0 1 8 0" /><path d="M12 19a4 4 0 0 1 8 0" /></svg>;
    case 'global':
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18" /><path d="M12 3a14 14 0 0 0 0 18" /></svg>;
    case 'shield':
      return <svg {...common}><path d="M12 3 6 5.8v5.1c0 4.3 2.7 8 6 9.9 3.3-1.9 6-5.6 6-9.9V5.8L12 3Z" /><path d="m9.5 12 1.7 1.7 3.3-3.6" /></svg>;
    default:
      return <svg {...common}><circle cx="12" cy="12" r="8" /></svg>;
  }
}

// ═══════════════════════════════════════════════════════════
//  HERO — reads from page builder hero section OR sliders
// ═══════════════════════════════════════════════════════════
function HeroSection({ heroSec, sliders }) {
  const [cur, setCur] = useState(0);
  const [fade, setFade] = useState(true);

  const hasSliders = sliders?.length > 0;
  const hasHeroSec = !!heroSec?.content;

  // Auto-advance slider
  useEffect(() => {
    if (!hasSliders || hasHeroSec) return;
    const t = setInterval(() => {
      setFade(false);
      setTimeout(() => { setCur(c => (c + 1) % sliders.length); setFade(true); }, 300);
    }, 5500);
    return () => clearInterval(t);
  }, [sliders, hasHeroSec, hasSliders]);

  // ── From page builder hero section ──
  if (hasHeroSec) {
    const c = heroSec.content;
    // Fix image paths to use API
    const fixImg = (url) => toAbsoluteMediaUrl(url);
    
    const bgImg = fixImg(
      c.background_image ||
      c.background_image_url ||
      c.bg_image ||
      c.banner_image ||
      heroSec.background_image ||
      heroSec.background_image_url ||
      ''
    );
    const fgImg = fixImg(c.foreground_image || c.image || '');
    const bgColor = c.bg_color || heroSec.background_color || '#141414';
    const textColor = c.text_color || '#ffffff';
    const accentColor = c.accent_color || '#f59e0b';
    const height = c.height || '100vh';
    // const overlay = (c.overlay_opacity ?? c.overlay_darkness ?? c.overlay ?? 60) / 100;
    // const reducedOverlay = Math.max(0, overlay - 0.15);
    const align = c.text_alignment || c.text_align || c.align || 'left';
    
    // Typography settings
    const headingFont = c.heading_font || 'Poppins';
    const headingSizeMap = { small: '2.5rem', medium: '4rem', large: '6rem', xlarge: '8rem' };
    const headingSize = headingSizeMap[c.heading_size] || 'clamp(3rem, 7vw, 6rem)';
    const fontWeight = c.font_weight || '800';
    const letterSpacing = c.letter_spacing || '-2px';
    const lineHeight = c.line_height || '1.05';
    const paragraphSize = c.paragraph_size || '18px';
    const subheadingSize = c.subheading_size || '13px';
    
    // Parse heading to highlight accent words
    const headingParts = c.heading ? c.heading.split(/\[([^\]]+)\]/) : [];
    
    // Build button styles
    const getBtnStyle = (btnNum) => {
      const prefix = `btn${btnNum}_`;
      const style = c[`${prefix}style`] || (btnNum === 1 ? 'primary' : 'outline');
      const bg = c[`${prefix}bg_color`] || (btnNum === 1 ? '#ef4444' : '#3b82f6');
      const textCol = c[`${prefix}text_color`] || '#ffffff';
      const radius = c[`${prefix}radius`] || '30px';
      const padding = c[`${prefix}padding`] || '14px 32px';
      const fontSize = c[`${prefix}font_size`] || '15px';
      const shadow = c[`${prefix}shadow`] ?? (btnNum === 1);
      
      let background = bg;
      if (style === 'primary') {
        background = `linear-gradient(135deg, ${bg} 0%, ${adjustColor(bg, -20)} 100%)`;
      } else if (style === 'outline' || style === 'ghost') {
        background = 'transparent';
      }
      
      return {
        display:'inline-flex',
        alignItems:'center',
        gap:'10px',
        padding,
        borderRadius: radius,
        background,
        color: textCol,
        fontWeight: 600,
        fontSize,
        textDecoration:'none',
        border: style === 'outline' ? `2px solid ${textCol}66` : 'none',
        transition:'all 0.3s ease',
        boxShadow: shadow && style !== 'outline' ? `0 8px 25px ${bg}59` : 'none',
        cursor: 'pointer'
      };
    };
    
    // Helper to darken color for gradient
    function adjustColor(color, amount) {
      const num = parseInt(color.replace('#', ''), 16);
      const r = Math.max(0, Math.min(255, (num >> 16) + amount));
      const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
      const b = Math.max(0, Math.min(255, (num & 0x00FF) + amount));
      return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
    }

    return (
      <section style={{ 
        position:'relative', 
        minHeight:height, 
        display:'flex', 
        alignItems:'center', 
        overflow:'hidden', 
        background:bgColor,
        fontFamily: `'${headingFont}', sans-serif`
      }}>
        {/* Background Image */}
        {bgImg && (
          <div style={{ 
            position:'absolute', 
            inset:0, 
            backgroundImage:`url(${bgImg})`, 
            backgroundSize:'cover', 
            backgroundPosition:'center',
            filter: 'brightness(0.7)'
          }} />
        )}
        {/* Dark Overlay */}
        <div style={{ 
          position:'absolute', 
          inset:0, 
          background: `linear-gradient(90deg, rgba(0,0,0,${reducedOverlay}) 0%, rgba(0,0,0,${reducedOverlay * 0.6}) 50%, rgba(0,0,0,${reducedOverlay * 0.3}) 100%)` 
        }} />
        
        {/* Content Container */}
        <Con style={{ position:'relative', zIndex:2, padding:'120px 24px', width:'100%' }}>
          <div style={{ 
            maxWidth:'850px', 
            ...(align==='center'?{margin:'0 auto',textAlign:'center'}:align==='right'?{marginLeft:'auto',textAlign:'right'}:{marginRight:'auto'})
          }}>
            {/* Subheading */}
            {c.subheading && (
              <p style={{ 
                color: c.accent_color || '#3b82f6', 
                fontSize: subheadingSize, 
                fontWeight:600, 
                letterSpacing:'3px', 
                textTransform:'uppercase', 
                margin:'0 0 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                justifyContent: align === 'center' ? 'center' : align === 'right' ? 'flex-end' : 'flex-start'
              }}>
                <span style={{ width:'40px', height:'2px', background: c.accent_color || '#3b82f6' }} />
                {c.subheading}
              </p>
            )}
            
            {/* Main Heading with Accent */}
            {c.heading && (
              <h1 style={{ 
                fontSize: headingSize, 
                fontWeight: Number(fontWeight), 
                color:textColor, 
                margin:'0 0 24px', 
                letterSpacing, 
                lineHeight,
                fontFamily: `'${headingFont}', sans-serif`
              }}>
                {headingParts.length > 1 ? (
                  headingParts.map((part, i) => (
                    i % 2 === 1 ? (
                      <span key={i} style={{ color: accentColor }}>{part}</span>
                    ) : part
                  ))
                ) : (
                  c.heading
                )}
              </h1>
            )}
            
            {/* Paragraph */}
            {c.paragraph && (
              <p style={{ 
                color: c.paragraph_color || 'rgba(255,255,255,0.85)', 
                fontSize: paragraphSize, 
                margin:'0 0 40px', 
                lineHeight:1.8, 
                maxWidth:'560px',
                ...(align==='center'?{margin:'0 auto 40px'}:{})
              }}>
                {c.paragraph}
              </p>
            )}
            
            {/* Buttons */}
            <div style={{ 
              display:'flex', 
              gap:'16px', 
              flexWrap:'wrap', 
              justifyContent:align==='center'?'center':align==='right'?'flex-end':'flex-start' 
            }}>
              {c.btn1_text && (
                <Link href={c.btn1_url||'/'} style={getBtnStyle(1)}>
                  {c.btn1_text}
                  {c.btn1_show_arrow && <ArrowRight />}
                </Link>
              )}
              {c.btn2_text && (
                <Link href={c.btn2_url||'/'} style={getBtnStyle(2)}>
                  {c.btn2_text}
                  {c.btn2_show_arrow && <ArrowRight />}
                </Link>
              )}
            </div>
          </div>
        </Con>
        
        {/* Foreground image */}
        {fgImg && (
          <div style={{
            position:'absolute',
            right:'5%',
            bottom:0,
            top:'10%',
            width:'40%',
            zIndex:1,
            display:'flex',
            alignItems:'flex-end',
            justifyContent:'center',
            pointerEvents:'none'
          }}>
            <img 
              src={fgImg} 
              alt="" 
              style={{ 
                maxHeight:'85%', 
                maxWidth:'100%', 
                objectFit:'contain',
                filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.4))'
              }} 
            />
          </div>
        )}
      </section>
    );
  }

  // ── From sliders table ──
  if (hasSliders) {
    const slide = sliders[cur];
    const slideOverlay = Math.max(0, ((slide.overlay_opacity || 50) / 100) - 0.15);
    return (
      <section style={{ position:'relative', height:'92vh', minHeight:'560px', overflow:'hidden', background:'var(--ink)' }}>
        <div style={{ position:'absolute', inset:0, backgroundImage:slide.image?`url(${slide.image})`:'none', backgroundSize:'cover', backgroundPosition:'center', opacity:fade?1:0, transition:'opacity .3s' }} />
        <div style={{ position:'absolute', inset:0, background:`rgba(10,22,40,${slideOverlay})` }} />
        <Con style={{ position:'relative', zIndex:2, height:'100%', display:'flex', alignItems:'center' }}>
          <div style={{ maxWidth:'680px', ...(slide.text_align==='center'?{margin:'0 auto',textAlign:'center'}:{}) }}>
            <p style={{ color:'var(--primary)', fontSize:'12px', fontWeight:700, letterSpacing:'4px', textTransform:'uppercase', margin:'0 0 16px' }}>Welcome</p>
            {slide.title && <h1 style={{ fontSize:'clamp(2rem,5vw,4rem)', fontWeight:900, color:'#fff', margin:'0 0 18px', letterSpacing:'-1.5px', lineHeight:1.1 }}>{slide.title}</h1>}
            {slide.subtitle && <p style={{ color:'rgba(255,255,255,0.7)', fontSize:'17px', margin:'0 0 36px', lineHeight:1.7 }}>{slide.subtitle}</p>}
            <div style={{ display:'flex', gap:'14px', flexWrap:'wrap', justifyContent:slide.text_align==='center'?'center':'flex-start' }}>
              {slide.button_text && <Link href={slide.button_url||'/'} style={B.gold}>{slide.button_text} <ArrowRight /></Link>}
              <Link href="/contact" style={B.outline}>Get a Quote</Link>
            </div>
          </div>
        </Con>
        {sliders.length > 1 && (
          <>
<div style={{ position:'absolute', bottom:'28px', left:'50%', transform:'translateX(-50%)', display:'flex', gap:'8px', zIndex:10 }}>
              {sliders.map((_,i) => <button key={i} onClick={()=>setCur(i)} style={{ width:i===cur?'28px':'8px', height:'8px', borderRadius:'4px', border:'none', background:i===cur?'var(--primary)':'rgba(255,255,255,0.4)', cursor:'pointer', transition:'all .3s', padding:0 }} />)}
            </div>
            <button onClick={()=>setCur(c=>c===0?sliders.length-1:c-1)} style={{ position:'absolute',left:'20px',top:'50%',transform:'translateY(-50%)',zIndex:10,width:'46px',height:'46px',borderRadius:'50%',border:'1px solid rgba(255,255,255,0.3)',background:'rgba(255,255,255,0.1)',color:'#fff',fontSize:'26px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center' }}>‹</button>
            <button onClick={()=>setCur(c=>(c+1)%sliders.length)} style={{ position:'absolute',right:'20px',top:'50%',transform:'translateY(-50%)',zIndex:10,width:'46px',height:'46px',borderRadius:'50%',border:'1px solid rgba(255,255,255,0.3)',background:'rgba(255,255,255,0.1)',color:'#fff',fontSize:'26px',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center' }}>›</button>
          </>
        )}
      </section>
    );
  }

  // ── Empty fallback ──
  return null;
}

// ═══════════════════════════════════════════════════════════
//  SERVICES AMBER STRIP
// ═══════════════════════════════════════════════════════════
function ServicesStrip({ services }) {
  if (!services?.length) return null;
  const shown = services.slice(0, 4);
  return (
    <div style={{ background:'var(--primary)' }}>
      <Con style={{ padding:0 }}>
        <div style={{ display:'grid', gridTemplateColumns:`repeat(${shown.length},1fr)` }}>
          {shown.map((s,i) => (
            <Link key={s.id || s.title} href={`/services/${s.slug}`}
              style={{ display:'flex', alignItems:'center', gap:'14px', padding:'24px 26px', textDecoration:'none', background:i%2?'var(--primary-dark)':'var(--primary)', borderRight:i<shown.length-1?'1px solid rgba(255,255,255,0.2)':'none', transition:'all .2s' }}
              onMouseEnter={e=>{e.currentTarget.style.background='var(--ink)';}}
              onMouseLeave={e=>{e.currentTarget.style.background=i%2?'var(--primary-dark)':'var(--primary)';}}>
              {s.icon_class && <span style={{ fontSize:'28px',flexShrink:0 }}>{s.icon_class}</span>}
              <div>
                <p style={{ fontWeight:700,fontSize:'14px',color:'#111827',margin:'0 0 2px' }}>{s.title}</p>
                {s.short_desc && <p style={{ fontSize:'12px',color:'rgba(17,24,39,0.7)',margin:0 }}>{s.short_desc}</p>}
              </div>
            </Link>
          ))}
        </div>
      </Con>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
//  SECTION BLOCK — renders each page_section by type
// ═══════════════════════════════════════════════════════════
function SectionBlock({ section, services, products, testimonials, blogs }) {
  const c   = section.content || {};
  const bg  = section.background_color || '#ffffff';
  const bgI = toAbsoluteMediaUrl(section.background_image || '');
  const isDark = bg.match(/#[0-1][0-9a-f]/i) || bg === '#0f1f35' || bg === '#0a1628' || bg === '#111827';
  const light = !!isDark;

  const wrap = (children, pad='88px 0') => (
    <section style={{ padding:pad, background:bg, backgroundImage:bgI?`url(${bgI})`:'none', backgroundSize:'cover', backgroundPosition:'center', position:'relative' }}>
      {bgI && <div style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.5)' }} />}
      <Con style={{ position:'relative',zIndex:1 }}>{children}</Con>
    </section>
  );

  switch(section.section_type) {

    // ── HERO (already rendered above, skip duplicate) ──
    case 'hero': return null;

    // ── ABOUT ──────────────────────────────────────────
    case 'about': {
      const paragraph = c.paragraph || c.body || c.content || '';
      const points = Array.isArray(c.points)
        ? c.points.filter(Boolean)
        : String(c.points_text || c.checklist_points || '')
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean);
      const imageUrl = toAbsoluteMediaUrl(c.image || c.image_url || c.about_image || '');
      const buttonText = c.btn_text || c.button_text || '';
      const buttonUrl = c.btn_url || c.button_url || '/about';
      const showButton = (c.show_btn !== false) || !!buttonText;
      const badge = c.badge || c.subheading || '';
      const accentColors = [c.accent_color || '#2249B8', c.accent_color_2 || c.accent_color || '#11244c'];

      return wrap(
        <>
          <div style={{ display:'grid', gridTemplateColumns:'0.92fr 1.08fr', gap:'56px', alignItems:'center', paddingLeft:'40px', paddingRight:'30px' }} className="res-grid-1">
            <div style={{ order:0, maxWidth:c.content_max_width || '520px' }}>
              {badge && <p style={{ color:c.badge_color || '#d92d20', fontSize:'12px', fontWeight:700, letterSpacing:'2px', textTransform:'uppercase', margin:'0 0 12px' }}>{badge}</p>}
              {c.heading && (
                <h2 style={{ fontSize:c.heading_size || 'clamp(2rem,3.5vw,3.15rem)', fontWeight:Number(c.title_weight || 800), color:c.heading_color || (light?'#fff':'#0f172a'), margin:'0 0 18px', letterSpacing:'-0.04em', lineHeight:1.14, maxWidth:'14ch' }}>
                  {renderMultiAccentHeading(c.heading, accentColors)}
                </h2>
              )}
              {paragraph && (
                <p style={{ color:c.paragraph_color || (light?'rgba(255,255,255,0.72)':'#64748b'), fontSize:c.paragraph_size || '15px', lineHeight:1.8, margin:'0 0 24px', whiteSpace:'pre-line', maxWidth:'58ch' }}>
                  {paragraph}
                </p>
              )}
              {points.length > 0 && (
                <div style={{ display:'grid', gap:'12px', margin:'0 0 28px' }}>
                  {points.map((point, idx) => (
                    <div key={idx} style={{ display:'flex', alignItems:'flex-start', gap:'10px' }}>
                      <span style={{ marginTop:'2px', width:'18px', height:'18px', borderRadius:'999px', background:'#0f65b9', color:'#fff', display:'inline-flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <Check />
                      </span>
                      <span style={{ color: c.point_color || (light ? 'rgba(255,255,255,0.88)' : '#334155'), fontSize:'15px', lineHeight:1.55, fontWeight:500 }}>{point}</span>
                    </div>
                  ))}
                </div>
              )}
              {showButton && buttonText && (
                <Link
                  href={buttonUrl}
                  style={{
                    display:'inline-flex',
                    alignItems:'center',
                    gap:'8px',
                    padding:'13px 24px',
                    borderRadius:'8px',
                    background:c.btn_bg_color || '#ef4444',
                    color:c.btn_text_color || '#fff',
                    textDecoration:'none',
                    fontWeight:700,
                    fontSize:'14px',
                    boxShadow:'0 18px 35px rgba(239,68,68,0.18)'
                  }}
                >
                  {buttonText}
                  {c.btn_show_arrow !== false && <ArrowRight />}
                </Link>
              )}
            </div>
            <div style={{ order:1 }}>
              <div style={{ position:'relative' }}>
                <div style={{ position:'absolute', top:'-12px', right:'-12px', width:'72px', height:'72px', backgroundImage:'radial-gradient(#cbd5e1 1.4px, transparent 1.4px)', backgroundSize:'8px 8px', opacity:0.8 }} />
                <div style={{ borderRadius: c.image_radius || '22px', overflow:'hidden', aspectRatio:'4/3', background:'#e2e8f0', position:'relative', minHeight: c.image_height || '360px', animation:'aboutImageFloatIn 900ms ease-out both', boxShadow:'0 24px 54px rgba(15,23,42,0.10)' }}>
                  {imageUrl
                    ? <img src={imageUrl} alt={c.heading||'About'} style={{ width:'100%',height:'100%',objectFit:'cover' }} />
                    : <div style={{ width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'64px',background:'linear-gradient(135deg,#e2e8f0,#cbd5e1)' }}>Image</div>
                  }
                </div>
                <div style={{ position:'absolute', right:'20px', bottom:'-18px', width:'116px', height:'116px', borderRadius:'999px', background:'#0f65b9', color:'#fff', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', boxShadow:'0 12px 30px rgba(15,101,185,0.28)', border:'4px solid #fff' }}>
                  <span style={{ fontSize:'24px', lineHeight:1 }}>◔</span>
                  <span style={{ fontSize:'22px', fontWeight:800, lineHeight:1.1 }}>24/7</span>
                  <span style={{ fontSize:'9px', fontWeight:600, opacity:0.9, letterSpacing:'0.04em', textTransform:'uppercase' }}>Support</span>
                </div>
              </div>
            </div>
          </div>
          <FrontendStatsStrip />
        </>
      );
    }
    case 'stats': {
      const items = c.items || [];
      if (!items.length) return null;
      return (
        <section style={{ padding:'72px 0', background:bg||'var(--ink)', position:'relative', overflow:'hidden' }} className="mobile-section-pad">
          <div style={{ position:'absolute',inset:0,background:'radial-gradient(ellipse at 50% 100%,var(--primary-a07) 0%,transparent 70%)' }} />
          <Con style={{ position:'relative' }}>
            {(c.heading||c.subheading) && <SHead badge={c.subheading} title={c.heading} light />}
            <div style={{ display:'grid', gridTemplateColumns:`repeat(${items.length},1fr)`, gap:'24px' }}>
              {items.map((s,i) => (
                <div key={i} style={{ textAlign:'center', padding:'8px 0', borderRight:i<items.length-1?'1px solid rgba(255,255,255,0.08)':'none' }}>
                  <p style={{ fontSize:'clamp(2.5rem,4vw,3.5rem)',fontWeight:900,color:'var(--primary)',margin:'0 0 8px',letterSpacing:'-2px',lineHeight:1 }}>
                    <Counter value={s.number||s.value||'0'} />
                  </p>
                  <p style={{ fontSize:'13px',fontWeight:600,color:'rgba(255,255,255,0.55)',margin:0,textTransform:'uppercase',letterSpacing:'1.5px' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </Con>
        </section>
      );
    }

    // ── CARDS ───────────────────────────────────────────
    case 'cards': {
      const items = c.items || [];
      const cols  = c.columns || 3;
      return wrap(
        <>
<SHead badge={c.subheading} title={c.heading} light={light} />
          <div style={{ display:'grid', gridTemplateColumns:`repeat(${cols},1fr)`, gap:'24px' }}>
            {items.map((item,i) => (
              <div key={i} style={{ background:light?'rgba(255,255,255,0.06)':'#f8fafc', border:light?'1px solid rgba(255,255,255,0.1)':'1px solid #e2e8f0', borderRadius:'8px', padding:'32px 24px', transition:'all .3s' }}>
                {item.image && <img src={toAbsoluteMediaUrl(item.image)} alt={item.title||''} style={{ width:'100%',height:'180px',objectFit:'cover',borderRadius:'6px',marginBottom:'16px' }} />}
                {item.icon && !item.image && <div style={{ fontSize:'40px',marginBottom:'16px' }}>{item.icon}</div>}
                {item.title && <h3 style={{ fontWeight:700,fontSize:'17px',color:light?'#fff':'var(--ink)',margin:'0 0 10px' }}>{item.title}</h3>}
                {item.body && <p style={{ color:light?'rgba(255,255,255,0.55)':'#64748b',fontSize:'14px',lineHeight:1.7,margin:'0 0 16px' }}>{item.body}</p>}
                {item.button_text && <Link href={item.button_url||'#'} style={{ ...sectionBtn(c, light ? 'light' : 'dark'), fontSize:'13px', padding:'9px 20px' }}>{item.button_text}{c.btn_show_arrow !== false && <ArrowRight />}</Link>}
              </div>
            ))}
          </div>
        </>
      );
    }

    // ── IMAGE + TEXT ────────────────────────────────────
    case 'blogs': {
      if (!blogs?.length) return null;
      const count = parseInt(c.count || '3', 10) || 3;
      const visibleBlogs = blogs.slice(0, count);
      const buttonText = c.btn_text || c.button_text || '';
      const buttonUrl = c.btn_url || c.button_url || '/blog';
      const showButton = (c.show_btn !== false) || !!buttonText;
      return wrap(
        <>
<SHead badge={c.subheading} title={c.heading} light={light} />
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'24px', marginBottom: showButton && buttonText ? '44px' : 0 }} className="res-grid-1">
            {visibleBlogs.map((blog) => <BCard key={blog.id} b={blog} />)}
          </div>
          {showButton && buttonText && (
            <div style={{ textAlign:'center' }}>
              <Link href={buttonUrl} style={sectionBtn(c, light ? 'light' : 'dark')}>
                {buttonText}
                {c.btn_show_arrow !== false && <ArrowRight />}
              </Link>
            </div>
          )}
        </>
      );
    }

    case 'image_text': return wrap(
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'72px', alignItems:'center' }} className="res-grid-1">
        {c.image_position !== 'right' && c.image && (
          <div style={{ borderRadius:'8px', overflow:'hidden', aspectRatio:'4/3' }}>
            <img src={toAbsoluteMediaUrl(c.image)} alt={c.heading||''} style={{ width:'100%',height:'100%',objectFit:'cover' }} />
          </div>
        )}
        <div>
          {c.subheading && <p style={{ color:'var(--primary)',fontSize:'12px',fontWeight:700,letterSpacing:'4px',textTransform:'uppercase',margin:'0 0 12px' }}>{c.subheading}</p>}
          {c.heading && <h2 style={{ fontSize:'clamp(1.8rem,3vw,2.8rem)',fontWeight:900,color:light?'#fff':'var(--ink)',margin:'0 0 18px',letterSpacing:'-0.5px',lineHeight:1.2 }}>{c.heading}</h2>}
          {c.body && <p style={{ color:light?'rgba(255,255,255,0.65)':'#64748b',fontSize:'16px',lineHeight:1.8,margin:'0 0 28px' }}>{c.body}</p>}
          {(c.button_text || c.btn_text) && <Link href={c.button_url||c.btn_url||'#'} style={sectionBtn(c, light ? 'light' : 'dark')}>{c.button_text || c.btn_text}{c.btn_show_arrow !== false && <ArrowRight />}</Link>}
        </div>
        {c.image_position === 'right' && c.image && (
          <div style={{ borderRadius:'8px', overflow:'hidden', aspectRatio:'4/3' }}>
            <img src={toAbsoluteMediaUrl(c.image)} alt={c.heading||''} style={{ width:'100%',height:'100%',objectFit:'cover' }} />
          </div>
        )}
      </div>
    );

    // ── CTA ─────────────────────────────────────────────
    case 'cta': return (
      <section style={{ padding:'80px 24px', background:c.background_color||bg||'var(--ink)', textAlign:'center', backgroundImage:bgI?`url(${bgI})`:'none', backgroundSize:'cover', position:'relative', overflow:'hidden' }}>
        {bgI && <div style={{ position:'absolute',inset:0,background:'rgba(0,0,0,0.55)' }} />}
        <div style={{ position:'absolute',inset:0,background:'radial-gradient(ellipse at 50% 50%,var(--primary-a08) 0%,transparent 70%)' }} />
        <div style={{ position:'relative',maxWidth:'700px',margin:'0 auto' }}>
          <p style={{ color:'var(--primary)',fontSize:'12px',fontWeight:700,letterSpacing:'4px',textTransform:'uppercase',margin:'0 0 14px' }}>Get Started</p>
          {c.heading && <h2 style={{ fontSize:'clamp(1.8rem,4vw,3rem)',fontWeight:900,color:'#fff',margin:'0 0 14px',letterSpacing:'-1px',lineHeight:1.15 }}>{c.heading}</h2>}
          {c.subheading && <p style={{ color:'rgba(255,255,255,0.6)',fontSize:'17px',margin:'0 0 38px',lineHeight:1.7 }}>{c.subheading}</p>}
          <div style={{ display:'flex',gap:'14px',justifyContent:'center',flexWrap:'wrap' }}>
            {(c.button_text || c.btn_text) && <Link href={c.button_url||c.btn_url||'/contact'} style={sectionBtn(c, 'light')}>{c.button_text || c.btn_text}{c.btn_show_arrow !== false && <ArrowRight />}</Link>}
            {c.button2_text && <Link href={c.button2_url||'/products'} style={B.outline}>{c.button2_text}</Link>}
          </div>
        </div>
      </section>
    );

    // ── VIDEO ───────────────────────────────────────────
    case 'video':
      return null;
    case 'faq': return wrap(<FAQSection c={c} light={light} />);

    // ── GALLERY ─────────────────────────────────────────
    case 'gallery': {
      const items = c.items || [];
      const cols  = c.columns || 3;
      return wrap(
        <>
<SHead badge={c.subheading} title={c.heading} light={light} />
          <div style={{ display:'grid', gridTemplateColumns:`repeat(${cols},1fr)`, gap:'12px' }}>
            {items.map((item,i) => (
              <div key={i} style={{ borderRadius:'8px',overflow:'hidden',aspectRatio:'4/3',background:'#e2e8f0' }}>
                {item.image && <img src={toAbsoluteMediaUrl(item.image)} alt={item.caption||''} style={{ width:'100%',height:'100%',objectFit:'cover' }} />}
              </div>
            ))}
          </div>
        </>
      );
    }

    // ── TEAM ────────────────────────────────────────────
    case 'team': {
      const items = c.items || [];
      return wrap(
        <>
<SHead badge={c.subheading} title={c.heading} light={light} />
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:'24px' }}>
            {items.map((m,i) => (
              <div key={i} style={{ background:light?'rgba(255,255,255,0.06)':'#f8fafc', border:light?'1px solid rgba(255,255,255,0.1)':'1px solid #e2e8f0', borderRadius:'8px', overflow:'hidden', textAlign:'center' }}>
                <div style={{ height:'220px',background:'#e2e8f0' }}>
                  {m.image ? <img src={toAbsoluteMediaUrl(m.image)} alt={m.name} style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : <div style={{ width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'64px' }}>👤</div>}
                </div>
                <div style={{ padding:'18px' }}>
                  <p style={{ fontWeight:700,color:light?'#fff':'var(--ink)',margin:'0 0 4px' }}>{m.name}</p>
                  <p style={{ color:'var(--primary)',fontSize:'13px',margin:0 }}>{m.role}</p>
                  {m.bio && <p style={{ color:light?'rgba(255,255,255,0.5)':'#64748b',fontSize:'13px',margin:'8px 0 0',lineHeight:1.6 }}>{m.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        </>
      );
    }

    // ── TESTIMONIALS (from page builder) ────────────────
    case 'testimonials': {
      const items = c.items || [];
      if (!items.length) return null;
      return wrap(<TestiSlider testimonials={items} light={light} />);
    }

    // ── TEXT ────────────────────────────────────────────
    case 'text': return wrap(
      <div style={{ maxWidth:'800px',margin:'0 auto',textAlign:'center' }}>
        {c.heading && <h2 style={{ fontSize:'clamp(1.8rem,3vw,2.8rem)',fontWeight:900,color:light?'#fff':'var(--ink)',margin:'0 0 20px' }}>{c.heading}</h2>}
        {c.body && <p style={{ color:light?'rgba(255,255,255,0.65)':'#64748b',fontSize:'16px',lineHeight:1.85 }}>{c.body}</p>}
      </div>
    );

    // ── HTML ─────────────────────────────────────────────
    case 'html': return wrap(<div dangerouslySetInnerHTML={{ __html:c.html||'' }} />);

    default: return null;
  }
}

// ═══════════════════════════════════════════════════════════
//  DEFAULT SECTIONS (when page builder has 0 sections)
//  — uses live API data: products, services, testimonials, blogs
// ═══════════════════════════════════════════════════════════
function ProductCategoryGrid() {
  return (
    <section style={{ padding:'88px 0', background:'#fff' }} className="mobile-section-pad">
      <Con>
        <SHead
          badge="Product Categories"
          title="Packaging and protection solutions from the presentation"
          sub="Megatex product lines for transportation, aquaculture, agriculture, storage, and bulk packaging."
        />
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'18px' }}>
          {PPT_PRODUCT_CATEGORIES.map((item) => (
            <div key={item} style={{ border:'1px solid #e2e8f0', borderRadius:'14px', padding:'22px 20px', background:'#f8fafc' }}>
              <div style={{ display:'flex', alignItems:'flex-start', gap:'10px' }}>
                <span style={{ marginTop:'2px', width:'20px', height:'20px', borderRadius:'999px', border:'2px solid var(--primary)', color:'var(--primary)', display:'inline-flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                  <Check />
                </span>
                <p style={{ margin:0, color:'#1f2937', fontWeight:600, lineHeight:1.5 }}>{item}</p>
              </div>
            </div>
          ))}
        </div>
      </Con>
    </section>
  );
}

function MegatexContactSection() {
  return (
    <section style={{ padding:'88px 0', background:'linear-gradient(135deg, #fff7ed 0%, #fffbeb 100%)' }} className="mobile-section-pad">
      <Con>
        <div style={{ maxWidth:'860px', margin:'0 auto', textAlign:'center' }}>
          <p style={{ color:'var(--primary)', fontSize:'12px', fontWeight:700, letterSpacing:'4px', textTransform:'uppercase', margin:'0 0 14px' }}>Enquiry</p>
          <h2 style={{ fontSize:'clamp(2rem,4vw,3.2rem)', fontWeight:900, color:'var(--ink)', margin:'0 0 18px', lineHeight:1.15 }}>Delivering excellence, reliability, and trust in every Megatex product.</h2>
          <p style={{ color:'#64748b', fontSize:'17px', lineHeight:1.8, margin:'0 auto 30px', maxWidth:'760px' }}>We are dedicated to high-quality PVC tarpaulin, agricultural HDPE products, and PP packaging and protection solutions for industrial, commercial, and agricultural applications.</p>
          <div style={{ display:'flex', gap:'14px', justifyContent:'center', flexWrap:'wrap', marginBottom:'18px' }}>
            <Link href="/contact" style={B.dark}>Contact Us <ArrowRight /></Link>
            <Link href="mailto:info@megatexindia.com" style={B.gold}>info@megatexindia.com</Link>
          </div>
          <p style={{ margin:0, color:'#334155', fontWeight:600 }}>Call: +91 9860067776</p>
        </div>
      </Con>
    </section>
  );
}

// ─── FAQ ────────────────────────────────────────────────────
function FAQSection({ c, light }) {
  const [open, setOpen] = useState(null);
  const items = c.items || [];
  return (
    <>
<SHead badge={c.subheading} title={c.heading} light={light} />
      <div style={{ maxWidth:'800px', margin:'0 auto', display:'flex', flexDirection:'column', gap:'8px' }}>
        {items.map((item,i) => (
          <div key={i} style={{ border:`1px solid ${light?'rgba(255,255,255,0.12)':'#e2e8f0'}`, borderRadius:'8px', overflow:'hidden' }}>
            <button onClick={()=>setOpen(open===i?null:i)}
              style={{ width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'16px 20px',background:open===i?'var(--primary)':(light?'rgba(255,255,255,0.05)':'#fff'),border:'none',cursor:'pointer',textAlign:'left',transition:'background .2s' }}>
              <span style={{ fontWeight:600,fontSize:'15px',color:open===i?'#fff':(light?'#fff':'var(--ink)') }}>{item.question}</span>
              <span style={{ fontSize:'20px',color:open===i?'#fff':'#94a3b8',flexShrink:0,marginLeft:'12px',transition:'transform .2s',transform:open===i?'rotate(45deg)':'none' }}>+</span>
            </button>
            {open===i && (
              <div style={{ padding:'14px 20px 18px',background:light?'rgba(255,255,255,0.03)':'#fafafa' }}>
                <p style={{ color:light?'rgba(255,255,255,0.6)':'#64748b',fontSize:'14.5px',lineHeight:1.75,margin:0 }}>{item.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

// ─── TESTIMONIAL SLIDER ──────────────────────────────────────
function TestiSlider({ testimonials, light }) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const t = setInterval(()=>setCur(c=>(c+1)%testimonials.length),5000);
    return ()=>clearInterval(t);
  },[testimonials.length]);
  const t = testimonials[cur];
  return (
    <div style={{ maxWidth:'760px',margin:'0 auto',textAlign:'center' }}>
      <div style={{ background:light?'rgba(255,255,255,0.07)':'#fff',borderRadius:'12px',padding:'44px 52px',boxShadow:light?'none':'0 8px 40px rgba(0,0,0,0.08)',border:`1px solid ${light?'rgba(255,255,255,0.1)':'#e2e8f0'}` }}>
        <div style={{ display:'flex',justifyContent:'center',gap:'4px',marginBottom:'22px' }}>
          {[1,2,3,4,5].map(n=><Star key={n} on={n<=(t.rating||5)} />)}
        </div>
        <p style={{ fontSize:'17px',lineHeight:1.8,color:light?'rgba(255,255,255,0.8)':'#374151',margin:'0 0 28px',fontStyle:'italic' }}>&ldquo;{t.message}&rdquo;</p>
        <div style={{ display:'flex',alignItems:'center',gap:'14px',justifyContent:'center' }}>
          {t.avatar
            ? <img src={toAbsoluteMediaUrl(t.avatar)} alt={t.client_name} style={{ width:'52px',height:'52px',borderRadius:'50%',objectFit:'cover',border:'3px solid var(--primary)' }} />
            : <div style={{ width:'52px',height:'52px',borderRadius:'50%',background:'var(--primary)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'20px',fontWeight:800,color:'#fff' }}>{t.client_name?.[0]}</div>
          }
          <div style={{ textAlign:'left' }}>
            <p style={{ fontWeight:800,color:light?'#fff':'var(--ink)',margin:0,fontSize:'15px' }}>{t.client_name}</p>
            <p style={{ color:light?'rgba(255,255,255,0.5)':'#64748b',margin:0,fontSize:'13px' }}>{t.designation}{t.company?`, ${t.company}`:''}</p>
          </div>
        </div>
      </div>
      <div style={{ display:'flex',justifyContent:'center',gap:'8px',marginTop:'22px' }}>
        {testimonials.map((_,i)=>(
          <button key={i} onClick={()=>setCur(i)} style={{ width:i===cur?'26px':'8px',height:'8px',borderRadius:'4px',border:'none',background:i===cur?'var(--primary)':'#cbd5e1',cursor:'pointer',transition:'all .3s',padding:0 }} />
        ))}
      </div>
    </div>
  );
}

function PCard({ p }) {
  const [h, setH] = useState(false);
  const img = p.featured_image || p.images?.[0]?.image_url;
  return (
    <Link href={`/products/${p.slug}`} style={{ textDecoration:'none' }} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}>
      <div style={{ background:'#fff', borderRadius:'8px', overflow:'hidden', border:'1px solid #e2e8f0', transition:'all .3s', transform:h?'translateY(-4px)':'none', boxShadow:h?'0 20px 40px rgba(0,0,0,0.12)':'0 2px 8px rgba(0,0,0,0.04)' }}>
        <div style={{ height:'200px', background:'#f1f5f9', overflow:'hidden' }}>
          {img ? <img src={toAbsoluteMediaUrl(img)} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform .4s', transform:h?'scale(1.05)':'scale(1)' }} />
               : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'48px', color:'#cbd5e1' }}>📦</div>}
        </div>
        <div style={{ padding:'18px' }}>
          {p.category_name && <p style={{ fontSize:'11px', fontWeight:700, color:'var(--primary)', textTransform:'uppercase', letterSpacing:'1.5px', margin:'0 0 6px' }}>{p.category_name}</p>}
          <h3 style={{ fontWeight:700, fontSize:'16px', color:'var(--ink)', margin:'0 0 8px', lineHeight:1.3 }}>{p.name}</h3>
          {p.short_desc && <p style={{ color:'#64748b', fontSize:'13.5px', margin:'0 0 14px', lineHeight:1.6, overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>{p.short_desc}</p>}
          <span style={{ fontSize:'13px', fontWeight:700, color:h?'var(--primary)':'var(--ink)', display:'flex', alignItems:'center', gap:'6px', transition:'color .2s' }}>View Details <ArrowRight /></span>
        </div>
      </div>
    </Link>
  );
}

function BCard({ b }) {
  const [h, setH] = useState(false);
  return (
    <Link href={`/blog/${b.slug}`} style={{ textDecoration:'none' }} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}>
      <div style={{ background:'#fff', borderRadius:'8px', overflow:'hidden', border:'1px solid #e2e8f0', transition:'all .3s', transform:h?'translateY(-4px)':'none', boxShadow:h?'0 20px 40px rgba(0,0,0,0.12)':'0 2px 8px rgba(0,0,0,0.04)' }}>
        <div style={{ height:'190px', background:'#f1f5f9', overflow:'hidden' }}>
          {b.featured_image ? <img src={toAbsoluteMediaUrl(b.featured_image)} alt={b.title} style={{ width:'100%', height:'100%', objectFit:'cover', transition:'transform .4s', transform:h?'scale(1.05)':'scale(1)' }} />
                           : <div style={{ width:'100%', height:'100%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'48px', background:'linear-gradient(135deg,#e2e8f0,#cbd5e1)' }}>📰</div>}
        </div>
        <div style={{ padding:'20px' }}>
          <p style={{ fontSize:'12px', color:'#94a3b8', margin:'0 0 8px' }}>{b.published_at ? new Date(b.published_at).toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' }) : ''}</p>
          <h3 style={{ fontWeight:700, fontSize:'16px', color:'var(--ink)', margin:'0 0 10px', lineHeight:1.4, overflow:'hidden', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical' }}>{b.title}</h3>
          <span style={{ fontSize:'13px', fontWeight:700, color:h?'var(--primary)':'var(--ink)', display:'flex', alignItems:'center', gap:'6px', transition:'color .2s' }}>Read More <ArrowRight /></span>
        </div>
      </div>
    </Link>
  );
}

