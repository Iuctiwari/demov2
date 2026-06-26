'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import API from '../../../../../lib/api';
import {
  ArrowLeft, Plus, Trash2, Edit, Save, X, ChevronUp,
  ChevronDown, Eye, EyeOff, Image, Type, Video,
  AlignLeft, Grid, Star, MessageSquare, Phone, Newspaper,
  Layout, Layers, GripVertical, Check
} from 'lucide-react';

// ─── Section type definitions ─────────────────────────────
const SECTION_TYPES = [
  { type: 'hero',        label: 'Hero Banner',     icon: Layout,       desc: 'Full-width banner with title, subtitle, image and CTA button' },
  { type: 'about',       label: 'About',           icon: AlignLeft,    desc: 'About section with title, text, image side by side' },
  { type: 'text',        label: 'Text Block',      icon: Type,         desc: 'Rich text content — headings, paragraphs, lists' },
  { type: 'image',       label: 'Image',           icon: Image,        desc: 'Single image or image with caption' },
  { type: 'gallery',     label: 'Image Gallery',   icon: Grid,         desc: 'Grid of multiple images' },
  { type: 'video',       label: 'Video',           icon: Video,        desc: 'YouTube or video URL embed' },
  { type: 'products',    label: 'Products',        icon: Grid,         desc: 'Display product grid from your products' },
  { type: 'blogs',       label: 'Blogs',           icon: Newspaper,    desc: 'Display latest blog posts from your blog manager' },
  { type: 'services',    label: 'Services',        icon: Layers,       desc: 'Services cards section' },
  { type: 'testimonials',label: 'Testimonials',    icon: Star,         desc: 'Client testimonials carousel' },
  { type: 'cta',         label: 'Call to Action',  icon: Phone,        desc: 'CTA section with heading and button' },
  { type: 'contact',     label: 'Contact Form',    icon: MessageSquare,desc: 'Contact form section' },
  { type: 'stats',       label: 'Stats / Numbers', icon: Grid,         desc: 'Key numbers and statistics' },
  { type: 'faq',         label: 'FAQ',             icon: MessageSquare,desc: 'Frequently asked questions accordion' },
  { type: 'team',        label: 'Team',            icon: Grid,         desc: 'Team members grid' },
  { type: 'custom',      label: 'Custom HTML',     icon: Type,         desc: 'Write your own HTML/embed code' },
];

// ─── Default content for each section type ────────────────
const defaultContent = (type) => {
  const defaults = {
    hero: {
      display_mode: 'banner',
      heading:    'Welcome to Our Company',
      subheading: 'Quality Polyester Products Since 1990',
      paragraph:  'We manufacture premium polyester products for global markets.',
      image:      '',
      bg_image:   '',
      slider_images: [
        { image: '', category: '', sort_order: 1, height_percent: 70 },
      ],
      bg_color:   '#1e293b',
      text_color: '#ffffff',
      heading_color: '#0f172a',
      subheading_color: '#2249B8',
      paragraph_color: '#475569',
      accent_color: '#2249B8',
      accent_color_2: '#dc2626',
      btn1_text:  'View Products',
      btn1_url:   '/products',
      btn1_style: 'primary',
      btn2_text:  'Contact Us',
      btn2_url:   '/contact',
      btn2_style: 'outline',
      category:   '',
      height:     '600px',
      overlay:    '50',
      align:      'center',
    },
    about: {
      badge:      '01. ABOUT US',
      heading:    'About Our Company',
      subheading: 'Who We Are',
      paragraph:  'Write your about section content here. Tell visitors about your company history, values and mission.',
      points: [
        '3 Factories, 36400m² covering, 150+ workers',
        'Professional quality inspection teams',
        'Focus on Sustainability',
        'Product Design & Development'
      ],
      image:      '',
      image_position: 'right',
      btn_text:   'Learn More',
      btn_url:    '/about',
      show_btn:   true,
      btn_style: 'solid',
      btn_bg_color: '#0f172a',
      btn_text_color: '#ffffff',
      btn_radius: '10px',
      btn_padding: '12px 28px',
      btn_font_size: '15px',
      btn_show_arrow: true,
      btn_shadow: true,
      heading_size: 'clamp(2.3rem, 4.8vw, 5.2rem)',
      title_weight: '800',
      paragraph_size: '18px',
      paragraph_color: '#64748b',
      heading_color: '#0f172a',
      badge_color: '#d92d20',
      accent_color: '#2249B8',
      accent_color_2: '#dc2626',
      check_color: '#0f65b9',
      point_color: '#334155',
      image_radius: '16px',
      image_height: '520px',
      content_max_width: '760px',
    },
    text: {
      heading:   '',
      content:   '<p>Write your content here. You can use HTML tags.</p>',
      align:     'left',
      max_width: '800px',
    },
    image: {
      image:   '',
      caption: '',
      alt:     '',
      width:   'full',
      rounded: true,
    },
    gallery: {
      heading: 'Our Gallery',
      images:  [{ url: '', caption: '' }],
      columns: '3',
    },
    video: {
      heading:  '',
      url:      '',
      type:     'youtube',
      autoplay: false,
    },
    products: {
      heading:    'Our Products',
      subheading: 'Explore our full range',
      count:      '8',
      show_btn:   true,
      btn_text:   'View All Products',
      btn_url:    '/products',
      btn_style: 'solid',
      btn_bg_color: '#0f172a',
      btn_text_color: '#ffffff',
      btn_radius: '10px',
      btn_padding: '12px 28px',
      btn_font_size: '15px',
      btn_show_arrow: true,
      btn_shadow: true,
      filter_category: '',
    },
    blogs: {
      heading:    'Latest Blog Posts',
      subheading: 'News & Insights',
      count:      '3',
      show_btn:   true,
      btn_text:   'View All Posts',
      btn_url:    '/blog',
      btn_style: 'solid',
      btn_bg_color: '#0f172a',
      btn_text_color: '#ffffff',
      btn_radius: '10px',
      btn_padding: '12px 28px',
      btn_font_size: '15px',
      btn_show_arrow: true,
      btn_shadow: true,
    },
    services: {
      heading:    'Our Services',
      subheading: 'What we offer',
      count:      '6',
      show_btn:   false,
      btn_text:   'View All Services',
      btn_url:    '/services',
      btn_style: 'solid',
      btn_bg_color: '#0f172a',
      btn_text_color: '#ffffff',
      btn_radius: '10px',
      btn_padding: '12px 28px',
      btn_font_size: '15px',
      btn_show_arrow: true,
      btn_shadow: true,
    },
    testimonials: {
      heading:    'What Our Clients Say',
      subheading: 'Client Testimonials',
      count:      '6',
    },
    cta: {
      heading:    'Ready to Get Started?',
      paragraph:  'Contact us today to discuss your requirements.',
      btn_text:   'Get a Quote',
      btn_url:    '/contact',
      bg_color:   '#2563eb',
      text_color: '#ffffff',
      btn_style: 'primary',
      btn_bg_color: '#ef4444',
      btn_text_color: '#ffffff',
      btn_radius: '10px',
      btn_padding: '12px 28px',
      btn_font_size: '15px',
      btn_show_arrow: true,
      btn_shadow: true,
    },
    contact: {
      heading:    'Get In Touch',
      subheading: 'We\'d love to hear from you',
      show_map:   false,
      map_embed:  '',
    },
    stats: {
      heading: 'Our Numbers',
      items:   [
        { number: '500+', label: 'Happy Clients' },
        { number: '20+',  label: 'Years Experience' },
        { number: '1000+',label: 'Products' },
        { number: '50+',  label: 'Countries' },
      ],
    },
    faq: {
      heading: 'Frequently Asked Questions',
      items:   [
        { question: 'What products do you manufacture?', answer: 'We manufacture a wide range of polyester products...' },
        { question: 'Do you export internationally?',    answer: 'Yes, we export to over 50 countries worldwide.' },
      ],
    },
    team: {
      heading: 'Meet Our Team',
      members: [
        { name: 'John Smith', role: 'CEO', image: '', bio: '' },
      ],
    },
    custom: {
      html: '<!-- Your custom HTML here -->',
    },
  };
  return defaults[type] || {};
};

