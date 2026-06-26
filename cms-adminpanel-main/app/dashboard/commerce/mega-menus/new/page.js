'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { LayoutTemplate, Plus, Sparkles } from 'lucide-react';
import API from '../../../../../lib/api';

function cardClass() {
  return 'rounded-[28px] border border-white/[0.07] bg-[#171b25] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.18)]';
}

function inputClass() {
  return 'w-full rounded-2xl border border-white/[0.08] bg-[#0f131c] px-4 py-3 text-sm text-white outline-none transition focus:border-blue-500/40';
}

function makeSlug(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export default function NewMegaMenuPage() {
  const router = useRouter();
  const [name, setName] = useState('Products Mega Menu');
  const [slug, setSlug] = useState('products-mega-menu');
  const [menuLocation, setMenuLocation] = useState('header');
  const [themeKey, setThemeKey] = useState('corporate-blue');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const previewName = useMemo(() => name || 'Products Mega Menu', [name]);

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setSaving(true);
      setError('');
      const response = await API.post('/admin/product-mega-menus', {
        name,
        slug: slug || makeSlug(name),
        status: 'draft',
        menu_location: menuLocation,
        trigger_type: 'hover',
        layout_type: 'categories-subcategories-products-promo',
        theme_key: themeKey,
        width_mode: 'container',
        container_mode: 'boxed',
        show_promo_panel: 1,
        show_footer_strip: 1,
        animation_type: 'fade-slide',
        open_delay_ms: 120,
        close_delay_ms: 180,
        is_active: 1
      });

      const created = response.data?.data;
      if (created?.id) {
        router.push(`/dashboard/commerce/mega-menus/${created.id}/edit`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Simple mega menu create nahi ho paya.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className={cardClass()}>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
              <Sparkles size={13} />
              Simple Builder
            </div>
            <h1 className="mt-4 text-3xl font-semibold text-white">Create Product Mega Menu</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-400">
              Yahan sirf simple shell create hoga. Baaki category cards, promo panel aur preview next screen par set karoge.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/dashboard/commerce/mega-menus" className="inline-flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#10141d] px-4 py-2.5 text-sm text-gray-200 hover:bg-white/[0.04]">
              Back
            </Link>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-60">
              <Plus size={14} />
              {saving ? 'Creating...' : 'Create Builder'}
            </button>
          </div>
        </div>
      </section>

      {error ? <div className="rounded-[28px] border border-rose-500/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">{error}</div> : null}

      <div className="grid gap-6 xl:grid-cols-[0.9fr,1.1fr]">
        <section className={cardClass()}>
          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">Builder name</span>
              <input className={inputClass()} value={name} onChange={(event) => {
                setName(event.target.value);
                setSlug(makeSlug(event.target.value));
              }} />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">Slug</span>
              <input className={inputClass()} value={slug} onChange={(event) => setSlug(makeSlug(event.target.value))} />
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">Menu location</span>
              <select className={inputClass()} value={menuLocation} onChange={(event) => setMenuLocation(event.target.value)}>
                <option value="header">header</option>
                <option value="footer">footer</option>
                <option value="sidebar">sidebar</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">Theme</span>
              <select className={inputClass()} value={themeKey} onChange={(event) => setThemeKey(event.target.value)}>
                <option value="corporate-blue">Corporate Blue</option>
                <option value="clean-white">Clean White</option>
                <option value="sharp-commerce">Sharp Commerce</option>
                <option value="brochure-heavy">Brochure Heavy</option>
              </select>
            </label>
          </div>
        </section>

        <section className={cardClass()}>
          <div className="flex items-center gap-3">
            <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-300">
              <LayoutTemplate size={20} />
            </div>
            <div>
              <div className="text-xl font-semibold text-white">{previewName}</div>
              <div className="mt-1 text-sm text-gray-400">Fixed simple layout: categories, subcategories, products, promo.</div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">What you will set next</div>
              <div className="mt-3 space-y-2 text-sm text-gray-300">
                <div>Category cards</div>
                <div>Auto subcategories</div>
                <div>Auto products</div>
                <div>Promo image and CTA</div>
                <div>Responsive preview</div>
              </div>
            </div>
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">Builder style</div>
              <div className="mt-3 space-y-2 text-sm text-gray-300">
                <div>Simple controls only</div>
                <div>No heavy manual mapping</div>
                <div>PNG or SVG icon upload</div>
                <div>Image reference style preview</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
