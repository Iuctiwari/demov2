'use client';
import { useEffect, useState } from 'react';
import API from '../../../lib/api';
import { Save, Settings, Globe, Palette, Share2, Layout, AlignLeft } from 'lucide-react';

const tabs = [
  { key: 'general', label: 'General',  icon: Settings },
  { key: 'header',  label: 'Header',   icon: Layout },
  { key: 'footer',  label: 'Footer',   icon: AlignLeft },
  { key: 'social',  label: 'Social',   icon: Share2 },
  { key: 'design',  label: 'Design',   icon: Palette },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings]   = useState({});
  const [header, setHeader]       = useState({});
  const [footer, setFooter]       = useState({});
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [saved, setSaved]         = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [sRes, hRes, fRes] = await Promise.allSettled([
          API.get('/settings'),
          API.get('/settings/header'),
          API.get('/settings/footer'),
        ]);
        const map = {};
        (sRes.value?.data?.data || []).forEach(s => { map[s.setting_key] = s.setting_value; });
        setSettings(map);
        setHeader(hRes.value?.data?.data || {});
        setFooter(fRes.value?.data?.data || {});
      } catch (e) {}
      setLoading(false);
    };
    fetchAll();
  }, []);

  const setS = (k, v) => setSettings(p => ({ ...p, [k]: v }));
  const setH = (k, v) => setHeader(p => ({ ...p, [k]: v }));
  const setF = (k, v) => setFooter(p => ({ ...p, [k]: v }));
  const footerSettingKeys = [
    'footer_cta_title',
    'footer_cta_desc',
    'footer_cta_button_text',
    'footer_cta_button_url',
    'footer_links_title',
    'footer_products_title',
    'footer_contact_title',
    'footer_newsletter_title',
    'footer_newsletter_desc'
  ];

  const handleSave = async () => {
    setSaving(true); setSaved(false);
    try {
      if (activeTab === 'header') {
        await API.put('/settings/header', header);
      } else if (activeTab === 'footer') {
        await API.put('/settings/footer', footer);
        await Promise.all(
          footerSettingKeys.map((key) => API.put('/settings', { key, value: settings[key] || '' }))
        );
      } else {
        const keys = Object.entries(settings);
        await Promise.all(keys.map(([key, value]) => API.put('/settings', { key, value })));
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) { alert('Failed to save.'); }
    setSaving(false);
  };

  const inputCls = "t-input-field";
  const Label = ({ children, hint }) => (
    <div className="mb-1.5">
      <label className="block text-xs font-semibold t-secondary uppercase tracking-wider">{children}</label>
      {hint && <p className="text-xs t-muted mt-0.5">{hint}</p>}
    </div>
  );

  const Toggle = ({ value, onChange, label }) => (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm t-secondary">{label}</span>
      <button type="button" onClick={() => onChange(!value)}
        className={`relative w-10 h-5 rounded-full transition-colors ${value ? 'bg-blue-600' : 'bg-gray-400'}`}>
        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`} />
      </button>
    </div>
  );

  const ColorField = ({ label, value, onChange, hint }) => (
    <div>
      <Label hint={hint}>{label}</Label>
      <div className="flex gap-2">
        <input type="color" value={value || '#000000'} onChange={e => onChange(e.target.value)}
          className="w-10 h-10 rounded-lg border t-border cursor-pointer flex-shrink-0" />
        <input type="text" value={value || ''} onChange={e => onChange(e.target.value)}
          placeholder="#000000" className={`${inputCls} flex-1 font-mono`} />
      </div>
    </div>
  );

  const renderTab = () => {
    if (loading) return <div className="py-20 text-center t-secondary text-sm">Loading...</div>;

    if (activeTab === 'general') return (
      <div className="space-y-5">
        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Site Identity</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Site Title</Label><input value={settings.site_title||''} onChange={e=>setS('site_title',e.target.value)} className={inputCls} /></div>
            <div><Label>Site Tagline</Label><input value={settings.site_tagline||''} onChange={e=>setS('site_tagline',e.target.value)} className={inputCls} /></div>
          </div>
          <div>
            <Label hint="Upload via Media Library, paste URL here">Logo URL</Label>
            <input value={settings.logo_url||''} onChange={e=>setS('logo_url',e.target.value)} placeholder="/uploads/logo.png" className={inputCls} />
            {settings.logo_url && (
              <div className="mt-2 w-40 h-14 rounded-lg border t-border flex items-center justify-center overflow-hidden" style={{backgroundColor:'var(--bg-input)'}}>
                <img src={settings.logo_url.startsWith('/')?`${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${settings.logo_url}`:settings.logo_url}
                  className="max-h-full max-w-full object-contain" onError={e=>e.target.style.display='none'} />
              </div>
            )}
          </div>
          <div><Label>Favicon URL</Label><input value={settings.favicon_url||''} onChange={e=>setS('favicon_url',e.target.value)} placeholder="/uploads/favicon.ico" className={inputCls} /></div>
        </div>
        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Contact Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Email</Label><input type="email" value={settings.site_email||''} onChange={e=>setS('site_email',e.target.value)} className={inputCls} /></div>
            <div><Label>Phone</Label><input value={settings.site_phone||''} onChange={e=>setS('site_phone',e.target.value)} className={inputCls} /></div>
          </div>
          <div><Label>Address</Label><textarea value={settings.site_address||''} onChange={e=>setS('site_address',e.target.value)} rows={2} className={`${inputCls} resize-none`} /></div>
          <div><Label>Google Analytics ID</Label><input value={settings.google_analytics_id||''} onChange={e=>setS('google_analytics_id',e.target.value)} placeholder="G-XXXXXXXXXX" className={inputCls} /></div>
        </div>
        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Footer</h2>
          <div><Label>Footer Copyright Text</Label><input value={settings.footer_text||''} onChange={e=>setS('footer_text',e.target.value)} className={inputCls} /></div>
        </div>
      </div>
    );

    if (activeTab === 'header') return (
      <div className="space-y-5">
        {/* Live preview */}
        <div className="t-card border rounded-xl p-4">
          <p className="text-xs font-semibold t-muted uppercase tracking-wider mb-3">Live Preview</p>
          <div className="rounded-lg overflow-hidden border t-border">
            {/* Top bar preview */}
            <div className="px-4 py-2 flex items-center justify-between text-xs" style={{backgroundColor: header.bg_color === '#ffffff' ? '#f8fafc' : '#1e293b', color: header.text_color === '#000000' ? '#64748b' : '#94a3b8'}}>
              <span>{settings.site_email || 'info@company.com'}</span>
              <span>{header.phone_number || settings.site_phone || '+91 9860067776'}</span>
            </div>
            {/* Main nav preview */}
            <div className="px-4 py-3 flex items-center justify-between" style={{backgroundColor: header.bg_color || '#ffffff'}}>
              <div className="flex items-center gap-2">
                {settings.logo_url
                  ? <img src={settings.logo_url.startsWith('/')?`${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${settings.logo_url}`:settings.logo_url} className="h-8 object-contain" onError={e=>e.target.style.display='none'} />
                  : <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center"><span className="text-white font-black text-xs">P</span></div>
                }
                <span className="font-bold text-sm" style={{color: header.text_color || '#000000'}}>{settings.site_title || 'Polyester Co.'}</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex gap-4 text-xs font-medium" style={{color: header.text_color || '#000000'}}>
                  <span>Home</span><span>About</span><span>Products</span><span>Contact</span>
                </div>
                {header.cta_text && (
                  <span className="bg-blue-600 text-white text-xs px-3 py-1.5 rounded-lg font-semibold">{header.cta_text}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Logo & Branding</h2>
          <div>
            <Label hint="Uses the logo from General settings. Override here if needed.">Custom Header Logo URL</Label>
            <input value={header.logo_url||''} onChange={e=>setH('logo_url',e.target.value)} placeholder="Leave blank to use site logo" className={inputCls} />
          </div>
          <div><Label>Logo Alt Text</Label><input value={header.logo_alt||''} onChange={e=>setH('logo_alt',e.target.value)} placeholder="Company Name" className={inputCls} /></div>
        </div>

        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Colors & Style</h2>
          <div className="grid grid-cols-2 gap-4">
            <ColorField label="Background Color" value={header.bg_color} onChange={v=>setH('bg_color',v)} />
            <ColorField label="Text / Nav Color" value={header.text_color} onChange={v=>setH('text_color',v)} />
          </div>
          <Toggle label="Sticky Header (stays fixed on scroll)" value={!!header.is_sticky} onChange={v=>setH('is_sticky',v?1:0)} />
        </div>

        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Top Info Bar</h2>
          <p className="text-xs t-muted -mt-2">The thin bar above the navbar showing phone/email — common on professional B2B sites</p>
          <div><Label>Phone Number in Top Bar</Label><input value={header.phone_number||''} onChange={e=>setH('phone_number',e.target.value)} placeholder="+91 9860067776" className={inputCls} /></div>
          <Toggle label="Show phone in top bar" value={!!header.show_phone} onChange={v=>setH('show_phone',v?1:0)} />
        </div>

        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">CTA Button</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Button Text</Label><input value={header.cta_text||''} onChange={e=>setH('cta_text',e.target.value)} placeholder="Get a Quote" className={inputCls} /></div>
            <div><Label>Button URL</Label><input value={header.cta_url||''} onChange={e=>setH('cta_url',e.target.value)} placeholder="/contact" className={inputCls} /></div>
          </div>
        </div>
      </div>
    );

    if (activeTab === 'footer') return (
      <div className="space-y-5">
        {/* Footer preview */}
        <div className="t-card border rounded-xl p-4">
          <p className="text-xs font-semibold t-muted uppercase tracking-wider mb-3">Live Preview</p>
          <div className="rounded-lg overflow-hidden border t-border p-5" style={{backgroundColor: footer.bg_color || '#0f172a'}}>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center"><span className="text-white font-black text-xs">P</span></div>
                  <span className="text-white font-bold text-sm">{settings.site_title || 'Polyester Co.'}</span>
                </div>
                <p className="text-xs leading-relaxed" style={{color: 'rgba(255,255,255,0.5)'}}>{footer.about_text?.substring(0,80) || 'Company description...'}</p>
              </div>
              <div>
                <p className="text-white text-xs font-semibold uppercase mb-2">Quick Links</p>
                {['Home','About','Products','Contact'].map(l => (
                  <p key={l} className="text-xs mb-1" style={{color:'rgba(255,255,255,0.5)'}}>› {l}</p>
                ))}
              </div>
              <div>
                <p className="text-white text-xs font-semibold uppercase mb-2">Contact Us</p>
                <p className="text-xs mb-1" style={{color:'rgba(255,255,255,0.5)'}}>{settings.site_email || 'info@company.com'}</p>
                <p className="text-xs" style={{color:'rgba(255,255,255,0.5)'}}>{settings.site_phone || '+91 9860067776'}</p>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t" style={{borderColor:'rgba(255,255,255,0.1)'}}>
              <p className="text-xs" style={{color:'rgba(255,255,255,0.3)'}}>{footer.copyright_text || `© ${new Date().getFullYear()} All rights reserved.`}</p>
            </div>
          </div>
        </div>

        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Footer Branding</h2>
          <div><Label hint="Leave blank to use site logo">Footer Logo URL</Label><input value={footer.footer_logo||''} onChange={e=>setF('footer_logo',e.target.value)} placeholder="/uploads/footer-logo.png" className={inputCls} /></div>
          <div><Label>About Text</Label><textarea value={footer.about_text||''} onChange={e=>setF('about_text',e.target.value)} rows={3} placeholder="Short company description for footer..." className={`${inputCls} resize-none`} /></div>
          <div><Label>Copyright Text</Label><input value={footer.copyright_text||''} onChange={e=>setF('copyright_text',e.target.value)} placeholder={`© ${new Date().getFullYear()} Company Name. All rights reserved.`} className={inputCls} /></div>
        </div>

        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Colors</h2>
          <div className="grid grid-cols-2 gap-4">
            <ColorField label="Background Color" value={footer.bg_color} onChange={v=>setF('bg_color',v)} hint="Default: dark navy #0f172a" />
            <ColorField label="Text Color" value={footer.text_color} onChange={v=>setF('text_color',v)} hint="Default: white #ffffff" />
          </div>
          <Toggle label="Show Social Media Icons" value={!!footer.show_social} onChange={v=>setF('show_social',v?1:0)} />
        </div>

        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Footer Top Bar</h2>
          <div><Label>Top Bar Title</Label><input value={settings.footer_cta_title||''} onChange={e=>setS('footer_cta_title',e.target.value)} placeholder="Need a Custom Solution?" className={inputCls} /></div>
          <div><Label>Top Bar Description</Label><textarea value={settings.footer_cta_desc||''} onChange={e=>setS('footer_cta_desc',e.target.value)} rows={2} placeholder="Our experts are ready to help you..." className={`${inputCls} resize-none`} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Button Text</Label><input value={settings.footer_cta_button_text||''} onChange={e=>setS('footer_cta_button_text',e.target.value)} placeholder="Get a Free Quote" className={inputCls} /></div>
            <div><Label>Button URL</Label><input value={settings.footer_cta_button_url||''} onChange={e=>setS('footer_cta_button_url',e.target.value)} placeholder="/contact" className={inputCls} /></div>
          </div>
        </div>

        <div className="t-card border rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-semibold t-primary">Footer Section Titles</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Quick Links Title</Label><input value={settings.footer_links_title||''} onChange={e=>setS('footer_links_title',e.target.value)} placeholder="Quick Links" className={inputCls} /></div>
            <div><Label>Products Title</Label><input value={settings.footer_products_title||''} onChange={e=>setS('footer_products_title',e.target.value)} placeholder="Products" className={inputCls} /></div>
            <div><Label>Contact Title</Label><input value={settings.footer_contact_title||''} onChange={e=>setS('footer_contact_title',e.target.value)} placeholder="Contact Info" className={inputCls} /></div>
            <div><Label>Newsletter Title</Label><input value={settings.footer_newsletter_title||''} onChange={e=>setS('footer_newsletter_title',e.target.value)} placeholder="Newsletter" className={inputCls} /></div>
          </div>
          <div><Label>Newsletter Description</Label><textarea value={settings.footer_newsletter_desc||''} onChange={e=>setS('footer_newsletter_desc',e.target.value)} rows={2} placeholder="Subscribe to get updates on our latest products and offers." className={`${inputCls} resize-none`} /></div>
        </div>
      </div>
    );

    if (activeTab === 'social') return (
      <div className="t-card border rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold t-primary">Social Media Links</h2>
        <p className="text-xs t-muted">These appear in the footer and header. Leave blank to hide.</p>
        {[
          { key: 'facebook_url',  label: 'Facebook URL',   placeholder: 'https://facebook.com/yourpage' },
          { key: 'instagram_url', label: 'Instagram URL',  placeholder: 'https://instagram.com/yourpage' },
          { key: 'linkedin_url',  label: 'LinkedIn URL',   placeholder: 'https://linkedin.com/company/...' },
          { key: 'twitter_url',   label: 'Twitter / X URL',placeholder: 'https://twitter.com/yourpage' },
          { key: 'youtube_url',   label: 'YouTube URL',    placeholder: 'https://youtube.com/@yourchannel' },
        ].map(f => (
          <div key={f.key}>
            <Label>{f.label}</Label>
            <input value={settings[f.key]||''} onChange={e=>setS(f.key,e.target.value)} placeholder={f.placeholder} type="url" className={inputCls} />
          </div>
        ))}
      </div>
    );

    if (activeTab === 'design') return (
      <div className="t-card border rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold t-primary">Brand Colors</h2>
        <p className="text-xs t-muted">These colors are used throughout the website frontend.</p>
        <div className="grid grid-cols-2 gap-4">
          <ColorField label="Primary Color" value={settings.primary_color} onChange={v=>setS('primary_color',v)} hint="Main brand color — buttons, links, accents" />
          <ColorField label="Secondary Color" value={settings.secondary_color} onChange={v=>setS('secondary_color',v)} hint="Secondary accent color" />
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold t-primary">Site Settings</h1>
          <p className="t-secondary text-sm mt-0.5">Configure your website appearance and information</p>
        </div>
        <button onClick={handleSave} disabled={saving || loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition">
          <Save size={14} /> {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
        </button>
      </div>

      {saved && <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-sm px-4 py-3 rounded-lg">Settings saved successfully!</div>}

      {/* Tabs */}
      <div className="flex items-center gap-2 flex-wrap">
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.key} onClick={() => { setActiveTab(t.key); setSaved(false); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition border
                ${activeTab === t.key ? 'bg-blue-600 text-white border-blue-600' : 't-card t-border t-secondary hover:t-primary'}`}>
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {renderTab()}
    </div>
  );
}