// ─── Section Editor Forms ─────────────────────────────────
function SectionEditor({ section, onSave, onCancel }) {
  const [content, setContent] = useState(
    typeof section.content === 'string' ? JSON.parse(section.content || '{}') : (section.content || {})
  );
  const [meta, setMeta] = useState({
    section_title:    section.section_title    || '',
    background_color: section.background_color || '',
    background_image: section.background_image || '',
    is_active:        section.is_active ?? 1,
  });
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  useEffect(() => {
    API.get('/categories/admin/all')
      .then((res) => setCategories(res.data.data || []))
      .catch(() => setCategories([]))
      .finally(() => setCategoriesLoading(false));
  }, []);

  const setC  = (f, v) => setContent(p => ({ ...p, [f]: v }));
  const setM  = (f, v) => setMeta(p => ({ ...p, [f]: v }));

  const inputCls  = "t-input-field text-sm";
  const Label     = ({ c, hint }) => (
    <div className="mb-1.5">
      <p className="text-xs font-semibold t-secondary uppercase tracking-wider">{c}</p>
      {hint && <p className="text-xs t-muted">{hint}</p>}
    </div>
  );

  const ButtonStyleEditor = () => (
    <div className="border t-border rounded-lg p-3 space-y-3">
      <p className="text-xs font-semibold t-secondary uppercase">Button Styling</p>
      <div className="grid grid-cols-3 gap-3">
        <div><Label c="Style" />
          <select value={content.btn_style||'solid'} onChange={e=>setC('btn_style',e.target.value)} className={inputCls}>
            <option value="primary">Primary (Gradient)</option>
            <option value="solid">Solid</option>
            <option value="outline">Outline</option>
            <option value="ghost">Ghost</option>
          </select>
        </div>
        <div><Label c="Button Color" />
          <div className="flex gap-2">
            <input type="color" value={content.btn_bg_color||'#0f172a'} onChange={e=>setC('btn_bg_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" />
            <input value={content.btn_bg_color||''} onChange={e=>setC('btn_bg_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} />
          </div>
        </div>
        <div><Label c="Text Color" />
          <div className="flex gap-2">
            <input type="color" value={content.btn_text_color||'#ffffff'} onChange={e=>setC('btn_text_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" />
            <input value={content.btn_text_color||''} onChange={e=>setC('btn_text_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div><Label c="Border Radius" /><input value={content.btn_radius||'10px'} onChange={e=>setC('btn_radius',e.target.value)} className={inputCls} /></div>
        <div><Label c="Padding" hint="e.g. 12px 28px" /><input value={content.btn_padding||'12px 28px'} onChange={e=>setC('btn_padding',e.target.value)} className={inputCls} /></div>
        <div><Label c="Font Size" /><input value={content.btn_font_size||'15px'} onChange={e=>setC('btn_font_size',e.target.value)} className={inputCls} /></div>
      </div>
      <div className="flex items-center gap-5">
        <label className="flex items-center gap-2 text-sm t-secondary cursor-pointer">
          <input type="checkbox" checked={content.btn_show_arrow !== false} onChange={e=>setC('btn_show_arrow',e.target.checked)} className="w-4 h-4" />
          Show Arrow
        </label>
        <label className="flex items-center gap-2 text-sm t-secondary cursor-pointer">
          <input type="checkbox" checked={content.btn_shadow !== false} onChange={e=>setC('btn_shadow',e.target.checked)} className="w-4 h-4" />
          Shadow Effect
        </label>
      </div>
    </div>
  );

  const renderEditor = () => {
    switch (section.section_type) {

      case 'hero': return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label c="Display Type" hint="Keep the current banner or switch this same hero section to use slider images." />
              <select value={content.display_mode||'banner'} onChange={e=>setC('display_mode',e.target.value)} className={inputCls}>
                <option value="banner">Banner</option>
                <option value="slider">Slider</option>
              </select>
            </div>
            <div className="flex items-end">
              <p className="text-xs t-muted leading-5">
                This only changes how the hero section is shown on the frontend. Existing APIs and older slider data stay untouched.
              </p>
            </div>
          </div>
          {/* ── HEADING ── */}
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Heading" hint="Use [brackets] for colored accent text. E.g., 'World Class [Textiles]'" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
            <div><Label c="Subheading" /><input value={content.subheading||''} onChange={e=>setC('subheading',e.target.value)} className={inputCls} /></div>
          </div>
          <div><Label c="Paragraph" /><textarea value={content.paragraph||''} onChange={e=>setC('paragraph',e.target.value)} rows={3} className={`${inputCls} resize-none`} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label c="Banner Category / URL" hint="Enter a category slug or URL to redirect when the whole banner is clicked." />
              <input value={content.category||''} onChange={e=>setC('category',e.target.value)} placeholder="tarpaulins or /products?category=tarpaulins" className={inputCls} />
            </div>
            <div>
              <Label c="Choose Existing Category" hint="Select a category you already created." />
              <select
                value={categories.some((cat) => String(cat.slug || cat.name) === String(content.category || '')) ? content.category : ''}
                onChange={e => setC('category', e.target.value)}
                className={inputCls}
                disabled={categoriesLoading}
              >
                <option value="">{categoriesLoading ? 'Loading categories...' : 'Select existing category'}</option>
                {categories.map((cat) => {
                  const slugValue = String(cat.slug || cat.name || '').trim();
                  if (!slugValue) return null;
                  return <option key={cat.id || slugValue} value={slugValue}>{cat.name || slugValue}</option>;
                })}
              </select>
            </div>
          </div>
          {/* ── IMAGES ── */}
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Background Image URL" /><input value={content.bg_image||''} onChange={e=>setC('bg_image',e.target.value)} placeholder="/uploads/hero.jpg" className={inputCls} /></div>
            <div><Label c="Foreground Image URL" hint="Floating image on right side" /><input value={content.image||''} onChange={e=>setC('image',e.target.value)} placeholder="/uploads/hero-img.png" className={inputCls} /></div>
          </div>

          <div className="border t-border rounded-lg p-3 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold t-secondary uppercase">Hero Slider Images</p>
                <p className="text-xs t-muted mt-1">Used only when Display Type is set to Slider.</p>
              </div>
              <button
                type="button"
                onClick={()=>setC('slider_images', [...(content.slider_images||[]), { image: '', category: '', sort_order: (content.slider_images?.length || 0) + 1, height_percent: 70 }])}
                className="text-xs text-blue-500 hover:text-blue-400 flex items-center gap-1"
              >
                <Plus size={12}/>Add Slide
              </button>
            </div>

            {(content.slider_images||[]).length === 0 && (
              <div className="rounded-lg border t-border px-3 py-2 text-xs t-muted">
                No slider images added yet.
              </div>
            )}

            {(content.slider_images||[]).map((item, i) => (
              <div key={i} className="rounded-lg border t-border p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold t-secondary uppercase">Slide {i + 1}</p>
                  <button
                    type="button"
                    onClick={()=>setC('slider_images', (content.slider_images||[]).filter((_,j)=>j!==i))}
                    className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                  >
                    <Trash2 size={11}/>Remove
                  </button>
                </div>
                <div>
                  <Label c="Image URL" />
                  <input
                    value={item.image||''}
                    onChange={e=>setC('slider_images', (content.slider_images||[]).map((x,j)=>j===i?{...x,image:e.target.value}:x))}
                    placeholder="/uploads/hero-slide.jpg"
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label c="Choose Existing Category" hint="Select a category for this slide." />
                    <select
                      value={categories.some((cat) => String(cat.slug || cat.name) === String(item.category || '')) ? item.category : ''}
                      onChange={e=>setC('slider_images', (content.slider_images||[]).map((x,j)=>j===i?{...x,category:e.target.value}:x))}
                      className={inputCls}
                      disabled={categoriesLoading}
                    >
                      <option value="">{categoriesLoading ? 'Loading categories...' : 'Select existing category'}</option>
                      {categories.map((cat) => {
                        const slugValue = String(cat.slug || cat.name || '').trim();
                        if (!slugValue) return null;
                        return <option key={cat.id || slugValue} value={slugValue}>{cat.name || slugValue}</option>;
                      })}
                    </select>
                  </div>
                  <div>
                    <Label c="Category / URL" hint="Optional: category slug or direct URL for this slide." />
                    <input
                      value={item.category||''}
                      onChange={e=>setC('slider_images', (content.slider_images||[]).map((x,j)=>j===i?{...x,category:e.target.value}:x))}
                      placeholder="tarpaulins or /products?category=tarpaulins"
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label c="Sort Order" />
                    <input
                      type="number"
                      value={item.sort_order ?? i + 1}
                      onChange={e=>setC('slider_images', (content.slider_images||[]).map((x,j)=>j===i?{...x,sort_order:e.target.value}:x))}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <Label c="Height (%)" hint="Frontend uses this as viewport height. Example: 70 becomes about 70vh." />
                    <input
                      type="number"
                      min="30"
                      max="100"
                      value={item.height_percent ?? 70}
                      onChange={e=>setC('slider_images', (content.slider_images||[]).map((x,j)=>j===i?{...x,height_percent:e.target.value}:x))}
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* ── COLORS ── */}
          <div className="grid grid-cols-3 gap-3">
            <div><Label c="BG Color" /><div className="flex gap-2"><input type="color" value={content.bg_color||'#1e293b'} onChange={e=>setC('bg_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.bg_color||''} onChange={e=>setC('bg_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            <div><Label c="Text Color" /><div className="flex gap-2"><input type="color" value={content.text_color||'#ffffff'} onChange={e=>setC('text_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.text_color||''} onChange={e=>setC('text_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            <div><Label c="Accent Color" hint="Color for [bracket] text" /><div className="flex gap-2"><input type="color" value={content.accent_color||'#f59e0b'} onChange={e=>setC('accent_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.accent_color||''} onChange={e=>setC('accent_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><Label c="Heading Color" /><div className="flex gap-2"><input type="color" value={content.heading_color||'#0f172a'} onChange={e=>setC('heading_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.heading_color||''} onChange={e=>setC('heading_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            <div><Label c="Subheading Color" /><div className="flex gap-2"><input type="color" value={content.subheading_color||'#2249B8'} onChange={e=>setC('subheading_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.subheading_color||''} onChange={e=>setC('subheading_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            <div><Label c="Paragraph Color" /><div className="flex gap-2"><input type="color" value={content.paragraph_color||'#475569'} onChange={e=>setC('paragraph_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.paragraph_color||''} onChange={e=>setC('paragraph_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Accent Color 1" hint="First [bracket] word color" /><div className="flex gap-2"><input type="color" value={content.accent_color||'#2249B8'} onChange={e=>setC('accent_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.accent_color||''} onChange={e=>setC('accent_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            <div><Label c="Accent Color 2" hint="Second [bracket] word color" /><div className="flex gap-2"><input type="color" value={content.accent_color_2||'#dc2626'} onChange={e=>setC('accent_color_2',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.accent_color_2||''} onChange={e=>setC('accent_color_2',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
          </div>
          
          {/* ── LAYOUT ── */}
          <div className="grid grid-cols-3 gap-3">
            <div><Label c="Height" /><input value={content.height||'600px'} onChange={e=>setC('height',e.target.value)} placeholder="600px or 100vh" className={inputCls} /></div>
            <div><Label c="Text Alignment" />
              <select value={content.align||'center'} onChange={e=>setC('align',e.target.value)} className={inputCls}>
                <option value="left">Left</option><option value="center">Center</option><option value="right">Right</option>
              </select>
            </div>
            <div><Label c="Overlay Darkness (0-100)" /><input type="range" min="0" max="100" value={content.overlay||50} onChange={e=>setC('overlay',e.target.value)} className="w-full" /><p className="text-xs t-muted mt-1">{content.overlay||50}%</p></div>
          </div>

          {/* ── TYPOGRAPHY ── */}
          <div className="border t-border rounded-lg p-3 space-y-3">
            <p className="text-xs font-semibold t-secondary uppercase">Typography</p>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Heading Font" />
                <select value={content.heading_font||'Rubik'} onChange={e=>setC('heading_font',e.target.value)} className={inputCls}>
                  <option value="Rubik">Rubik (Modern)</option>
                  <option value="Inter">Inter (Clean)</option>
                  <option value="Poppins">Poppins (Bold)</option>
                  <option value="Montserrat">Montserrat (Elegant)</option>
                  <option value="Playfair Display">Playfair (Classic)</option>
                  <option value="Oswald">Oswald (Condensed)</option>
                  <option value="Roboto">Roboto (Standard)</option>
                  <option value="Bebas Neue">Bebas Neue (Tall)</option>
                </select>
              </div>
              <div><Label c="Heading Size" />
                <select value={content.heading_size||'large'} onChange={e=>setC('heading_size',e.target.value)} className={inputCls}>
                  <option value="small">Small (2.5rem)</option>
                  <option value="medium">Medium (4rem)</option>
                  <option value="large">Large (6rem)</option>
                  <option value="xlarge">Extra Large (8rem)</option>
                </select>
              </div>
              <div><Label c="Font Weight" />
                <select value={content.font_weight||'800'} onChange={e=>setC('font_weight',e.target.value)} className={inputCls}>
                  <option value="400">Regular (400)</option>
                  <option value="500">Medium (500)</option>
                  <option value="600">Semibold (600)</option>
                  <option value="700">Bold (700)</option>
                  <option value="800">Extra Bold (800)</option>
                  <option value="900">Black (900)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label c="Letter Spacing" hint="E.g., -2px, 2px, normal" /><input value={content.letter_spacing||'-2px'} onChange={e=>setC('letter_spacing',e.target.value)} placeholder="-2px" className={inputCls} /></div>
              <div><Label c="Line Height" hint="E.g., 1.05, 1.2, 1.5" /><input value={content.line_height||'1.05'} onChange={e=>setC('line_height',e.target.value)} placeholder="1.05" className={inputCls} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label c="Paragraph Font Size" /><input value={content.paragraph_size||'18px'} onChange={e=>setC('paragraph_size',e.target.value)} placeholder="18px" className={inputCls} /></div>
              <div><Label c="Subheading Font Size" /><input value={content.subheading_size||'13px'} onChange={e=>setC('subheading_size',e.target.value)} placeholder="13px" className={inputCls} /></div>
            </div>
          </div>
          
          {/* ── BUTTON 1 ── */}
          <div className="border t-border rounded-lg p-3 space-y-3">
            <p className="text-xs font-semibold t-secondary uppercase">Button 1 (Primary)</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label c="Text" /><input value={content.btn1_text||''} onChange={e=>setC('btn1_text',e.target.value)} className={inputCls} /></div>
              <div><Label c="URL" /><input value={content.btn1_url||''} onChange={e=>setC('btn1_url',e.target.value)} className={inputCls} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Style" />
                <select value={content.btn1_style||'primary'} onChange={e=>setC('btn1_style',e.target.value)} className={inputCls}>
                  <option value="primary">Primary (Gradient)</option>
                  <option value="solid">Solid Color</option>
                  <option value="outline">Outline</option>
                  <option value="ghost">Ghost</option>
                </select>
              </div>
              <div><Label c="Background Color" /><div className="flex gap-2"><input type="color" value={content.btn1_bg_color||'#ef4444'} onChange={e=>setC('btn1_bg_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.btn1_bg_color||''} onChange={e=>setC('btn1_bg_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
              <div><Label c="Text Color" /><div className="flex gap-2"><input type="color" value={content.btn1_text_color||'#ffffff'} onChange={e=>setC('btn1_text_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.btn1_text_color||''} onChange={e=>setC('btn1_text_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Border Radius" hint="E.g., 30px, 8px, 0" /><input value={content.btn1_radius||'30px'} onChange={e=>setC('btn1_radius',e.target.value)} placeholder="30px" className={inputCls} /></div>
              <div><Label c="Padding X/Y" hint="E.g., 32px, 14px" /><input value={content.btn1_padding||'14px 32px'} onChange={e=>setC('btn1_padding',e.target.value)} placeholder="14px 32px" className={inputCls} /></div>
              <div><Label c="Font Size" /><input value={content.btn1_font_size||'15px'} onChange={e=>setC('btn1_font_size',e.target.value)} placeholder="15px" className={inputCls} /></div>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm t-secondary cursor-pointer">
                <input type="checkbox" checked={content.btn1_show_arrow||false} onChange={e=>setC('btn1_show_arrow',e.target.checked)} className="w-4 h-4" />
                Show Arrow Icon
              </label>
              <label className="flex items-center gap-2 text-sm t-secondary cursor-pointer">
                <input type="checkbox" checked={content.btn1_shadow||true} onChange={e=>setC('btn1_shadow',e.target.checked)} className="w-4 h-4" />
                Add Shadow Effect
              </label>
            </div>
          </div>
          
          {/* ── BUTTON 2 ── */}
          <div className="border t-border rounded-lg p-3 space-y-3">
            <p className="text-xs font-semibold t-secondary uppercase">Button 2 (Optional)</p>
            <div className="grid grid-cols-2 gap-3">
              <div><Label c="Text" /><input value={content.btn2_text||''} onChange={e=>setC('btn2_text',e.target.value)} className={inputCls} /></div>
              <div><Label c="URL" /><input value={content.btn2_url||''} onChange={e=>setC('btn2_url',e.target.value)} className={inputCls} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Style" />
                <select value={content.btn2_style||'outline'} onChange={e=>setC('btn2_style',e.target.value)} className={inputCls}>
                  <option value="primary">Primary (Gradient)</option>
                  <option value="solid">Solid Color</option>
                  <option value="outline">Outline</option>
                  <option value="ghost">Ghost</option>
                </select>
              </div>
              <div><Label c="Background Color" /><div className="flex gap-2"><input type="color" value={content.btn2_bg_color||'#3b82f6'} onChange={e=>setC('btn2_bg_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.btn2_bg_color||''} onChange={e=>setC('btn2_bg_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
              <div><Label c="Text Color" /><div className="flex gap-2"><input type="color" value={content.btn2_text_color||'#ffffff'} onChange={e=>setC('btn2_text_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.btn2_text_color||''} onChange={e=>setC('btn2_text_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Border Radius" hint="E.g., 30px, 8px" /><input value={content.btn2_radius||'30px'} onChange={e=>setC('btn2_radius',e.target.value)} placeholder="30px" className={inputCls} /></div>
              <div><Label c="Padding X/Y" hint="E.g., 32px, 14px" /><input value={content.btn2_padding||'14px 32px'} onChange={e=>setC('btn2_padding',e.target.value)} placeholder="14px 32px" className={inputCls} /></div>
              <div><Label c="Font Size" /><input value={content.btn2_font_size||'15px'} onChange={e=>setC('btn2_font_size',e.target.value)} placeholder="15px" className={inputCls} /></div>
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm t-secondary cursor-pointer">
                <input type="checkbox" checked={content.btn2_show_arrow||false} onChange={e=>setC('btn2_show_arrow',e.target.checked)} className="w-4 h-4" />
                Show Arrow Icon
              </label>
              <label className="flex items-center gap-2 text-sm t-secondary cursor-pointer">
                <input type="checkbox" checked={content.btn2_shadow||false} onChange={e=>setC('btn2_shadow',e.target.checked)} className="w-4 h-4" />
                Add Shadow Effect
              </label>
            </div>
          </div>

          {/* ── ANIMATION ── */}
          <div className="border t-border rounded-lg p-3 space-y-3">
            <p className="text-xs font-semibold t-secondary uppercase">Animation & Effects</p>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Entrance Animation" />
                <select value={content.animation||'fadeUp'} onChange={e=>setC('animation',e.target.value)} className={inputCls}>
                  <option value="none">None</option>
                  <option value="fade">Fade In</option>
                  <option value="fadeUp">Fade Up</option>
                  <option value="fadeLeft">Fade Left</option>
                  <option value="fadeRight">Fade Right</option>
                  <option value="zoom">Zoom In</option>
                  <option value="slideUp">Slide Up</option>
                </select>
              </div>
              <div><Label c="Animation Delay" hint="E.g., 0s, 0.3s, 0.5s" /><input value={content.animation_delay||'0s'} onChange={e=>setC('animation_delay',e.target.value)} placeholder="0s" className={inputCls} /></div>
              <div><Label c="Animation Duration" hint="E.g., 0.6s, 1s" /><input value={content.animation_duration||'0.6s'} onChange={e=>setC('animation_duration',e.target.value)} placeholder="0.6s" className={inputCls} /></div>
            </div>
          </div>
        </div>
      );

      case 'about': return (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div><Label c="Badge" hint="e.g. 01. ABOUT US" /><input value={content.badge||''} onChange={e=>setC('badge',e.target.value)} className={inputCls} /></div>
            <div><Label c="Subheading / Tag" /><input value={content.subheading||''} onChange={e=>setC('subheading',e.target.value)} className={inputCls} /></div>
            <div>
              <Label c="Image Position" />
              <select value={content.image_position||'right'} onChange={e=>setC('image_position',e.target.value)} className={inputCls}>
                <option value="left">Left</option><option value="right">Right</option>
              </select>
            </div>
          </div>
          <div><Label c="Heading" hint="Use [brackets] for colored words" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Content Paragraph" /><textarea value={content.paragraph||content.body||''} onChange={e=>setC('paragraph',e.target.value)} rows={5} className={`${inputCls} resize-none`} /></div>
            <div><Label c="Checklist Points (one per line)" hint="These show as blue check bullet items" /><textarea value={Array.isArray(content.points)?content.points.join('\n'):(content.points_text||'')} onChange={e=>setC('points', e.target.value.split('\n').map(x=>x.trim()).filter(Boolean))} rows={5} className={`${inputCls} resize-none`} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Image URL" /><input value={content.image||''} onChange={e=>setC('image',e.target.value)} placeholder="/uploads/about.jpg" className={inputCls} />
              {content.image && <img src={content.image.startsWith('/')?`${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${content.image}`:content.image} className="mt-2 w-full h-24 object-cover rounded" onError={e=>e.target.style.display='none'} />}
            </div>
            <div>
              <div><Label c="Button Text" /><input value={content.btn_text||''} onChange={e=>setC('btn_text',e.target.value)} className={inputCls} /></div>
              <div className="mt-3"><Label c="Button URL" /><input value={content.btn_url||''} onChange={e=>setC('btn_url',e.target.value)} className={inputCls} /></div>
              <div className="mt-3 flex items-center gap-3">
                <span className="text-xs t-secondary">Show Button</span>
                <button type="button" onClick={()=>setC('show_btn', !(content.show_btn ?? true))} className={`relative w-10 h-5 rounded-full transition-colors ${(content.show_btn ?? true)?'bg-blue-600':'bg-gray-400'}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${(content.show_btn ?? true)?'translate-x-5':'translate-x-0.5'}`}/></button>
              </div>
            </div>
          </div>
          <ButtonStyleEditor />
          <div className="border t-border rounded-lg p-3 space-y-3">
            <p className="text-xs font-semibold t-secondary uppercase">About Styling</p>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Heading Size" /><input value={content.heading_size||'clamp(2.3rem, 4.8vw, 5.2rem)'} onChange={e=>setC('heading_size',e.target.value)} className={inputCls} /></div>
              <div><Label c="Title Weight" /><select value={content.title_weight||'800'} onChange={e=>setC('title_weight',e.target.value)} className={inputCls}><option value="600">600</option><option value="700">700</option><option value="800">800</option><option value="900">900</option></select></div>
              <div><Label c="Paragraph Size" /><input value={content.paragraph_size||'18px'} onChange={e=>setC('paragraph_size',e.target.value)} className={inputCls} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Paragraph Color" /><div className="flex gap-2"><input type="color" value={content.paragraph_color||'#64748b'} onChange={e=>setC('paragraph_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.paragraph_color||''} onChange={e=>setC('paragraph_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
              <div><Label c="Check Icon Color" /><div className="flex gap-2"><input type="color" value={content.check_color||'#0f65b9'} onChange={e=>setC('check_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.check_color||''} onChange={e=>setC('check_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
              <div><Label c="Content Max Width" /><input value={content.content_max_width||'760px'} onChange={e=>setC('content_max_width',e.target.value)} className={inputCls} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label c="Heading Color" /><div className="flex gap-2"><input type="color" value={content.heading_color||'#0f172a'} onChange={e=>setC('heading_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.heading_color||''} onChange={e=>setC('heading_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
              <div><Label c="Badge Color" /><div className="flex gap-2"><input type="color" value={content.badge_color||'#d92d20'} onChange={e=>setC('badge_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.badge_color||''} onChange={e=>setC('badge_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
              <div><Label c="Point Text Color" /><div className="flex gap-2"><input type="color" value={content.point_color||'#334155'} onChange={e=>setC('point_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.point_color||''} onChange={e=>setC('point_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label c="Accent Color 1" hint="First [bracket] word color" /><div className="flex gap-2"><input type="color" value={content.accent_color||'#2249B8'} onChange={e=>setC('accent_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.accent_color||''} onChange={e=>setC('accent_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
              <div><Label c="Accent Color 2" hint="Second [bracket] word color" /><div className="flex gap-2"><input type="color" value={content.accent_color_2||'#dc2626'} onChange={e=>setC('accent_color_2',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.accent_color_2||''} onChange={e=>setC('accent_color_2',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label c="Image Radius" /><input value={content.image_radius||'16px'} onChange={e=>setC('image_radius',e.target.value)} className={inputCls} /></div>
              <div><Label c="Image Height" /><input value={content.image_height||'520px'} onChange={e=>setC('image_height',e.target.value)} className={inputCls} /></div>
            </div>
          </div>
        </div>
      );

      case 'text': return (
        <div className="space-y-4">
          <div><Label c="Heading (optional)" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
          <div><Label c="Content (HTML supported)" hint="You can use <h2>, <p>, <ul>, <strong>, <a> tags" /><textarea value={content.content||''} onChange={e=>setC('content',e.target.value)} rows={10} className={`${inputCls} resize-none font-mono text-xs`} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Text Align" /><select value={content.align||'left'} onChange={e=>setC('align',e.target.value)} className={inputCls}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></div>
            <div><Label c="Max Width" /><input value={content.max_width||'800px'} onChange={e=>setC('max_width',e.target.value)} placeholder="800px" className={inputCls} /></div>
          </div>
        </div>
      );

      case 'image': return (
        <div className="space-y-4">
          <div><Label c="Image URL *" /><input value={content.image||''} onChange={e=>setC('image',e.target.value)} placeholder="/uploads/image.jpg" className={inputCls} />
            {content.image && <img src={content.image.startsWith('/')?`${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${content.image}`:content.image} className="mt-2 w-full h-40 object-cover rounded-lg" onError={e=>e.target.style.display='none'} />}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Caption" /><input value={content.caption||''} onChange={e=>setC('caption',e.target.value)} className={inputCls} /></div>
            <div><Label c="Alt Text (SEO)" /><input value={content.alt||''} onChange={e=>setC('alt',e.target.value)} className={inputCls} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Width" /><select value={content.width||'full'} onChange={e=>setC('width',e.target.value)} className={inputCls}><option value="full">Full Width</option><option value="large">Large (80%)</option><option value="medium">Medium (60%)</option><option value="small">Small (40%)</option></select></div>
            <div className="flex items-center gap-3 mt-6"><span className="text-xs t-secondary">Rounded corners</span><button type="button" onClick={()=>setC('rounded',!content.rounded)} className={`relative w-10 h-5 rounded-full transition-colors ${content.rounded?'bg-blue-600':'bg-gray-400'}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${content.rounded?'translate-x-5':'translate-x-0.5'}`}/></button></div>
          </div>
        </div>
      );

      case 'gallery': return (
        <div className="space-y-4">
          <div><Label c="Section Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
          <div><Label c="Columns" /><select value={content.columns||'3'} onChange={e=>setC('columns',e.target.value)} className={inputCls}><option value="2">2</option><option value="3">3</option><option value="4">4</option></select></div>
          <div className="space-y-2">
            <div className="flex items-center justify-between"><Label c="Images" /><button type="button" onClick={()=>setC('images',[...(content.images||[]),{url:'',caption:''}])} className="text-xs text-blue-500 hover:text-blue-400 flex items-center gap-1"><Plus size={12}/>Add Image</button></div>
            {(content.images||[]).map((img,i)=>(
              <div key={i} className="flex items-start gap-2 p-3 border t-border rounded-lg">
                <div className="flex-1 space-y-2">
                  <input value={img.url} onChange={e=>setC('images',(content.images||[]).map((x,j)=>j===i?{...x,url:e.target.value}:x))} placeholder="/uploads/img.jpg" className={inputCls} />
                  <input value={img.caption} onChange={e=>setC('images',(content.images||[]).map((x,j)=>j===i?{...x,caption:e.target.value}:x))} placeholder="Caption (optional)" className={inputCls} />
                  {img.url && <img src={img.url.startsWith('/')?`${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${img.url}`:img.url} className="w-full h-20 object-cover rounded" onError={e=>e.target.style.display='none'} />}
                </div>
                <button type="button" onClick={()=>setC('images',(content.images||[]).filter((_,j)=>j!==i))} className="p-1.5 text-red-400 hover:text-red-300"><Trash2 size={13}/></button>
              </div>
            ))}
          </div>
        </div>
      );

      case 'video': return (
        <div className="space-y-4">
          <div><Label c="Section Heading (optional)" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
          <div><Label c="Video Type" /><select value={content.type||'youtube'} onChange={e=>setC('type',e.target.value)} className={inputCls}><option value="youtube">YouTube</option><option value="vimeo">Vimeo</option><option value="mp4">Direct MP4 URL</option></select></div>
          <div><Label c="Video URL" hint="Paste YouTube/Vimeo URL or direct MP4 URL" /><input value={content.url||''} onChange={e=>setC('url',e.target.value)} placeholder="https://youtube.com/watch?v=..." className={inputCls} /></div>
        </div>
      );

      case 'products': return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
            <div><Label c="Subheading" /><input value={content.subheading||''} onChange={e=>setC('subheading',e.target.value)} className={inputCls} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Number to Show" /><input type="number" value={content.count||'8'} onChange={e=>setC('count',e.target.value)} className={inputCls} /></div>
            <div><Label c="Filter by Category ID (optional)" /><input value={content.filter_category||''} onChange={e=>setC('filter_category',e.target.value)} placeholder="Leave blank for all" className={inputCls} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Button Text" /><input value={content.btn_text||''} onChange={e=>setC('btn_text',e.target.value)} className={inputCls} /></div>
            <div><Label c="Button URL" /><input value={content.btn_url||''} onChange={e=>setC('btn_url',e.target.value)} className={inputCls} /></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs t-secondary">Show Button</span>
            <button type="button" onClick={()=>setC('show_btn', !(content.show_btn ?? true))} className={`relative w-10 h-5 rounded-full transition-colors ${(content.show_btn ?? true)?'bg-blue-600':'bg-gray-400'}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${(content.show_btn ?? true)?'translate-x-5':'translate-x-0.5'}`}/></button>
          </div>
          <ButtonStyleEditor />
        </div>
      );

      case 'cta': return (
        <div className="space-y-4">
          <div><Label c="Heading *" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
          <div><Label c="Paragraph" /><textarea value={content.paragraph||''} onChange={e=>setC('paragraph',e.target.value)} rows={3} className={`${inputCls} resize-none`} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Button Text" /><input value={content.btn_text||''} onChange={e=>setC('btn_text',e.target.value)} className={inputCls} /></div>
            <div><Label c="Button URL" /><input value={content.btn_url||''} onChange={e=>setC('btn_url',e.target.value)} className={inputCls} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Background Color" /><div className="flex gap-2"><input type="color" value={content.bg_color||'#2563eb'} onChange={e=>setC('bg_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.bg_color||''} onChange={e=>setC('bg_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
            <div><Label c="Text Color" /><div className="flex gap-2"><input type="color" value={content.text_color||'#ffffff'} onChange={e=>setC('text_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" /><input value={content.text_color||''} onChange={e=>setC('text_color',e.target.value)} className={`${inputCls} flex-1 font-mono`} /></div></div>
          </div>
          <ButtonStyleEditor />
        </div>
      );

      case 'stats': return (
        <div className="space-y-4">
          <div><Label c="Section Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
          <div className="space-y-2">
            <div className="flex items-center justify-between"><Label c="Stats Items" /><button type="button" onClick={()=>setC('items',[...(content.items||[]),{number:'',label:''}])} className="text-xs text-blue-500 flex items-center gap-1"><Plus size={12}/>Add Stat</button></div>
            {(content.items||[]).map((item,i)=>(
              <div key={i} className="flex items-center gap-2">
                <input value={item.number} onChange={e=>setC('items',(content.items||[]).map((x,j)=>j===i?{...x,number:e.target.value}:x))} placeholder="500+" className={`${inputCls} w-28`} />
                <input value={item.label} onChange={e=>setC('items',(content.items||[]).map((x,j)=>j===i?{...x,label:e.target.value}:x))} placeholder="Happy Clients" className={`${inputCls} flex-1`} />
                <button type="button" onClick={()=>setC('items',(content.items||[]).filter((_,j)=>j!==i))} className="p-1.5 text-red-400"><Trash2 size={13}/></button>
              </div>
            ))}
          </div>
        </div>
      );

      case 'faq': return (
        <div className="space-y-4">
          <div><Label c="Section Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><Label c="FAQ Items" /><button type="button" onClick={()=>setC('items',[...(content.items||[]),{question:'',answer:''}])} className="text-xs text-blue-500 flex items-center gap-1"><Plus size={12}/>Add FAQ</button></div>
            {(content.items||[]).map((item,i)=>(
              <div key={i} className="border t-border rounded-lg p-3 space-y-2">
                <input value={item.question} onChange={e=>setC('items',(content.items||[]).map((x,j)=>j===i?{...x,question:e.target.value}:x))} placeholder="Question?" className={inputCls} />
                <textarea value={item.answer} onChange={e=>setC('items',(content.items||[]).map((x,j)=>j===i?{...x,answer:e.target.value}:x))} placeholder="Answer..." rows={2} className={`${inputCls} resize-none`} />
                <button type="button" onClick={()=>setC('items',(content.items||[]).filter((_,j)=>j!==i))} className="text-xs text-red-400 flex items-center gap-1"><Trash2 size={11}/>Remove</button>
              </div>
            ))}
          </div>
        </div>
      );

      case 'team': return (
        <div className="space-y-4">
          <div><Label c="Section Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
          <div className="space-y-3">
            <div className="flex items-center justify-between"><Label c="Team Members" /><button type="button" onClick={()=>setC('members',[...(content.members||[]),{name:'',role:'',image:'',bio:''}])} className="text-xs text-blue-500 flex items-center gap-1"><Plus size={12}/>Add Member</button></div>
            {(content.members||[]).map((m,i)=>(
              <div key={i} className="border t-border rounded-lg p-3 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <input value={m.name} onChange={e=>setC('members',(content.members||[]).map((x,j)=>j===i?{...x,name:e.target.value}:x))} placeholder="Name" className={inputCls} />
                  <input value={m.role} onChange={e=>setC('members',(content.members||[]).map((x,j)=>j===i?{...x,role:e.target.value}:x))} placeholder="Role / Title" className={inputCls} />
                </div>
                <input value={m.image} onChange={e=>setC('members',(content.members||[]).map((x,j)=>j===i?{...x,image:e.target.value}:x))} placeholder="Photo URL /uploads/..." className={inputCls} />
                <textarea value={m.bio} onChange={e=>setC('members',(content.members||[]).map((x,j)=>j===i?{...x,bio:e.target.value}:x))} placeholder="Short bio..." rows={2} className={`${inputCls} resize-none`} />
                <button type="button" onClick={()=>setC('members',(content.members||[]).filter((_,j)=>j!==i))} className="text-xs text-red-400 flex items-center gap-1"><Trash2 size={11}/>Remove</button>
              </div>
            ))}
          </div>
        </div>
      );

      case 'contact': return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
            <div><Label c="Subheading" /><input value={content.subheading||''} onChange={e=>setC('subheading',e.target.value)} className={inputCls} /></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs t-secondary">Show Map</span>
            <button type="button" onClick={()=>setC('show_map',!content.show_map)} className={`relative w-10 h-5 rounded-full transition-colors ${content.show_map?'bg-blue-600':'bg-gray-400'}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${content.show_map?'translate-x-5':'translate-x-0.5'}`}/></button>
          </div>
          {content.show_map && <div><Label c="Google Maps Embed URL" hint="Get from Google Maps > Share > Embed a map > copy src URL" /><input value={content.map_embed||''} onChange={e=>setC('map_embed',e.target.value)} placeholder="https://www.google.com/maps/embed?..." className={inputCls} /></div>}
        </div>
      );

      case 'services': return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
            <div><Label c="Subheading" /><input value={content.subheading||''} onChange={e=>setC('subheading',e.target.value)} className={inputCls} /></div>
          </div>
          <div><Label c="Number of Services to Show" /><input type="number" value={content.count||'6'} onChange={e=>setC('count',e.target.value)} className={inputCls} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Button Text" /><input value={content.btn_text||''} onChange={e=>setC('btn_text',e.target.value)} className={inputCls} /></div>
            <div><Label c="Button URL" /><input value={content.btn_url||''} onChange={e=>setC('btn_url',e.target.value)} className={inputCls} /></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs t-secondary">Show Button</span>
            <button type="button" onClick={()=>setC('show_btn', !(content.show_btn ?? false))} className={`relative w-10 h-5 rounded-full transition-colors ${(content.show_btn ?? false)?'bg-blue-600':'bg-gray-400'}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${(content.show_btn ?? false)?'translate-x-5':'translate-x-0.5'}`}/></button>
          </div>
          <ButtonStyleEditor />
          <p className="text-xs t-muted">Services are pulled from your Services section automatically.</p>
        </div>
      );

      case 'blogs': return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
            <div><Label c="Subheading / Small Label" /><input value={content.subheading||''} onChange={e=>setC('subheading',e.target.value)} className={inputCls} /></div>
          </div>
          <div><Label c="Number of Posts to Show" /><input type="number" value={content.count||'3'} onChange={e=>setC('count',e.target.value)} className={inputCls} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Button Text" /><input value={content.btn_text||''} onChange={e=>setC('btn_text',e.target.value)} className={inputCls} /></div>
            <div><Label c="Button URL" /><input value={content.btn_url||''} onChange={e=>setC('btn_url',e.target.value)} className={inputCls} /></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs t-secondary">Show Button</span>
            <button type="button" onClick={()=>setC('show_btn', !(content.show_btn ?? true))} className={`relative w-10 h-5 rounded-full transition-colors ${(content.show_btn ?? true)?'bg-blue-600':'bg-gray-400'}`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${(content.show_btn ?? true)?'translate-x-5':'translate-x-0.5'}`}/></button>
          </div>
          <ButtonStyleEditor />
          <p className="text-xs t-muted">Blog posts are pulled automatically from the Blogs manager.</p>
        </div>
      );

      case 'testimonials': return (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><Label c="Heading" /><input value={content.heading||''} onChange={e=>setC('heading',e.target.value)} className={inputCls} /></div>
            <div><Label c="Subheading / Small Label" /><input value={content.subheading||''} onChange={e=>setC('subheading',e.target.value)} className={inputCls} /></div>
          </div>
          <div><Label c="Number to Show" /><input type="number" value={content.count||'6'} onChange={e=>setC('count',e.target.value)} className={inputCls} /></div>
          <p className="text-xs t-muted">Testimonials are pulled from your Testimonials section automatically.</p>
        </div>
      );

      case 'custom': return (
        <div className="space-y-4">
          <div><Label c="Custom HTML / Embed Code" hint="Paste any HTML, iframe, embed codes etc." /><textarea value={content.html||''} onChange={e=>setC('html',e.target.value)} rows={12} className={`${inputCls} resize-none font-mono text-xs`} /></div>
        </div>
      );

      default: return (
        <div className="py-8 text-center t-secondary text-sm">Editor for this section type coming soon.</div>
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Section meta */}
      <div className="grid grid-cols-2 gap-3 pb-4 border-b t-border">
        <div>
          <p className="text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Section Label (internal)</p>
          <input value={meta.section_title} onChange={e=>setM('section_title',e.target.value)} placeholder="e.g. Homepage Hero" className="t-input-field text-sm" />
        </div>
        <div>
          <p className="text-xs font-semibold t-secondary uppercase tracking-wider mb-1.5">Section Background Color</p>
          <div className="flex gap-2">
            <input type="color" value={meta.background_color||'#ffffff'} onChange={e=>setM('background_color',e.target.value)} className="w-10 h-10 rounded cursor-pointer border t-border" />
            <input value={meta.background_color||''} onChange={e=>setM('background_color',e.target.value)} placeholder="#ffffff" className="t-input-field text-sm flex-1 font-mono" />
          </div>
        </div>
      </div>

      {/* Type-specific editor */}
      {renderEditor()}

      {/* Actions */}
      <div className="flex gap-3 pt-3 border-t t-border">
        <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-lg border t-border t-secondary hover:t-primary text-sm transition">Cancel</button>
        <button onClick={() => onSave({ ...meta, content })} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition">
          <Save size={13} /> Save Section
        </button>
      </div>
    </div>
  );
}

// ─── Main Page Builder ────────────────────────────────────
export default function PageBuilderPage() {
  const { id }    = useParams();
  const router    = useRouter();
  const [page, setPage]         = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showPicker, setShowPicker]   = useState(false);
  const [editingSection, setEditing]  = useState(null);
  const [saving, setSaving]           = useState(null);
  const [saved, setSaved]             = useState(null);

  const fetchPage = async () => {
    try {
      const res = await API.get(`/pages/${id}`);
      setPage(res.data.data);
      setSections(res.data.data.sections || []);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetchPage(); }, [id]);

  const handleAddSection = async (type) => {
    setShowPicker(false);
    const newSection = {
      section_type:  type,
      section_title: SECTION_TYPES.find(s=>s.type===type)?.label || type,
      content:       defaultContent(type),
      sort_order:    sections.length,
      is_active:     1,
    };
    try {
      const res = await API.post(`/pages/${id}/sections`, newSection);
      await fetchPage();
      // auto-open editor for new section
      const newId = res.data.id;
      setTimeout(() => {
        setSections(prev => {
          const s = prev.find(x => x.id === newId);
          if (s) setEditing(s);
          return prev;
        });
      }, 300);
    } catch (e) { alert('Failed to add section.'); }
  };

  const handleSaveSection = async (sectionId, data) => {
    setSaving(sectionId);
    try {
      const section = sections.find(s => s.id === sectionId);
      await API.put(`/pages/${id}/sections/${sectionId}`, {
        section_type:     section.section_type,
        section_title:    data.section_title,
        content:          data.content,
        background_color: data.background_color,
        background_image: data.background_image,
        sort_order:       section.sort_order,
        is_active:        data.is_active,
      });
      setSaved(sectionId);
      setTimeout(() => setSaved(null), 2000);
      setEditing(null);
      fetchPage();
    } catch (e) { alert('Failed to save section.'); }
    setSaving(null);
  };

  const handleDelete = async (sectionId) => {
    if (!confirm('Delete this section?')) return;
    try {
      await API.delete(`/pages/${id}/sections/${sectionId}`);
      setSections(prev => prev.filter(s => s.id !== sectionId));
    } catch (e) { alert('Failed to delete.'); }
  };

  const handleToggle = async (section) => {
    try {
      await API.put(`/pages/${id}/sections/${section.id}`, {
        ...section,
        content: typeof section.content === 'string' ? JSON.parse(section.content||'{}') : section.content,
        is_active: section.is_active ? 0 : 1,
      });
      fetchPage();
    } catch (e) {}
  };

  const handleMove = async (index, dir) => {
    const newSections = [...sections];
    const target = index + dir;
    if (target < 0 || target >= newSections.length) return;
    [newSections[index], newSections[target]] = [newSections[target], newSections[index]];
    setSections(newSections);
    try {
      await API.post(`/pages/${id}/sections/reorder`, {
        order: newSections.map((s, i) => ({ id: s.id, sort_order: i }))
      });
    } catch (e) {}
  };

  const getSectionIcon = (type) => {
    const found = SECTION_TYPES.find(s => s.type === type);
    return found ? found.icon : Layout;
  };

  if (loading) return <div className="flex items-center justify-center h-64 t-secondary text-sm">Loading page builder...</div>;
  if (!page)   return <div className="flex items-center justify-center h-64 text-red-400 text-sm">Page not found.</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-center gap-4">
        <button onClick={() => router.push('/dashboard/pages')} className="p-2 rounded-lg t-secondary hover:t-primary hover:bg-black/5 transition">
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold t-primary truncate">Page Builder — {page.title}</h1>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="text-xs font-mono t-muted">/{page.slug}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${page.status==='published'?'bg-emerald-500/10 text-emerald-600':'bg-yellow-500/10 text-yellow-600'}`}>{page.status}</span>
            <span className="text-xs t-muted">{sections.length} sections</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <a href={`/dashboard/pages/new?edit=${id}`}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg border t-border t-secondary hover:t-primary text-xs transition">
            <Edit size={13} /> Page Settings
          </a>
          <button onClick={() => setShowPicker(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
            <Plus size={15} /> Add Section
          </button>
        </div>
      </div>

      {/* Sections list */}
      {sections.length === 0 ? (
        <div className="t-card border-2 border-dashed t-border rounded-xl flex flex-col items-center py-20">
          <Layers size={40} className="t-muted mb-4" />
          <p className="t-primary font-semibold text-base">No sections yet</p>
          <p className="t-secondary text-sm mt-1 mb-5">Start building your page by adding sections</p>
          <button onClick={() => setShowPicker(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition">
            <Plus size={15} /> Add First Section
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {sections.map((section, index) => {
            const Icon        = getSectionIcon(section.section_type);
            const isEditing   = editingSection?.id === section.id;
            const isSaving    = saving === section.id;
            const justSaved   = saved === section.id;
            const contentObj  = typeof section.content === 'string' ? JSON.parse(section.content||'{}') : (section.content||{});

            return (
              <div key={section.id} className={`t-card border rounded-xl overflow-hidden transition ${!section.is_active ? 'opacity-60' : ''}`}>
                {/* Section header */}
                <div className="flex items-center gap-3 px-4 py-3 t-border border-b">
                  <GripVertical size={15} className="t-muted flex-shrink-0" />
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 bg-blue-500/10">
                    <Icon size={13} className="text-blue-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium t-primary truncate">
                      {section.section_title || SECTION_TYPES.find(s=>s.type===section.section_type)?.label || section.section_type}
                    </p>
                    <p className="text-xs t-muted capitalize">{section.section_type} section · position {index + 1}</p>
                  </div>

                  {justSaved && <span className="flex items-center gap-1 text-xs text-emerald-500"><Check size={12}/>Saved</span>}

                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button onClick={() => handleMove(index, -1)} disabled={index === 0}
                      className="p-1.5 rounded t-muted hover:t-primary disabled:opacity-30 transition"><ChevronUp size={13}/></button>
                    <button onClick={() => handleMove(index, 1)} disabled={index === sections.length - 1}
                      className="p-1.5 rounded t-muted hover:t-primary disabled:opacity-30 transition"><ChevronDown size={13}/></button>
                    <button onClick={() => handleToggle(section)}
                      className="p-1.5 rounded t-muted hover:text-yellow-500 transition" title={section.is_active?'Hide':'Show'}>
                      {section.is_active ? <Eye size={13}/> : <EyeOff size={13}/>}
                    </button>
                    <button onClick={() => setEditing(isEditing ? null : section)}
                      className={`p-1.5 rounded transition ${isEditing ? 'text-blue-500 bg-blue-500/10' : 't-muted hover:text-blue-500'}`}>
                      <Edit size={13}/>
                    </button>
                    <button onClick={() => handleDelete(section.id)}
                      className="p-1.5 rounded t-muted hover:text-red-500 transition"><Trash2 size={13}/></button>
                  </div>
                </div>

                {/* Content preview */}
                {!isEditing && (
                  <div className="px-4 py-3 flex items-center gap-4 cursor-pointer hover:bg-black/5 transition" onClick={() => setEditing(section)}>
                    {contentObj.image && (
                      <img src={contentObj.image.startsWith('/')?`${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${contentObj.image}`:contentObj.image}
                        className="w-16 h-10 object-cover rounded flex-shrink-0" onError={e=>e.target.style.display='none'} />
                    )}
                    {contentObj.bg_image && !contentObj.image && (
                      <img src={contentObj.bg_image.startsWith('/')?`${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${contentObj.bg_image}`:contentObj.bg_image}
                        className="w-16 h-10 object-cover rounded flex-shrink-0" onError={e=>e.target.style.display='none'} />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm t-primary font-medium truncate">{contentObj.heading || contentObj.title || '(no heading set)'}</p>
                      <p className="text-xs t-muted truncate">{contentObj.paragraph || contentObj.content?.replace(/<[^>]+>/g,'') || contentObj.subheading || 'Click to edit this section'}</p>
                    </div>
                    <span className="text-xs text-blue-500 flex-shrink-0 flex items-center gap-1"><Edit size={11}/>Edit</span>
                  </div>
                )}

                {/* Editor */}
                {isEditing && (
                  <div className="p-5 border-t t-border" style={{backgroundColor:'var(--bg-input)'}}>
                    <SectionEditor
                      section={section}
                      onSave={(data) => handleSaveSection(section.id, data)}
                      onCancel={() => setEditing(null)}
                    />
                  </div>
                )}
              </div>
            );
          })}

          {/* Add more button */}
          <button onClick={() => setShowPicker(true)}
            className="w-full py-3 border-2 border-dashed t-border rounded-xl t-muted hover:border-blue-500 hover:text-blue-500 transition flex items-center justify-center gap-2 text-sm">
            <Plus size={15} /> Add Another Section
          </button>
        </div>
      )}

      {/* Section type picker modal */}
      {showPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="t-card border rounded-xl w-full max-w-2xl shadow-2xl max-h-[85vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 t-border border-b flex-shrink-0">
              <div>
                <h2 className="text-sm font-semibold t-primary">Add Section</h2>
                <p className="text-xs t-muted mt-0.5">Choose what type of section to add to this page</p>
              </div>
              <button onClick={() => setShowPicker(false)} className="t-secondary hover:t-primary"><X size={16}/></button>
            </div>
            <div className="overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SECTION_TYPES.map(st => {
                const Icon = st.icon;
                return (
                  <button key={st.type} onClick={() => handleAddSection(st.type)}
                    className="flex items-start gap-3 p-4 rounded-xl border t-border hover:border-blue-500 hover:bg-blue-500/5 transition text-left group">
                    <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-500/20 transition">
                      <Icon size={16} className="text-blue-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium t-primary">{st.label}</p>
                      <p className="text-xs t-muted mt-0.5 leading-relaxed">{st.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
