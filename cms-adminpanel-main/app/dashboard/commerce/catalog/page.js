'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import API from '../../../../lib/api';
import { Layers3, Search, ArrowRight } from 'lucide-react';

function mediaPreviewUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;

  const api = (process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined'
    ? `${window.location.protocol}//${window.location.hostname}:5000/api`
    : 'http://localhost:5000/api'
  )).replace(/\/api\/?$/, '');

  return raw.startsWith('/') ? `${api}${raw}` : raw;
}

export default function CommerceCatalogPage() {
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catalog, setCatalog] = useState({ grouped: [], totals: { all_products: 0, status_counts: {} } });

  useEffect(() => {
    fetchCatalog('');
  }, []);

  async function fetchCatalog(nextSearch) {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (nextSearch) query.set('search', nextSearch);
      const res = await API.get(`/admin/product-display/catalog/list?${query.toString()}`);
      setCatalog(res.data?.data || { grouped: [], totals: { all_products: 0, status_counts: {} } });
    } catch (_) {
      setCatalog({ grouped: [], totals: { all_products: 0, status_counts: {} } });
    } finally {
      setLoading(false);
    }
  }

  const grouped = useMemo(() => catalog.grouped || [], [catalog]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Category-wise Product Catalog</h2>
          <p className="text-sm text-gray-500 mt-1">
            Separate catalog screen to browse products by category and subcategory with grouped listing.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Products</p>
            <p className="text-lg font-bold text-white mt-1">{catalog.totals?.all_products || 0}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Categories</p>
            <p className="text-lg font-bold text-white mt-1">{catalog.totals?.categories || 0}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Subcategories</p>
            <p className="text-lg font-bold text-white mt-1">{catalog.totals?.subcategories || 0}</p>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-gray-500">Active</p>
            <p className="text-lg font-bold text-white mt-1">{catalog.totals?.status_counts?.active || 0}</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') fetchCatalog(search);
          }}
          placeholder="Search category, subcategory, product name or SKU..."
          className="w-full bg-[#1a1d27] border border-white/[0.08] text-gray-200 text-sm rounded-xl pl-9 pr-4 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
        />
      </div>

      {loading ? (
        <div className="py-24 text-center text-sm text-gray-500">Loading category catalog...</div>
      ) : grouped.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] py-24 text-center">
          <Layers3 size={36} className="text-gray-700 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">No catalog groups found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <div key={`${group.category_id || 'uncat'}-${group.subcategory_id || 'none'}`} className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-5 py-4 border-b border-white/[0.06]">
                <div>
                  <h3 className="text-base font-semibold text-white">{group.category_name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{group.subcategory_name || 'No subcategory'} • {group.total_products} products</p>
                </div>
                <Link href={`/dashboard/commerce/products?category=${group.category_id || ''}&subcategory=${group.subcategory_id || ''}`} className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300">
                  Open filtered table <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 p-4">
                {group.products.map((product) => (
                  <div key={product.id} className="rounded-xl border border-white/[0.06] bg-[#11151f] p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-black/20 border border-white/10">
                        {product.featured_image ? <img src={mediaPreviewUrl(product.featured_image)} alt="" className="w-full h-full object-cover" /> : null}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-100 truncate">{product.name}</p>
                        <p className="text-xs text-gray-500 truncate">{product.sku || 'No SKU'}</p>
                        <p className="text-xs text-emerald-400 mt-1">{product.price || 'Price not set'}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-[11px] px-2 py-1 rounded-full bg-white/5 text-gray-300 capitalize">{product.status}</span>
                      <Link href={`/dashboard/commerce/products/${product.id}/edit`} className="text-xs text-blue-400 hover:text-blue-300">
                        Edit Product
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
