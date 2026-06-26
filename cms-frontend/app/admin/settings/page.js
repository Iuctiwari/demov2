'use client';
import { useState, useEffect, useRef } from 'react';
import { getApiOrigin } from '../../../lib/runtime-url';

const TABS = [
  { id: 'general',  label: 'General',       icon: '⚙️' },
  { id: 'header',   label: 'Header/Navbar',  icon: '🔝' },
  { id: 'footer',   label: 'Footer',         icon: '⬇️' },
  { id: 'social',   label: 'Social Media',   icon: '🔗' },
  { id: 'menus',    label: 'Navigation',     icon: '☰'  },
  { id: 'design',   label: 'Colors',         icon: '🎨' },
];

export default function SettingsPage() {
  const [tab, setTab]         = useState('general');
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [uploading, setUploading] = useState('');
  const fileRef               = useRef();
  const [uploadField, setUploadField] = useState('');

  // Data states
  const [site, setSite]     = useState({});
  const [header, setHeader] = useState({});
  const [footer, setFooter] = useState({});
  const [menus, setMenus]   = useState([]);
  const [newItem, setNewItem] = useState({ menu_id:'', label:'', url:'/', target:'_self' });
  const [loading, setLoading] = useState(true);

  const API = getApiOrigin();
  const getToken = () => localStorage.getItem('token');
  const authH = () => ({ 'Authorization': 'Bearer ' + getToken(), 'Content-Type': 'application/json' });

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [sRes, hRes, fRes, mRes] = await Promise.all([
        fetch(`${API}/api/settings/site`, { headers: authH() }),
        fetch(`${API}/api/settings/header`, { headers: authH() }),
        fetch(`${API}/api/settings/footer`, { headers: authH() }),
        fetch(`${API}/api/menus/admin/all`, { headers: authH() }),
      ]);
      const [sData, hData, fData, mData] = await Promise.all([sRes.json(), hRes.json(), fRes.json(), mRes.json()]);
      if (sData.success) setSite(sData.data);
      if (hData.success) setHeader(hData.data);
      if (fData.success) setFooter(fData.data);
      if (mData.success) setMenus(mData.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  async function uploadImage(file, fieldSetter, fieldKey) {
    setUploading(fieldKey);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('alt_text', fieldKey);
    try {
      const res  = await fetch(`${API}/api/media/upload`, { method:'POST', headers:{ 'Authorization':'Bearer '+getToken() }, body:fd });
      const data = await res.json();
      if (data.success) fieldSetter(prev => ({ ...prev, [fieldKey]: data.data.url }));
    } catch { alert('Upload failed'); }
    finally { setUploading(''); }
  }

  function triggerUpload(fieldSetter, fieldKey) {
    setUploadField({ fieldSetter, fieldKey });
    fileRef.current.click();
  }

  // ─── SAVE FUNCTIONS ─────────────────────────────────
  async function saveSite() {
    setSaving(true);
    try {
      await fetch(`${API}/api/settings/site`, { method:'PUT', headers:authH(), body:JSON.stringify(site) });
      flash();
    } catch { alert('Error saving'); }
    finally { setSaving(false); }
  }

  async function saveHeader() {
    setSaving(true);
    try {
      await fetch(`${API}/api/settings/header`, { method:'PUT', headers:authH(), body:JSON.stringify(header) });
      flash();
    } catch { alert('Error saving'); }
    finally { setSaving(false); }
  }

  async function saveFooter() {
    setSaving(true);
    try {
      await fetch(`${API}/api/settings/footer`, { method:'PUT', headers:authH(), body:JSON.stringify(footer) });
      flash();
    } catch { alert('Error saving'); }
    finally { setSaving(false); }
  }

  async function saveSocial() {
    setSaving(true);
    try {
      const socialKeys = ['facebook_url','instagram_url','linkedin_url','twitter_url','youtube_url'];
      const payload = {};
      socialKeys.forEach(k => { payload[k] = site[k] || ''; });
      await fetch(`${API}/api/settings/site`, { method:'PUT', headers:authH(), body:JSON.stringify(payload) });
      flash();
    } catch { alert('Error saving'); }
    finally { setSaving(false); }
  }

  async function saveDesign() {
    setSaving(true);
    try {
      const payload = { primary_color: site.primary_color, secondary_color: site.secondary_color };
      await fetch(`${API}/api/settings/site`, { method:'PUT', headers:authH(), body:JSON.stringify(payload) });
      flash();
    } catch { alert('Error saving'); }
    finally { setSaving(false); }
  }

  async function addMenuItem() {
    if (!newItem.menu_id || !newItem.label || !newItem.url) return alert('Fill menu, label and URL');
    try {
      await fetch(`${API}/api/menus/item`, { method:'POST', headers:authH(), body:JSON.stringify(newItem) });
      setNewItem({ menu_id:'', label:'', url:'/', target:'_self' });
      loadAll();
    } catch { alert('Error adding item'); }
  }

  async function deleteMenuItem(id) {
    if (!confirm('Delete this menu item?')) return;
    try {
      await fetch(`${API}/api/menus/item/${id}`, { method:'DELETE', headers:authH() });
      loadAll();
    } catch { alert('Error deleting'); }
  }

  async function toggleMenuItemActive(item) {
    try {
      await fetch(`${API}/api/menus/item/${item.id}`, {
        method:'PUT', headers:authH(),
        body:JSON.stringify({ ...item, is_active: item.is_active ? 0 : 1 })
      });
      loadAll();
    } catch { console.error('Error toggling'); }
  }

  function flash() { setSaved(true); setTimeout(() => setSaved(false), 2500); }

  // ─── FIELD COMPONENTS ───────────────────────────────
  const Field = ({ label, hint, value, onChange, type='text', placeholder }) => (
    <div>
      <label className="block text-sm text-gray-300 mb-1.5 font-medium">{label}</label>
      {hint && <p className="text-xs text-gray-500 mb-1.5">{hint}</p>}
      <input type={type} value={value||''} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:border-blue-500 outline-none transition" />
    </div>
  );

  const TextArea = ({ label, hint, value, onChange, rows=3, placeholder }) => (
    <div>
      <label className="block text-sm text-gray-300 mb-1.5 font-medium">{label}</label>
      {hint && <p className="text-xs text-gray-500 mb-1.5">{hint}</p>}
      <textarea value={value||''} onChange={e => onChange(e.target.value)} rows={rows} placeholder={placeholder}
        className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:border-blue-500 outline-none resize-none transition" />
    </div>
  );

  const ImageField = ({ label, hint, value, onChange, fieldKey, stateUpdater }) => (
    <div>
      <label className="block text-sm text-gray-300 mb-1.5 font-medium">{label}</label>
      {hint && <p className="text-xs text-gray-500 mb-1.5">{hint}</p>}
      {value ? (
        <div className="relative inline-block">
          <img src={value} alt={label} className="h-16 rounded-xl border border-gray-700 object-contain bg-gray-800 px-2" />
          <button onClick={() => onChange('')}
            className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">✕</button>
        </div>
      ) : (
        <button type="button" onClick={() => triggerUpload(stateUpdater, fieldKey)}
          className="flex items-center gap-2 bg-gray-800 border border-dashed border-gray-600 hover:border-blue-500 text-gray-400 hover:text-white text-sm px-4 py-2.5 rounded-xl transition">
          {uploading === fieldKey ? '⏳ Uploading...' : '📤 Upload Image'}
        </button>
      )}
    </div>
  );

  const Toggle = ({ label, hint, value, onChange }) => (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm text-gray-300 font-medium">{label}</p>
        {hint && <p className="text-xs text-gray-500 mt-0.5">{hint}</p>}
      </div>
      <button type="button" onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${value ? 'bg-blue-600' : 'bg-gray-600'}`}>
        <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${value ? 'left-5' : 'left-0.5'}`} />
      </button>
    </div>
  );

  const ColorField = ({ label, value, onChange }) => (
    <div>
      <label className="block text-sm text-gray-300 mb-1.5 font-medium">{label}</label>
      <div className="flex items-center gap-3">
        <input type="color" value={value||'#2563eb'} onChange={e => onChange(e.target.value)}
          className="w-10 h-10 rounded-lg border border-gray-700 cursor-pointer bg-gray-800" />
        <input value={value||''} onChange={e => onChange(e.target.value)} placeholder="#2563eb"
          className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:border-blue-500 outline-none transition" />
      </div>
    </div>
  );

  const SocialField = ({ platform, icon, value, onChange }) => (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-lg flex-shrink-0">{icon}</div>
      <div className="flex-1">
        <input value={value||''} onChange={e => onChange(e.target.value)} placeholder={`https://www.${platform}.com/yourpage`}
          className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white text-sm focus:border-blue-500 outline-none transition" />
      </div>
    </div>
  );

  const SaveBtn = ({ onClick, disabled }) => (
    <button onClick={onClick} disabled={disabled || saving}
      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-medium text-sm transition">
      {saving ? '⏳ Saving...' : saved ? '✅ Saved!' : '💾 Save Changes'}
    </button>
  );

  const Section = ({ title, children }) => (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-5">
      <h3 className="text-base font-semibold text-white mb-5 pb-4 border-b border-gray-800">{title}</h3>
      <div className="space-y-5">{children}</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hidden file input */}
      <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.webp,.gif,.svg,image/*" className="hidden"
        onChange={e => {
          if (e.target.files[0] && uploadField) {
            uploadImage(e.target.files[0], uploadField.fieldSetter, uploadField.fieldKey);
          }
          e.target.value = '';
        }} />

      {/* Header */}
      <div className="border-b border-gray-800 px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Settings</h1>
            <p className="text-gray-400 text-sm mt-0.5">Control every part of your website's appearance and content</p>
          </div>
          {saved && (
            <div className="bg-green-900/50 border border-green-700 text-green-300 text-sm px-4 py-2 rounded-xl flex items-center gap-2">
              ✅ Changes saved successfully
            </div>
          )}
        </div>
      </div>

      <div className="flex">
        {/* Sidebar Tabs */}
        <div className="w-56 border-r border-gray-800 min-h-screen p-4 flex-shrink-0">
          <nav className="space-y-1">
            {TABS.map(t => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition text-left ${tab===t.id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                <span>{t.icon}</span> {t.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 max-w-3xl">
          {loading ? (
            <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-gray-800 rounded-2xl animate-pulse" />)}</div>
          ) : (

            /* ─── GENERAL ─────────────────────────────── */
            tab === 'general' ? (
              <>
                <Section title="Site Identity">
                  <Field label="Site Title" value={site.site_title} onChange={v => setSite(s=>({...s,site_title:v}))} placeholder="My Company Name" />
                  <Field label="Site Tagline" value={site.site_tagline} onChange={v => setSite(s=>({...s,site_tagline:v}))} placeholder="Quality products since..." />
                  <ImageField label="Logo" hint="Allowed: JPG, JPEG, PNG, WEBP, GIF, SVG (PNG transparent recommended), ~240×60px" value={site.logo_url} onChange={v => setSite(s=>({...s,logo_url:v}))} fieldKey="logo_url" stateUpdater={setSite} />
                  <ImageField label="Favicon" hint="Small icon shown in browser tab, 32×32px ICO or PNG" value={site.favicon_url} onChange={v => setSite(s=>({...s,favicon_url:v}))} fieldKey="favicon_url" stateUpdater={setSite} />
                </Section>
                <Section title="Contact Information">
                  <Field label="Email Address" type="email" value={site.site_email} onChange={v => setSite(s=>({...s,site_email:v}))} placeholder="info@company.com" />
                  <Field label="Phone Number" value={site.site_phone} onChange={v => setSite(s=>({...s,site_phone:v}))} placeholder="+91 9860067776" />
                  <TextArea label="Address" value={site.site_address} onChange={v => setSite(s=>({...s,site_address:v}))} rows={2} placeholder="123 Industrial Area, City, State - 000000" />
                </Section>
                <Section title="Footer Text">
                  <Field label="Copyright Text" value={site.footer_text} onChange={v => setSite(s=>({...s,footer_text:v}))} placeholder="© 2025 Company. All rights reserved." />
                  <Field label="Google Analytics ID" value={site.google_analytics_id} onChange={v => setSite(s=>({...s,google_analytics_id:v}))} placeholder="G-XXXXXXXXXX" />
                </Section>
                <SaveBtn onClick={saveSite} />
              </>
            )

            /* ─── HEADER ──────────────────────────────── */
            : tab === 'header' ? (
              <>
                <Section title="Logo">
                  <ImageField label="Header Logo" hint="Will override the general logo for the navbar" value={header.logo_url} onChange={v => setHeader(h=>({...h,logo_url:v}))} fieldKey="header_logo" stateUpdater={setHeader} />
                  <Field label="Logo Alt Text" value={header.logo_alt} onChange={v => setHeader(h=>({...h,logo_alt:v}))} placeholder="Company Logo" />
                </Section>
                <Section title="Appearance">
                  <ColorField label="Navbar Background Color" value={header.bg_color} onChange={v => setHeader(h=>({...h,bg_color:v}))} />
                  <ColorField label="Text / Link Color" value={header.text_color} onChange={v => setHeader(h=>({...h,text_color:v}))} />
                  <Toggle label="Sticky Navbar" hint="Navbar stays visible when scrolling down" value={!!header.is_sticky} onChange={v => setHeader(h=>({...h,is_sticky:v?1:0}))} />
                </Section>
                <Section title="CTA Button (top right)">
                  <Field label="Button Text" value={header.cta_text} onChange={v => setHeader(h=>({...h,cta_text:v}))} placeholder="Get a Quote" />
                  <Field label="Button Link URL" value={header.cta_url} onChange={v => setHeader(h=>({...h,cta_url:v}))} placeholder="/contact" />
                </Section>
                <Section title="Phone in Navbar">
                  <Toggle label="Show Phone Number" hint="Display phone in top bar" value={!!header.show_phone} onChange={v => setHeader(h=>({...h,show_phone:v?1:0}))} />
                  <Field label="Phone Number" value={header.phone_number} onChange={v => setHeader(h=>({...h,phone_number:v}))} placeholder="+91 9860067776" />
                </Section>
                <SaveBtn onClick={saveHeader} />
              </>
            )

            /* ─── FOOTER ──────────────────────────────── */
            : tab === 'footer' ? (
              <>
                <Section title="Footer Logo & Branding">
                  <ImageField label="Footer Logo" hint="Can be a white/inverted version of your logo" value={footer.footer_logo} onChange={v => setFooter(f=>({...f,footer_logo:v}))} fieldKey="footer_logo" stateUpdater={setFooter} />
                  <TextArea label="About Text" hint="Short company description shown in footer" value={footer.about_text} onChange={v => setFooter(f=>({...f,about_text:v}))} rows={3} placeholder="We are a leading manufacturer of polyester products..." />
                  <Field label="Copyright Text" value={footer.copyright_text} onChange={v => setFooter(f=>({...f,copyright_text:v}))} placeholder="© 2025 Company. All Rights Reserved." />
                </Section>
                <Section title="Footer Appearance">
                  <ColorField label="Background Color" value={footer.bg_color} onChange={v => setFooter(f=>({...f,bg_color:v}))} />
                  <ColorField label="Text Color" value={footer.text_color} onChange={v => setFooter(f=>({...f,text_color:v}))} />
                  <Toggle label="Show Social Icons" hint="Display social media links in footer" value={!!footer.show_social} onChange={v => setFooter(f=>({...f,show_social:v?1:0}))} />
                </Section>
                <SaveBtn onClick={saveFooter} />
              </>
            )

            /* ─── SOCIAL ──────────────────────────────── */
            : tab === 'social' ? (
              <>
                <div className="bg-blue-950/40 border border-blue-800/50 rounded-xl p-4 mb-5">
                  <p className="text-blue-300 text-sm">These links appear in the top bar and footer. Leave blank to hide any platform.</p>
                </div>
                <Section title="Social Media Links">
                  <SocialField platform="facebook"  icon="📘" value={site.facebook_url}  onChange={v => setSite(s=>({...s,facebook_url:v}))} />
                  <SocialField platform="instagram"  icon="📸" value={site.instagram_url}  onChange={v => setSite(s=>({...s,instagram_url:v}))} />
                  <SocialField platform="linkedin"   icon="💼" value={site.linkedin_url}   onChange={v => setSite(s=>({...s,linkedin_url:v}))} />
                  <SocialField platform="twitter"    icon="🐦" value={site.twitter_url}    onChange={v => setSite(s=>({...s,twitter_url:v}))} />
                  <SocialField platform="youtube"    icon="▶️" value={site.youtube_url}    onChange={v => setSite(s=>({...s,youtube_url:v}))} />
                </Section>
                <SaveBtn onClick={saveSocial} />
              </>
            )

            /* ─── MENUS / NAVIGATION ──────────────────── */
            : tab === 'menus' ? (
              <>
                <div className="bg-amber-950/40 border border-amber-800/50 rounded-xl p-4 mb-5 text-amber-300 text-sm">
                  💡 Menu items here control what appears in your website's navbar and footer navigation. Changes apply instantly.
                </div>

                {menus.map(menu => (
                  <Section key={menu.id} title={`${menu.name} (${menu.location})`}>
                    {menu.items?.length === 0 ? (
                      <p className="text-gray-500 text-sm">No items yet</p>
                    ) : (
                      <div className="space-y-1.5">
                        {menu.items?.map(item => (
                          <div key={item.id} className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-2.5 border border-gray-700">
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-sm font-medium">{item.label}</p>
                              <p className="text-gray-500 text-xs">{item.url}</p>
                            </div>
                            <button onClick={() => toggleMenuItemActive(item)}
                              className={`text-xs px-2.5 py-1 rounded-full ${item.is_active ? 'bg-green-900/50 text-green-400' : 'bg-gray-700 text-gray-500'}`}>
                              {item.is_active ? 'Active' : 'Hidden'}
                            </button>
                            <button onClick={() => deleteMenuItem(item.id)} className="text-red-400 hover:text-red-300 text-sm px-2 transition">✕</button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add item inline */}
                    <div className="mt-4 pt-4 border-t border-gray-700">
                      <p className="text-xs text-gray-500 mb-3 font-medium uppercase tracking-wider">Add Item to {menu.name}</p>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">Label</label>
                          <input value={newItem.menu_id === String(menu.id) ? newItem.label : ''}
                            onChange={e => setNewItem({ menu_id:String(menu.id), label:e.target.value, url:newItem.url, target:newItem.target })}
                            placeholder="e.g. Products"
                            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">URL</label>
                          <input value={newItem.menu_id === String(menu.id) ? newItem.url : '/'}
                            onChange={e => setNewItem(n => ({ ...n, url:e.target.value }))}
                            placeholder="/products"
                            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-blue-500" />
                        </div>
                      </div>
                      <div className="flex gap-3 mt-3">
                        <select value={newItem.menu_id === String(menu.id) ? newItem.target : '_self'}
                          onChange={e => setNewItem(n => ({ ...n, target:e.target.value }))}
                          className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white outline-none">
                          <option value="_self">Same Tab</option>
                          <option value="_blank">New Tab</option>
                        </select>
                        <button onClick={() => {
                          setNewItem(n => ({ ...n, menu_id:String(menu.id) }));
                          setTimeout(addMenuItem, 50);
                        }}
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 rounded-xl transition font-medium">
                          + Add to {menu.name}
                        </button>
                      </div>
                    </div>
                  </Section>
                ))}
              </>
            )

            /* ─── DESIGN / COLORS ─────────────────────── */
            : tab === 'design' ? (
              <>
                <div className="bg-blue-950/40 border border-blue-800/50 rounded-xl p-4 mb-5">
                  <p className="text-blue-300 text-sm">Brand colors used across the website (buttons, accents, highlights). Changes apply to the frontend after saving.</p>
                </div>
                <Section title="Brand Colors">
                  <ColorField label="Primary Color" value={site.primary_color} onChange={v => setSite(s=>({...s,primary_color:v}))} />
                  <ColorField label="Secondary Color" value={site.secondary_color} onChange={v => setSite(s=>({...s,secondary_color:v}))} />
                </Section>
                <Section title="Preview">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 p-4 rounded-xl text-white text-sm font-medium text-center" style={{ background: site.primary_color || '#2563eb' }}>
                      Primary Color Button
                    </div>
                    <div className="flex-1 p-4 rounded-xl text-white text-sm font-medium text-center" style={{ background: site.secondary_color || '#1e40af' }}>
                      Secondary Color
                    </div>
                  </div>
                </Section>
                <SaveBtn onClick={saveDesign} />
              </>
            )

            : null
          )}
        </div>
      </div>
    </div>
  );
}
