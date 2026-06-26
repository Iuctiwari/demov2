'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import API from '../../lib/api';
import { toAbsoluteMediaUrl } from '../../lib/runtime-url';

const IMG = (url) => toAbsoluteMediaUrl(url);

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

function getSectionBtnStyle(content = {}, fallback = 'dark') {
  const style = content.btn_style || (fallback === 'light' ? 'primary' : 'solid');
  const bg = content.btn_bg_color || (fallback === 'light' ? '#2563eb' : '#0f172a');
  const txt = content.btn_text_color || '#ffffff';
  const radius = content.btn_radius || '10px';
  const padding = content.btn_padding || '12px 28px';
  const fontSize = content.btn_font_size || '15px';
  const shadow = content.btn_shadow !== false;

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

// ─── Individual Section Components ───────────────────────

function HeroSection({ content }) {
  // Fix image paths to use API
  const bgImg = IMG(
    content.bg_image ||
    content.background_image ||
    content.background_image_url ||
    content.banner_image ||
    ''
  );
  const fgImg = IMG(content.foreground_image || content.image || '');
  const bgColor = content.bg_color || content.background_color || '#141414';
  const textColor = content.text_color || '#ffffff';
  const accentColor = content.accent_color || '#f59e0b';
  const height = content.height || '100vh';
  const overlay = (content.overlay || content.overlay_opacity || content.overlay_darkness || 60) / 100;
  const align = content.align || content.text_alignment || content.text_align || 'left';
  
  // Typography settings
  const headingFont = content.heading_font || 'Poppins';
  const headingSizeMap = { small: '2.5rem', medium: '4rem', large: '6rem', xlarge: '8rem' };
  const headingSize = headingSizeMap[content.heading_size] || 'clamp(3rem, 7vw, 6rem)';
  const fontWeight = content.font_weight || '800';
  const letterSpacing = content.letter_spacing || '-2px';
  const lineHeight = content.line_height || '1.05';
  const paragraphSize = content.paragraph_size || '18px';
  const subheadingSize = content.subheading_size || '13px';

  // Parse heading to highlight accent words
  const headingParts = content.heading ? content.heading.split(/\[([^\]]+)\]/) : [];

  const containerStyle = {
    maxWidth:'850px',
    ...(align==='center'?{margin:'0 auto',textAlign:'center'}:align==='right'?{marginLeft:'auto',textAlign:'right'}:{marginRight:'auto'})
  };
  
  // Build button styles
  const getBtnStyle = (btnNum) => {
    const prefix = `btn${btnNum}_`;
    const style = content[`${prefix}style`] || (btnNum === 1 ? 'primary' : 'outline');
    const bg = content[`${prefix}bg_color`] || (btnNum === 1 ? '#ef4444' : '#3b82f6');
    const textCol = content[`${prefix}text_color`] || '#ffffff';
    const radius = content[`${prefix}radius`] || '30px';
    const padding = content[`${prefix}padding`] || '14px 32px';
    const fontSize = content[`${prefix}font_size`] || '15px';
    const shadow = content[`${prefix}shadow`] ?? (btnNum === 1);
    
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
        background: `linear-gradient(90deg, rgba(0,0,0,${Math.max(overlay, 0.7)}) 0%, rgba(0,0,0,${overlay * 0.6}) 50%, rgba(0,0,0,${overlay * 0.3}) 100%)` 
      }} />
      
      {/* Content Container */}
      <div style={{ maxWidth:'1280px', margin:'0 auto', padding:'120px 24px', position:'relative', zIndex:2, width:'100%' }} className="mobile-section-pad">
        <div style={containerStyle}>
          {/* Subheading */}
          {content.subheading && (
            <p style={{ 
              color: content.accent_color || '#3b82f6', 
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
              <span style={{ width:'40px', height:'2px', background: content.accent_color || '#3b82f6' }} />
              {content.subheading}
            </p>
          )}
          
          {/* Main Heading with Accent */}
          {content.heading && (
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
                content.heading
              )}
            </h1>
          )}
          
          {/* Paragraph */}
          {content.paragraph && (
            <p style={{ 
              color: content.paragraph_color || 'rgba(255,255,255,0.85)', 
              fontSize: paragraphSize, 
              margin:'0 0 40px', 
              lineHeight:1.8, 
              maxWidth:'560px',
              ...(align==='center'?{margin:'0 auto 40px'}:{})
            }}>
              {content.paragraph}
            </p>
          )}
          
          {/* Buttons */}
          <div style={{ 
            display:'flex', 
            gap:'16px', 
            flexWrap:'wrap', 
            justifyContent:align==='center'?'center':align==='right'?'flex-end':'flex-start' 
          }}>
            {content.btn1_text && (
              <Link href={content.btn1_url || content.button_url || '#'} style={getBtnStyle(1)}>
                {content.btn1_text}
                {content.btn1_show_arrow && <ArrowIcon />}
              </Link>
            )}
            {content.btn2_text && (
              <Link href={content.btn2_url || '#'} style={getBtnStyle(2)}>
                {content.btn2_text}
                {content.btn2_show_arrow && <ArrowIcon />}
              </Link>
            )}
          </div>
        </div>
      </div>
      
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

const ArrowIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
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
    value: '5000+',
    label: 'MT Annual Production',
    description: 'High-quality Output',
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
    label: 'Waterproof',
    description: 'Performance',
    color: '#10b981',
    icon: 'shield'
  }
];

function FrontendStatIcon({ kind }) {
  const common = { width:'24', height:'24', viewBox:'0 0 24 24', fill:'none', stroke:'#ffffff', strokeWidth:'2', strokeLinecap:'round', strokeLinejoin:'round' };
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

function FrontendStatsStrip() {
  return (
    <div className="mt-12">
      <div className="rounded-[34px] border border-slate-200 bg-white px-7 py-8 shadow-[0_26px_60px_rgba(15,23,42,0.10)]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 xl:gap-10">
        {FRONTEND_PROJECT_STATS.map((item) => (
          <div key={item.label} className="flex items-center gap-4 min-w-0">
            <div className="flex h-[76px] w-[76px] flex-shrink-0 items-center justify-center rounded-full shadow-sm" style={{ backgroundColor: item.color }}>
              <FrontendStatIcon kind={item.icon} />
            </div>
            <div className="min-w-0">
              <p className="text-[clamp(2.1rem,4vw,2.75rem)] font-extrabold leading-none tracking-[-0.05em]" style={{ color: item.color }}>
                {item.value}
              </p>
              <h3 className="mt-2 text-[16px] font-bold leading-tight text-slate-900">
                {item.label}
              </h3>
              <p className="mt-1 text-[14px] leading-6 text-slate-500">
                {item.description}
              </p>
            </div>
          </div>
        ))}
        </div>
      </div>
    </div>
  );
}

function AboutSection({ content }) {
  const paragraph = content.paragraph || content.body || content.content || '';
  const points = Array.isArray(content.points)
    ? content.points.filter(Boolean)
    : String(content.points_text || content.checklist_points || '')
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean);
  const imageUrl = IMG(content.image || content.image_url || content.about_image || '');
  const buttonText = content.btn_text || content.button_text || '';
  const buttonUrl = content.btn_url || content.button_url || '#';
  const showButton = (content.show_btn !== false) || !!buttonText;
  const badge = content.badge || content.subheading || '';
  const checkColor = content.check_color || '#0f65b9';
  const imgLeft = true;

  return (
    <section className="py-20 bg-white mobile-section-pad">
      <style jsx global>{`
        @keyframes aboutImageFloatIn {
          0% { opacity: 0; transform: translateX(-28px) scale(0.98); }
          100% { opacity: 1; transform: translateX(0) scale(1); }
        }
      `}</style>
      <div className="container-custom">
        <div className={`flex flex-col ${imgLeft ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-14`}>
          <div className="flex-1">
            {badge && (
              <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-2">{badge}</p>
            )}
            {content.heading && (
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-5 leading-tight">{content.heading}</h2>
            )}
            {paragraph && (
              <p className="text-gray-600 leading-relaxed text-base mb-6 whitespace-pre-line">{paragraph}</p>
            )}
            {points.length > 0 && (
              <div className="space-y-3 mb-6">
                {points.map((point, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <span
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0"
                      style={{ borderColor: checkColor, color: checkColor }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <span className="text-slate-700 leading-relaxed">{point}</span>
                  </div>
                ))}
              </div>
            )}
            {showButton && buttonText && (
              <Link href={buttonUrl}
                style={getSectionBtnStyle(content, 'dark')}>
                {buttonText} {content.btn_show_arrow !== false ? '→' : ''}
              </Link>
            )}
          </div>
          {imageUrl && (
            <div className="flex-1">
              <img src={imageUrl} alt={content.heading} className="w-full rounded-2xl shadow-xl object-cover max-h-96" style={{ animation: 'aboutImageFloatIn 900ms ease-out both' }} />
            </div>
          )}
        </div>
        <FrontendStatsStrip />
      </div>
    </section>
  );
}
function TextSection({ content }) {
  const alignClass = content.align === 'center' ? 'text-center mx-auto' : content.align === 'right' ? 'text-right ml-auto' : '';
  return (
    <section className="py-16 bg-white">
      <div className="container-custom">
        {content.heading && (
          <h2 className={`text-3xl font-bold text-gray-900 mb-6 ${content.align === 'center' ? 'text-center' : ''}`}>{content.heading}</h2>
        )}
        <div
          className={`prose prose-lg max-w-none text-gray-600 ${alignClass}`}
          style={{ maxWidth: content.max_width || '800px' }}
          dangerouslySetInnerHTML={{ __html: content.content || '' }}
        />
      </div>
    </section>
  );
}

function ImageSection({ content }) {
  const widthMap = { full: '100%', large: '80%', medium: '60%', small: '40%' };
  return (
    <section className="py-12 bg-white">
      <div className="container-custom flex justify-center">
        <figure style={{ width: widthMap[content.width] || '100%' }}>
          <img src={IMG(content.image)} alt={content.alt || content.caption || ''}
            className={`w-full object-cover ${content.rounded ? 'rounded-2xl' : ''} shadow-lg`} />
          {content.caption && (
            <figcaption className="text-center text-sm text-gray-500 mt-3">{content.caption}</figcaption>
          )}
        </figure>
      </div>
    </section>
  );
}

function GallerySection({ content }) {
  const cols = { '2': 'grid-cols-1 sm:grid-cols-2', '3': 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3', '4': 'grid-cols-2 lg:grid-cols-4' };
  return (
    <section className="py-16 bg-gray-50">
      <div className="container-custom">
        {content.heading && <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">{content.heading}</h2>}
        <div className={`grid ${cols[content.columns] || 'grid-cols-3'} gap-4`}>
          {(content.images || []).filter(i => i.url).map((img, i) => (
            <div key={i} className="group overflow-hidden rounded-xl shadow-md aspect-square">
              <img src={IMG(img.url)} alt={img.caption || ''} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function VideoSection() {
  return null;
}

function ProductsSection({ content }) {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    API.get('/products').then(r => {
      let data = r.data.data || [];
      if (content.filter_category) data = data.filter(p => p.category_id == content.filter_category);
      setProducts(data.slice(0, parseInt(content.count) || 8));
    }).catch(() => {});
  }, []);

  return (
    <section className="py-20 bg-gray-50 mobile-section-pad">
      <div className="container-custom">
        <div className="text-center mb-12">
          {content.subheading && <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-2">{content.subheading}</p>}
          {content.heading   && <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">{content.heading}</h2>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => (
            <Link key={product.id} href={`/products/${product.slug}`}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all group border border-gray-100">
              <div className="aspect-square bg-gray-100 overflow-hidden">
                {product.featured_image
                  ? <img src={IMG(product.featured_image)} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  : <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl font-bold">{product.name?.[0]}</div>
                }
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-2">{product.name}</h3>
                <p className="text-gray-500 text-xs line-clamp-2">{product.short_desc}</p>
                <p className="text-blue-600 text-xs font-semibold mt-2">View Details {'->'}</p>
              </div>
            </Link>
          ))}
        </div>
        {content.show_btn && content.btn_text && (
          <div className="text-center mt-10">
            <Link href={content.btn_url || '/products'} style={getSectionBtnStyle(content, 'dark')}>
              {content.btn_text} {content.btn_show_arrow !== false ? '->' : ''}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function BlogsSection({ content }) {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    API.get('/blogs')
      .then(r => setBlogs((r.data.data || []).slice(0, parseInt(content.count) || 3)))
      .catch(() => {});
  }, [content.count]);

  return (
    <section className="py-20 bg-gray-50 mobile-section-pad">
      <div className="container-custom">
        <div className="text-center mb-12">
          {content.subheading && <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-2">{content.subheading}</p>}
          {content.heading && <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">{content.heading}</h2>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {blogs.map((blog) => (
            <Link
              key={blog.id}
              href={`/blog/${blog.slug}`}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all group border border-gray-100"
            >
              <div className="aspect-[16/10] bg-gray-100 overflow-hidden">
                {blog.featured_image ? (
                  <img src={IMG(blog.featured_image)} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl font-bold">B</div>
                )}
              </div>
              <div className="p-5">
                <p className="text-blue-600 text-xs font-semibold uppercase tracking-widest mb-2">
                  {Array.isArray(blog.tags) ? blog.tags[0] : ''}
                </p>
                <h3 className="font-semibold text-gray-900 text-lg mb-2 line-clamp-2">{blog.title}</h3>
                <p className="text-gray-500 text-sm line-clamp-3">{blog.excerpt}</p>
                <p className="text-blue-600 text-sm font-semibold mt-4">Read More {'->'}</p>
              </div>
            </Link>
          ))}
        </div>

        {content.show_btn && content.btn_text && (
          <div className="text-center mt-10">
            <Link href={content.btn_url || '/blog'} style={getSectionBtnStyle(content, 'dark')}>
              {content.btn_text} {content.btn_show_arrow !== false ? '->' : ''}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
function ServicesSection({ content }) {
  const [services, setServices] = useState([]);
  useEffect(() => {
    API.get('/services').then(r => setServices((r.data.data || []).slice(0, parseInt(content.count) || 6))).catch(() => {});
  }, []);

  return (
    <section className="py-20 bg-white mobile-section-pad">
      <div className="container-custom">
        <div className="text-center mb-12">
          {content.subheading && <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-2">{content.subheading}</p>}
          {content.heading   && <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">{content.heading}</h2>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(service => (
            <div key={service.id} className="border border-gray-100 rounded-2xl p-6 hover:border-blue-200 hover:shadow-md transition-all group">
              {service.image && (
                <img src={IMG(service.image)} alt={service.title} className="w-full h-40 object-cover rounded-xl mb-4" />
              )}
              <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-blue-600 transition">{service.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{service.short_desc || service.description}</p>
            </div>
          ))}
        </div>
        {content.show_btn && content.btn_text && (
          <div className="text-center mt-10">
            <Link href={content.btn_url || '/services'} style={getSectionBtnStyle(content, 'dark')}>
              {content.btn_text} {content.btn_show_arrow !== false ? '->' : ''}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
function TestimonialsSection({ content }) {
  const [testimonials, setTestimonials] = useState([]);
  useEffect(() => {
    API.get('/testimonials').then(r => setTestimonials((r.data.data || []).slice(0, parseInt(content.count) || 6))).catch(() => {});
  }, []);

  return (
    <section className="py-20 bg-blue-600 mobile-section-pad">
      <div className="container-custom">
        {content.heading && <h2 className="text-3xl font-bold text-white text-center mb-12">{content.heading}</h2>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map(t => (
            <div key={t.id} className="bg-white rounded-2xl p-6 shadow-sm">
              <div className="flex gap-1 mb-3">
                {[1,2,3,4,5].map(i => (
                  <span key={i} className={`text-lg ${i <= t.rating ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                ))}
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-5 italic">&quot;{t.message}&quot;</p>
              <div className="flex items-center gap-3">
                {t.avatar
                  ? <img src={IMG(t.avatar)} alt={t.client_name} className="w-10 h-10 rounded-full object-cover" />
                  : <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600">{t.client_name?.[0]}</div>
                }
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.client_name}</p>
                  <p className="text-gray-500 text-xs">{t.designation}{t.company ? ` · ${t.company}` : ''}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection({ content }) {
  const ctaText = content.btn_text || content.button_text || '';
  const ctaUrl = content.btn_url || content.button_url || '/contact';
  return (
    <section style={{ backgroundColor: content.bg_color || '#2563eb', color: content.text_color || '#ffffff' }} className="py-20 mobile-section-pad">
      <div className="container-custom text-center">
        {content.heading && (
          <h2 className="text-3xl lg:text-4xl font-bold mb-4" style={{ color: content.text_color || '#ffffff' }}>{content.heading}</h2>
        )}
        {content.paragraph && (
          <p className="text-lg mb-8 max-w-2xl mx-auto opacity-90" style={{ color: content.text_color || '#ffffff' }}>{content.paragraph}</p>
        )}
        {ctaText && (
          <Link href={ctaUrl} style={getSectionBtnStyle(content, 'light')}>
            {ctaText} {content.btn_show_arrow !== false ? '->' : ''}
          </Link>
        )}
      </div>
    </section>
  );
}
function StatsSection({ content }) {
  return (
    <section className="py-16 bg-gray-900">
      <div className="container-custom">
        {content.heading && <h2 className="text-2xl font-bold text-white text-center mb-10">{content.heading}</h2>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {(content.items || []).map((item, i) => (
            <div key={i} className="text-center">
              <p className="text-4xl lg:text-5xl font-black text-blue-400 mb-2">{item.number}</p>
              <p className="text-gray-400 text-sm font-medium uppercase tracking-wider">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQSection({ content }) {
  const [open, setOpen] = useState(null);
  return (
    <section className="py-20 bg-white mobile-section-pad">
      <div className="container-custom max-w-3xl">
        {content.heading && <h2 className="text-3xl font-bold text-gray-900 text-center mb-10">{content.heading}</h2>}
        <div className="space-y-3">
          {(content.items || []).map((item, i) => (
            <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition">
                <span className="font-semibold text-gray-900 text-sm pr-4">{item.question}</span>
                <span className={`text-blue-600 text-xl flex-shrink-0 transition-transform ${open === i ? 'rotate-45' : ''}`}>+</span>
              </button>
              {open === i && (
                <div className="px-6 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-100 pt-4">
                  {item.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamSection({ content }) {
  return (
    <section className="py-20 bg-gray-50 mobile-section-pad">
      <div className="container-custom">
        {content.heading && <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">{content.heading}</h2>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {(content.members || []).map((member, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100">
              {member.image
                ? <img src={IMG(member.image)} alt={member.name} className="w-20 h-20 rounded-full object-cover mx-auto mb-4 border-4 border-blue-50" />
                : <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4 text-2xl font-bold text-blue-600">{member.name?.[0]}</div>
              }
              <h3 className="font-bold text-gray-900">{member.name}</h3>
              <p className="text-blue-600 text-sm mt-0.5">{member.role}</p>
              {member.bio && <p className="text-gray-500 text-xs mt-3 leading-relaxed">{member.bio}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection({ content }) {
  const [form, setForm]     = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [done, setDone]       = useState(false);
  const [error, setError]     = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true); setError('');
    try {
      await API.post('/inquiries', form);
      setDone(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setError('Something went wrong. Please try again.');
    }
    setSending(false);
  };

  const inputCls = "w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition placeholder-gray-400";

  return (
    <section className="py-20 bg-gray-50 mobile-section-pad">
      <div className="container-custom">
        <div className="text-center mb-12">
          {content.subheading && <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-2">{content.subheading}</p>}
          {content.heading   && <h2 className="text-3xl font-bold text-gray-900">{content.heading}</h2>}
        </div>
        <div className="max-w-2xl mx-auto">
          {done ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-10 text-center">
              <div className="text-4xl mb-3">✓</div>
              <h3 className="font-bold text-emerald-700 text-xl mb-2">Message Sent!</h3>
              <p className="text-emerald-600 text-sm">Thank you for reaching out. We&apos;ll get back to you shortly.</p>
              <button onClick={() => setDone(false)} className="mt-5 text-sm text-emerald-700 underline">Send another message</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-4 mobile-card-pad">
              {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}
              <div className="grid grid-cols-2 gap-4 mobile-stack-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Name *</label>
                  <input required value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} placeholder="Your name" className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Email *</label>
                  <input required type="email" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))} placeholder="your@email.com" className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mobile-stack-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Phone</label>
                  <input value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))} placeholder="+91 9860067776" className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Subject</label>
                  <input value={form.subject} onChange={e => setForm(p => ({...p, subject: e.target.value}))} placeholder="How can we help?" className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Message *</label>
                <textarea required value={form.message} onChange={e => setForm(p => ({...p, message: e.target.value}))} rows={5} placeholder="Tell us more about your requirements..." className={`${inputCls} resize-none`} />
              </div>
              <button type="submit" disabled={sending}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3.5 rounded-lg text-sm transition">
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
        {content.show_map && content.map_embed && (
          <div className="mt-10 rounded-2xl overflow-hidden shadow-lg h-72">
            <iframe src={content.map_embed} className="w-full h-full" frameBorder="0" allowFullScreen />
          </div>
        )}
      </div>
    </section>
  );
}

function CustomSection({ content }) {
  return (
    <section className="py-12">
      <div className="container-custom" dangerouslySetInnerHTML={{ __html: content.html || '' }} />
    </section>
  );
}

// ─── Main Section Renderer ────────────────────────────────
export default function SectionRenderer({ section }) {
  const content = typeof section.content === 'string'
    ? JSON.parse(section.content || '{}')
    : (section.content || {});

  const bgStyle = {};
  if (section.background_color) bgStyle.backgroundColor = section.background_color;
  if (section.background_image) {
    bgStyle.backgroundImage    = `url(${IMG(section.background_image)})`;
    bgStyle.backgroundSize     = 'cover';
    bgStyle.backgroundPosition = 'center';
  }

  const renderSection = () => {
    switch (section.section_type) {
      case 'hero':         return <HeroSection         content={content} />;
      case 'about':        return <AboutSection        content={content} />;
      case 'text':         return <TextSection         content={content} />;
      case 'image':        return <ImageSection        content={content} />;
      case 'gallery':      return <GallerySection      content={content} />;
      case 'video':        return <VideoSection        content={content} />;
      case 'products':     return <ProductsSection     content={content} />;
      case 'blogs':        return <BlogsSection        content={content} />;
      case 'services':     return <ServicesSection     content={content} />;
      case 'testimonials': return <TestimonialsSection content={content} />;
      case 'cta':          return <CTASection          content={content} />;
      case 'contact':      return <ContactSection      content={content} />;
      case 'stats':        return <StatsSection        content={content} />;
      case 'faq':          return <FAQSection          content={content} />;
      case 'team':         return <TeamSection         content={content} />;
      case 'custom':       return <CustomSection       content={content} />;
      default:             return null;
    }
  };

  return <div style={bgStyle}>{renderSection()}</div>;
}
