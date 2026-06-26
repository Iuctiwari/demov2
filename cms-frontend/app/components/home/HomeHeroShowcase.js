'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toAbsoluteMediaUrl } from '../../../lib/runtime-url';

const ArrowRight = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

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

function clampSlideHeightPercent(value) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return 70;
  return Math.max(30, Math.min(100, parsed));
}

function toCssBackgroundUrl(url) {
  const value = String(url || '').trim();
  if (!value) return '';
  return `url("${encodeURI(value)}")`;
}

function getCategoryDestination(item) {
  const raw = item?.category_slug || item?.category || item?.category_name || item?.categoryName || item?.category_url || item?.categoryUrl;
  if (!raw) return null;
  const value = String(raw).trim();
  if (!value) return null;
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) return value;
  return `/products?category=${encodeURIComponent(value)}`;
}

function getPrimaryLink(item, fallback = null) {
  return getCategoryDestination(item) || item?.button_url || item?.btn1_url || item?.btn_url || item?.buttonUrl || fallback;
}

function getSecondaryLink(item, fallback = null) {
  return item?.btn2_url || item?.button2_url || item?.btn2Url || fallback;
}

export default function HomeHeroShowcase({ heroSec, sliders }) {
  const [cur, setCur] = useState(0);
  const [fade, setFade] = useState(true);
  const hasSliders = sliders?.length > 0;
  const hasHeroSec = !!heroSec?.content;
  const heroContent = heroSec?.content || {};
  const pageBuilderSlides = Array.isArray(heroContent.slider_images)
    ? heroContent.slider_images
        .filter((item) => item?.image)
        .sort((a, b) => (Number(a?.sort_order) || 0) - (Number(b?.sort_order) || 0))
    : [];
  const usePageBuilderSlider = hasHeroSec && heroContent.display_mode === 'slider' && pageBuilderSlides.length > 0;

  useEffect(() => {
    if (usePageBuilderSlider) {
      const t = setInterval(() => {
        setFade(false);
        setTimeout(() => { setCur((c) => (c + 1) % pageBuilderSlides.length); setFade(true); }, 300);
      }, 5500);
      return () => clearInterval(t);
    }

    if (!hasSliders || hasHeroSec) return;
    const t = setInterval(() => {
      setFade(false);
      setTimeout(() => { setCur((c) => (c + 1) % sliders.length); setFade(true); }, 300);
    }, 5500);
    return () => clearInterval(t);
  }, [hasHeroSec, hasSliders, sliders, usePageBuilderSlider, pageBuilderSlides]);

  useEffect(() => {
    if (cur >= pageBuilderSlides.length && pageBuilderSlides.length > 0) {
      setCur(0);
    }
  }, [cur, pageBuilderSlides.length]);

  const router = useRouter();
  const handleBannerClick = (event, href) => {
    if (!href) return;
    if (event.target.closest('a')) return;
    router.push(href);
  };

  if (usePageBuilderSlider) {
    const c = heroContent;
    const slide = pageBuilderSlides[cur] || pageBuilderSlides[0];
    const bgImg = toAbsoluteMediaUrl(slide?.image || '');
    const accentColors = [c.accent_color || '#2249B8', c.accent_color_2 || c.accent_color || '#11244c'];
    const align = c.text_alignment || c.text_align || c.align || 'left';
    const overlayOpacity = Math.max(0, Math.min(100, Number(c.overlay || 55))) / 100;
    const minHeight = `${clampSlideHeightPercent(slide?.height_percent)}vh`;
    const primaryStyle = {
      display:'inline-flex', alignItems:'center', gap:'10px', padding:c.btn1_padding || '14px 28px', borderRadius:c.btn1_radius || '14px',
      background:c.btn1_bg_color || '#2249B8', color:c.btn1_text_color || '#fff', textDecoration:'none', fontWeight:600,
      border:`2px solid ${c.btn1_bg_color || '#2249B8'}`, boxShadow:`0 12px 24px ${(c.btn1_bg_color || '#2249B8')}2E`
    };
    const secondaryStyle = {
      display:'inline-flex', alignItems:'center', gap:'10px', padding:c.btn2_padding || '14px 28px', borderRadius:c.btn2_radius || '14px',
      background:'#fff', color:c.btn2_text_color || '#2249B8', textDecoration:'none', fontWeight:600,
      border:'2px solid #d9e3f6'
    };
    const heroHref = getPrimaryLink(slide, getPrimaryLink(c, '/'));

    return (
      <>
        <section className="hero-showcase hero-showcase--page-slider">
          <div className="hero-showcase__wrap">
            <div className="hero-showcase__slider-panel" style={{ minHeight, cursor: heroHref ? 'pointer' : undefined }} onClick={(e) => heroHref && handleBannerClick(e, heroHref)}>
              {bgImg && <div className="hero-showcase__slider-bg" style={{ backgroundImage:toCssBackgroundUrl(bgImg), opacity:fade ? 1 : 0, transition:'opacity .3s ease' }} />}
              <div className="hero-showcase__slider-overlay" style={{ background:`linear-gradient(90deg, rgba(15,23,42,${overlayOpacity.toFixed(2)}) 0%, rgba(15,23,42,0.28) 48%, rgba(15,23,42,0.08) 100%)` }} />

              <div className="hero-showcase__slider-copy" style={align === 'center' ? { textAlign:'center', margin:'0 auto' } : align === 'right' ? { marginLeft:'auto', textAlign:'right' } : undefined}>
                {c.subheading && <p className="hero-showcase__eyebrow" style={{ color:c.subheading_color || '#cbd5e1' }}>{c.subheading}</p>}
                {c.heading && <h1 className="hero-showcase__title" style={{ color:c.heading_color || '#ffffff' }}>{renderMultiAccentHeading(c.heading, accentColors)}</h1>}
                {c.paragraph && <p className="hero-showcase__text" style={{ color:c.paragraph_color || '#e2e8f0' }}>{c.paragraph}</p>}
                <div className="hero-showcase__actions" style={align === 'center' ? { justifyContent:'center' } : align === 'right' ? { justifyContent:'flex-end' } : undefined}>
                  {c.btn1_text && <Link href={getPrimaryLink(c, '/')} style={primaryStyle}>{c.btn1_text}{c.btn1_show_arrow && <ArrowRight />}</Link>}
                  {c.btn2_text && <Link href={getSecondaryLink(c, '/')} style={secondaryStyle}>{c.btn2_text}{c.btn2_show_arrow && <ArrowRight />}</Link>}
                </div>
              </div>
            </div>
          </div>
          <style jsx>{`
            .hero-showcase { position:relative; overflow:hidden; margin:0; padding:0; }
            .hero-showcase__wrap { width:100%; margin:0; padding:0; }
            .hero-showcase__slider-panel { position:relative; overflow:hidden; background:#0f172a; }
            .hero-showcase__slider-bg { position:absolute; inset:0; background-size:cover; background-position:center; }
            .hero-showcase__slider-overlay { position:absolute; inset:0; }
            .hero-showcase__slider-copy { position:relative; z-index:2; max-width:620px; padding:54px 56px 60px; min-height:inherit; display:flex; flex-direction:column; justify-content:center; }
            .hero-showcase__eyebrow { margin:0 0 18px; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; }
            .hero-showcase__title { margin:0 0 18px; font-size:clamp(2.8rem,5vw,4.5rem); line-height:1.02; letter-spacing:-.045em; font-weight:800; }
            .hero-showcase__text { margin:0 0 28px; font-size:17px; line-height:1.65; max-width:540px; }
            .hero-showcase__actions { display:flex; gap:14px; flex-wrap:wrap; }
            @media (max-width: 1024px) {
              .hero-showcase__slider-copy { padding:46px 28px 34px; max-width:none; }
            }
            @media (max-width: 767px) {
              .hero-showcase__slider-copy { padding:36px 22px 28px; }
              .hero-showcase__title { font-size:clamp(2.2rem,11vw,3.3rem); }
              .hero-showcase__text { font-size:16px; }
              .hero-showcase__arrow { display:none !important; }
              .hero-showcase__dots { bottom:12px !important; }
            }
          `}</style>
        </section>
        {pageBuilderSlides.length > 1 && (
          <>
            <div className="hero-showcase__dots" style={{ position:'absolute', bottom:'18px', left:'50%', transform:'translateX(-50%)', display:'flex', gap:'8px', zIndex:10 }}>
              {pageBuilderSlides.map((_,i) => <button key={i} onClick={()=>setCur(i)} style={{ width:i===cur?'28px':'8px', height:'8px', borderRadius:'4px', border:'none', background:i===cur?'#2249B8':'rgba(34,73,184,0.22)', cursor:'pointer', transition:'all .3s', padding:0 }} />)}
            </div>
          </>
        )}
      </>
    );
  }

  if (hasHeroSec) {
    const c = heroSec.content;
    const bgImg = toAbsoluteMediaUrl(
      c.background_image ||
      c.background_image_url ||
      c.bg_image ||
      c.banner_image ||
      heroSec.background_image ||
      heroSec.background_image_url ||
      ''
    );
    const fgImg = toAbsoluteMediaUrl(c.foreground_image || c.image || '');
    const accentColors = [c.accent_color || '#2249B8', c.accent_color_2 || c.accent_color || '#11244c'];
    const align = c.text_alignment || c.text_align || c.align || 'left';
    const primaryStyle = {
      display:'inline-flex', alignItems:'center', gap:'10px', padding:c.btn1_padding || '14px 28px', borderRadius:c.btn1_radius || '14px',
      background:c.btn1_bg_color || '#2249B8', color:c.btn1_text_color || '#fff', textDecoration:'none', fontWeight:600,
      border:`2px solid ${c.btn1_bg_color || '#2249B8'}`, boxShadow:`0 12px 24px ${(c.btn1_bg_color || '#2249B8')}2E`
    };
    const secondaryStyle = {
      display:'inline-flex', alignItems:'center', gap:'10px', padding:c.btn2_padding || '14px 28px', borderRadius:c.btn2_radius || '14px',
      background:'#fff', color:c.btn2_text_color || '#2249B8', textDecoration:'none', fontWeight:600,
      border:'2px solid #d9e3f6'
    };
    const heroHref = getCategoryDestination(c);

    return (
      <section className="hero-showcase">
        <div className="hero-showcase__wrap">
          <div className="hero-showcase__panel" style={{ cursor: heroHref ? 'pointer' : undefined }} onClick={(e) => heroHref && handleBannerClick(e, heroHref)}>
            {bgImg && <div className="hero-showcase__image-bg" style={{ backgroundImage:toCssBackgroundUrl(bgImg) }} />}
            <div className="hero-showcase__image-overlay" />
            <div className="hero-showcase__copy" style={align === 'center' ? { textAlign:'center', margin:'0 auto' } : align === 'right' ? { marginLeft:'auto', textAlign:'right' } : undefined}>
              {c.subheading && <p className="hero-showcase__eyebrow" style={{ color:c.subheading_color || c.accent_color || '#2249B8' }}>{c.subheading}</p>}
              {c.heading && <h1 className="hero-showcase__title" style={{ color:c.heading_color || '#0f172a' }}>{renderMultiAccentHeading(c.heading, accentColors)}</h1>}
              {c.paragraph && <p className="hero-showcase__text" style={{ color:c.paragraph_color || '#475569' }}>{c.paragraph}</p>}
              <div className="hero-showcase__actions" style={align === 'center' ? { justifyContent:'center' } : align === 'right' ? { justifyContent:'flex-end' } : undefined}>
                {c.btn1_text && <Link href={getPrimaryLink(c, '/')} style={primaryStyle}>{c.btn1_text}{c.btn1_show_arrow && <ArrowRight />}</Link>}
                {c.btn2_text && <Link href={getSecondaryLink(c, '/')} style={secondaryStyle}>{c.btn2_text}{c.btn2_show_arrow && <ArrowRight />}</Link>}
              </div>
            </div>

            {fgImg && <img src={fgImg} alt="" className="hero-showcase__fg" />}
          </div>
        </div>
        <style jsx>{`
          .hero-showcase { position:relative; overflow:hidden; margin:0; padding:0; }
          .hero-showcase__wrap { width:100%; margin:0; padding:0; }
          .hero-showcase__panel { position:relative; min-height:560px; overflow:hidden; }
          .hero-showcase__copy { position:relative; max-width:620px; padding:54px 56px 60px; display:flex; flex-direction:column; justify-content:center; }
          .hero-showcase__copy > * { position:relative; }
          .hero-showcase__eyebrow { margin:0 0 18px; color:#2249B8; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; }
          .hero-showcase__title { margin:0 0 18px; color:#0f172a; font-size:clamp(2.8rem,5vw,4.5rem); line-height:1.02; letter-spacing:-.045em; font-weight:800; }
          .hero-showcase__text { margin:0 0 28px; color:#475569; font-size:17px; line-height:1.65; max-width:540px; }
          .hero-showcase__actions { display:flex; gap:14px; flex-wrap:wrap; }
          .hero-showcase__image-bg { position:absolute; inset:0; background-size:cover; background-position:center; }
          .hero-showcase__image-overlay { position:absolute; inset:0; background:linear-gradient(90deg, rgba(15,23,42,.72) 0%, rgba(15,23,42,.45) 38%, rgba(15,23,42,.16) 100%); }
          .hero-showcase__fg { position:absolute; inset:8% 6% 0 12%; width:auto; height:78%; max-width:82%; object-fit:contain; filter:drop-shadow(0 18px 36px rgba(0,0,0,.16)); }
          @media (max-width: 1024px) {
            .hero-showcase__copy { padding:46px 28px 34px; max-width:none; }
          }
          @media (max-width: 767px) {
            .hero-showcase__copy { padding:36px 22px 28px; }
            .hero-showcase__title { font-size:clamp(2.2rem,11vw,3.3rem); }
            .hero-showcase__text { font-size:16px; }
          }
        `}</style>
      </section>
    );
  }

  if (hasSliders) {
    const slide = sliders[cur];
    const slideBg = toAbsoluteMediaUrl(slide?.image || '');
    const slideHref = getPrimaryLink(slide);
    return (
      <>
        <section className="hero-showcase">
          <div className="hero-showcase__wrap">
            <div className="hero-showcase__panel" style={{ cursor: slideHref ? 'pointer' : undefined }} onClick={(e) => slideHref && handleBannerClick(e, slideHref)}>
              {slideBg && <div className="hero-showcase__image-bg" style={{ backgroundImage:toCssBackgroundUrl(slideBg), opacity:fade ? 1 : 0, transition:'opacity .3s' }} />}
              <div className="hero-showcase__image-overlay" />
              <div className="hero-showcase__copy">
                <p className="hero-showcase__eyebrow">Welcome</p>
                {slide.title && <h1 className="hero-showcase__title">{slide.title}</h1>}
                {slide.subtitle && <p className="hero-showcase__text">{slide.subtitle}</p>}
                <div className="hero-showcase__actions">
                  {slide.button_text && <Link href={getPrimaryLink(slide, '/')} style={{ display:'inline-flex', alignItems:'center', gap:'10px', padding:'14px 28px', borderRadius:'14px', background:'#2249B8', color:'#fff', textDecoration:'none', fontWeight:600, border:'2px solid #2249B8', boxShadow:'0 12px 24px rgba(34,73,184,.18)' }}>{slide.button_text}<ArrowRight /></Link>}
                  <Link href="/contact" style={{ display:'inline-flex', alignItems:'center', gap:'10px', padding:'14px 28px', borderRadius:'14px', background:'#fff', color:'#2249B8', textDecoration:'none', fontWeight:600, border:'2px solid #d9e3f6' }}>Get a Quote</Link>
                </div>
              </div>
            </div>
          </div>
          <style jsx>{`
            .hero-showcase { position:relative; overflow:hidden; margin:0; padding:0; }
            .hero-showcase__wrap { width:100%; margin:0; padding:0; }
            .hero-showcase__panel { position:relative; min-height:560px; overflow:hidden; }
            .hero-showcase__copy { position:relative; max-width:620px; padding:54px 56px 60px; display:flex; flex-direction:column; justify-content:center; }
            .hero-showcase__copy > * { position:relative; }
            .hero-showcase__eyebrow { margin:0 0 18px; color:#2249B8; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; }
            .hero-showcase__title { margin:0 0 18px; color:#0f172a; font-size:clamp(2.8rem,5vw,4.5rem); line-height:1.02; letter-spacing:-.045em; font-weight:800; }
            .hero-showcase__text { margin:0 0 28px; color:#475569; font-size:17px; line-height:1.65; max-width:540px; }
            .hero-showcase__actions { display:flex; gap:14px; flex-wrap:wrap; }
            .hero-showcase__image-bg { position:absolute; inset:0; background-size:cover; background-position:center; }
            .hero-showcase__image-overlay { position:absolute; inset:0; background:linear-gradient(90deg, rgba(15,23,42,.72) 0%, rgba(15,23,42,.45) 38%, rgba(15,23,42,.16) 100%); }
            @media (max-width: 1024px) {
              .hero-showcase__copy { padding:46px 28px 34px; max-width:none; }
            }
            @media (max-width: 767px) {
              .hero-showcase__copy { padding:36px 22px 28px; }
              .hero-showcase__title { font-size:clamp(2.2rem,11vw,3.3rem); }
              .hero-showcase__text { font-size:16px; }
              .hero-showcase__arrow { display:none !important; }
              .hero-showcase__dots { bottom:12px !important; }
            }
          `}</style>
        </section>
        {sliders.length > 1 && (
          <>
            <div className="hero-showcase__dots" style={{ position:'absolute', bottom:'18px', left:'50%', transform:'translateX(-50%)', display:'flex', gap:'8px', zIndex:10 }}>
              {sliders.map((_,i) => <button key={i} onClick={()=>setCur(i)} style={{ width:i===cur?'28px':'8px', height:'8px', borderRadius:'4px', border:'none', background:i===cur?'#2249B8':'rgba(34,73,184,0.22)', cursor:'pointer', transition:'all .3s', padding:0 }} />)}
            </div>
          </>
        )}
      </>
    );
  }

  return (
    <section className="hero-showcase">
      <div className="hero-showcase__wrap">
        <div className="hero-showcase__panel">
          <div className="hero-showcase__image-overlay" />
          <div className="hero-showcase__copy">
            <p className="hero-showcase__eyebrow">Welcome To Megatex</p>
            <h1 className="hero-showcase__title">Protective fabrics and industrial packaging built for demanding applications.</h1>
            <p className="hero-showcase__text">Megatex Protective Fabrics Pvt. Ltd. is a leading manufacturer of Polypropylene FIBC Bags, PVC Tarpaulins, and HDPE Tarpaulin solutions based in Indapur, Pune, Maharashtra, serving industrial, commercial, and agricultural sectors with durable and cost-effective products.</p>
            <div className="hero-showcase__actions">
              <Link href="/products" style={{ display:'inline-flex', alignItems:'center', gap:'10px', padding:'14px 28px', borderRadius:'14px', background:'#2249B8', color:'#fff', textDecoration:'none', fontWeight:600, border:'2px solid #2249B8', boxShadow:'0 12px 24px rgba(34,73,184,.18)' }}>Explore Products <ArrowRight /></Link>
              <Link href="/contact" style={{ display:'inline-flex', alignItems:'center', gap:'10px', padding:'14px 28px', borderRadius:'14px', background:'#fff', color:'#2249B8', textDecoration:'none', fontWeight:600, border:'2px solid #d9e3f6' }}>Get Factory Direct Price</Link>
            </div>
          </div>
        </div>
      </div>
      <style jsx>{`
        .hero-showcase { position:relative; overflow:hidden; margin:0; padding:0; }
        .hero-showcase__wrap { width:100%; margin:0; padding:0; }
        .hero-showcase__panel { position:relative; min-height:560px; overflow:hidden; background:linear-gradient(135deg, #dbe7f8 0%, #f8fbff 100%); }
        .hero-showcase__copy { position:relative; max-width:620px; padding:54px 56px 60px; display:flex; flex-direction:column; justify-content:center; }
        .hero-showcase__copy > * { position:relative; }
        .hero-showcase__eyebrow { margin:0 0 18px; color:#2249B8; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; }
        .hero-showcase__title { margin:0 0 18px; color:#0f172a; font-size:clamp(2.8rem,5vw,4.5rem); line-height:1.02; letter-spacing:-.045em; font-weight:800; }
        .hero-showcase__text { margin:0 0 28px; color:#475569; font-size:17px; line-height:1.65; max-width:540px; }
        .hero-showcase__actions { display:flex; gap:14px; flex-wrap:wrap; }
        .hero-showcase__image-overlay { position:absolute; inset:0; background:linear-gradient(90deg, rgba(15,23,42,.22) 0%, rgba(15,23,42,.08) 100%); }
        @media (max-width: 1024px) { .hero-showcase__copy { padding:46px 28px 34px; max-width:none; } }
        @media (max-width: 767px) { .hero-showcase__copy { padding:36px 22px 28px; } .hero-showcase__title { font-size:clamp(2.2rem,11vw,3.3rem); } .hero-showcase__text { font-size:16px; } .hero-showcase__arrow { display:none !important; } .hero-showcase__dots { bottom:12px !important; } }
      `}</style>
    </section>
  );
}
