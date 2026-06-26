'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  CheckCircle2,
  Copy,
  LayoutTemplate,
  Plus,
  RefreshCcw,
  Search,
  Sparkles,
  Trash2
} from 'lucide-react';
import {
  deleteProductMegaMenu,
  duplicateProductMegaMenu,
  listProductMegaMenus,
  publishProductMegaMenu,
  unpublishProductMegaMenu
} from '../../../../lib/productMegaMenus';

function statusBadge(status) {
  const map = {
    published: 'border-emerald-500/20 bg-emerald-500/15 text-emerald-300',
    archived: 'border-amber-500/20 bg-amber-500/15 text-amber-300',
    draft: 'border-slate-500/20 bg-slate-500/15 text-slate-300'
  };
  return `inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${map[status] || map.draft}`;
}

function cardClass() {
  return 'rounded-3xl border border-white/[0.07] bg-[#171b25] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.18)]';
}

function buttonClass(kind = 'soft') {
  if (kind === 'primary') return 'inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500';
  if (kind === 'danger') return 'inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-rose-500';
  return 'inline-flex items-center gap-2 rounded-2xl border border-white/[0.08] bg-[#10141d] px-4 py-2.5 text-sm text-gray-200 hover:bg-white/[0.04]';
}

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div className="text-[11px] uppercase tracking-[0.18em] text-gray-500">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
      {hint ? <div className="mt-1 text-xs text-gray-500">{hint}</div> : null}
    </div>
  );
}

export default function CommerceMegaMenusPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  async function loadData() {
    try {
      setLoading(true);
      setError('');
      const response = await listProductMegaMenus();
      setItems(response?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Mega menus load nahi ho paye.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => {
    return {
      total: items.length,
      published: items.filter((item) => item.status === 'published').length,
      draft: items.filter((item) => item.status === 'draft').length,
      archived: items.filter((item) => item.status === 'archived').length
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const haystack = [item.name, item.slug, item.layout_type, item.theme_key, item.menu_location].join(' ').toLowerCase();
      const matchesQuery = haystack.includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, query, statusFilter]);

  async function handleAction(action, item) {
    try {
      setError('');
      setNotice('');
      if (action === 'publish') await publishProductMegaMenu(item.id);
      if (action === 'unpublish') await unpublishProductMegaMenu(item.id);
      if (action === 'delete') await deleteProductMegaMenu(item.id);
      if (action === 'duplicate') {
        const name = window.prompt('Duplicate builder name', `${item.name} Copy`);
        if (!name) return;
        const slug = window.prompt('Duplicate builder slug', `${item.slug}-copy`);
        if (!slug) return;
        await duplicateProductMegaMenu(item.id, { name, slug });
      }
      setNotice(`${action} complete`);
      await loadData();
    } catch (err) {
      const details = err.response?.data?.errors?.map((entry) => entry.message).join(', ');
      setError(details || err.response?.data?.message || err.message || `${action} fail ho gaya.`);
    }
  }

  return (
    <div className="space-y-6">
      <section className={cardClass()}>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
              <Sparkles size={13} />
              Product Mega Menu Builder
            </div>
            <h1 className="mt-4 text-3xl font-semibold text-white">Commerce Mega Menus</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-gray-400">
              Separate builder module for category, subcategory, products and promo-driven mega menus. Existing live menu logic untouched rahegi; yahan se sirf attached mega menu configs manage honge.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={loadData} className={buttonClass()}>
              <RefreshCcw size={14} />
              Refresh
            </button>
            <Link href="/dashboard/commerce/mega-menus/new" className={buttonClass('primary')}>
              <Plus size={14} />
              Create Mega Menu
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total builders" value={stats.total} hint="All product mega menu records" />
          <StatCard label="Published" value={stats.published} hint="Live menu bindings" />
          <StatCard label="Draft" value={stats.draft} hint="Work in progress builders" />
          <StatCard label="Archived" value={stats.archived} hint="Inactive preserved builders" />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr,220px]">
        <div className={cardClass()}>
          <div className="relative">
            <Search size={15} className="absolute left-4 top-3.5 text-gray-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, slug, layout, theme or location"
              className="w-full rounded-2xl border border-white/[0.08] bg-[#10141d] px-11 py-3 text-sm text-white outline-none"
            />
          </div>
        </div>
        <div className={cardClass()}>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full rounded-2xl border border-white/[0.08] bg-[#10141d] px-4 py-3 text-sm text-white outline-none">
            <option value="all">All status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </section>

      {error ? <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">{error}</div> : null}
      {notice ? <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-200">{notice}</div> : null}

      <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-3">
        {loading
          ? Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-64 animate-pulse rounded-3xl bg-[#171b25]" />)
          : filteredItems.length
            ? filteredItems.map((item) => (
              <article key={item.id} className={`${cardClass()} transition hover:bg-[#1b2030]`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-300">
                    <LayoutTemplate size={20} />
                  </div>
                  <span className={statusBadge(item.status)}>{item.status || 'draft'}</span>
                </div>

                <div className="mt-5">
                  <h2 className="text-xl font-semibold text-white">{item.name}</h2>
                  <p className="mt-2 text-sm text-gray-400">Slug: {item.slug}</p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-gray-400">
                  <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-3">
                    <div className="text-gray-500">Layout</div>
                    <div className="mt-1 text-gray-200">{item.layout_type}</div>
                  </div>
                  <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-3">
                    <div className="text-gray-500">Theme</div>
                    <div className="mt-1 text-gray-200">{item.theme_key}</div>
                  </div>
                  <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-3">
                    <div className="text-gray-500">Location</div>
                    <div className="mt-1 text-gray-200">{item.menu_location}</div>
                  </div>
                  <div className="rounded-2xl border border-white/[0.06] bg-[#10141d] p-3">
                    <div className="text-gray-500">Trigger</div>
                    <div className="mt-1 text-gray-200">{item.trigger_type}</div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/dashboard/commerce/mega-menus/${item.id}/edit`} className={buttonClass('primary')}>
                    Open Builder
                    <ArrowRight size={14} />
                  </Link>
                  <button type="button" onClick={() => handleAction(item.status === 'published' ? 'unpublish' : 'publish', item)} className={buttonClass()}>
                    {item.status === 'published' ? <Archive size={14} /> : <CheckCircle2 size={14} />}
                    {item.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" onClick={() => handleAction('duplicate', item)} className={buttonClass()}>
                    <Copy size={14} />
                    Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm('Delete this mega menu?')) return;
                      handleAction('delete', item);
                    }}
                    className={buttonClass('danger')}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </article>
            ))
            : (
              <div className="xl:col-span-2 2xl:col-span-3">
                <section className={cardClass()}>
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-blue-200">
                        <Sparkles size={13} />
                        No Mega Menu Yet
                      </div>
                      <h2 className="mt-4 text-2xl font-semibold text-white">Simple product mega menu abhi create nahi hua</h2>
                      <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-400">
                        Builder simple rakha gaya hai. Ek menu banao, category select karo, aur preview me auto subcategories plus products dekh lo.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={loadData} className={buttonClass()}>
                        <RefreshCcw size={14} />
                        Reload
                      </button>
                      <Link href="/dashboard/commerce/mega-menus/new" className={buttonClass('primary')}>
                        <Plus size={14} />
                        Create First Menu
                      </Link>
                    </div>
                  </div>
                </section>
              </div>
            )}
      </div>
    </div>
  );
}
