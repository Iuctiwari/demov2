'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import API from '../../lib/api';
import {
  Package, Newspaper, MessageSquare, Image,
  Tag, Star, TrendingUp, ArrowRight, Clock,
  Globe, Film, Briefcase
} from 'lucide-react';

const statCards = [
  { label: 'Products',     key: 'products',     icon: Package,       color: 'from-blue-500 to-blue-700',    href: '/dashboard/products' },
  { label: 'Categories',   key: 'categories',   icon: Tag,           color: 'from-violet-500 to-violet-700', href: '/dashboard/categories' },
  { label: 'Blogs',        key: 'blogs',        icon: Newspaper,     color: 'from-emerald-500 to-emerald-700',href: '/dashboard/blogs' },
  { label: 'Inquiries',    key: 'inquiries',    icon: MessageSquare, color: 'from-red-500 to-red-700',      href: '/dashboard/inquiries' },
  { label: 'Media Files',  key: 'media',        icon: Image,         color: 'from-amber-500 to-amber-700',  href: '/dashboard/media' },
  { label: 'Testimonials', key: 'testimonials', icon: Star,          color: 'from-pink-500 to-pink-700',    href: '/dashboard/testimonials' },
  { label: 'Portfolio',    key: 'portfolio',    icon: Globe,         color: 'from-teal-500 to-teal-700',    href: '/dashboard/portfolio' },
  { label: 'Gallery',      key: 'gallery',      icon: Film,          color: 'from-orange-500 to-orange-700',href: '/dashboard/gallery' },
];

const quickActions = [
  { label: 'Add Product',    href: '/dashboard/products/new',   icon: Package,   desc: 'Create new product listing' },
  { label: 'Write Blog',     href: '/dashboard/blogs/new',      icon: Newspaper, desc: 'Publish a new blog post' },
  { label: 'Add Service',    href: '/dashboard/services/new',   icon: Briefcase, desc: 'Add a service offering' },
  { label: 'View Inquiries', href: '/dashboard/inquiries',      icon: MessageSquare, desc: 'Check new messages' },
];

export default function DashboardPage() {
  const [counts, setCounts]   = useState({});
  const [loading, setLoading] = useState(true);
  const [user, setUser]       = useState(null);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (u) setUser(JSON.parse(u));

    const fetchAll = async () => {
      try {
        const results = await Promise.allSettled([
          API.get('/products/admin/all'),
          API.get('/categories'),
          API.get('/blogs/admin/all'),
          API.get('/inquiries'),
          API.get('/media'),
          API.get('/testimonials/admin/all'),
          API.get('/portfolio/admin/all'),
          API.get('/gallery/admin/all'),
        ]);
        setCounts({
          products:     results[0].value?.data?.data?.length || 0,
          categories:   results[1].value?.data?.data?.length || 0,
          blogs:        results[2].value?.data?.data?.length || 0,
          inquiries:    results[3].value?.data?.data?.length || 0,
          media:        results[4].value?.data?.data?.length || 0,
          testimonials: results[5].value?.data?.data?.length || 0,
          portfolio:    results[6].value?.data?.data?.length || 0,
          gallery:      results[7].value?.data?.data?.length || 0,
        });
      } catch (e) {}
      setLoading(false);
    };
    fetchAll();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="max-w-6xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">{greeting}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-1.5">
          <TrendingUp size={14} className="text-blue-400" />
          <span className="text-blue-400 text-xs font-medium">CMS Active</span>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.key}
              href={s.href}
              className="group bg-[#1a1d27] border border-white/[0.06] rounded-xl p-4 hover:border-white/20 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${s.color} flex items-center justify-center shadow-lg`}>
                  <Icon size={15} className="text-white" />
                </div>
                <ArrowRight size={13} className="text-gray-600 group-hover:text-gray-400 transition" />
              </div>
              <p className="text-2xl font-bold text-white mb-0.5">
                {loading ? <span className="text-gray-600 animate-pulse">—</span> : counts[s.key] ?? 0}
              </p>
              <p className="text-xs text-gray-500">{s.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick actions + recent */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Quick actions */}
        <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Clock size={14} className="text-blue-400" /> Quick Actions
          </h2>
          <div className="space-y-2">
            {quickActions.map((q) => {
              const Icon = q.icon;
              return (
                <Link
                  key={q.href}
                  href={q.href}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition group"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-600/20 transition">
                    <Icon size={14} className="text-gray-400 group-hover:text-blue-400 transition" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-gray-200 font-medium">{q.label}</p>
                    <p className="text-xs text-gray-500">{q.desc}</p>
                  </div>
                  <ArrowRight size={13} className="text-gray-600 group-hover:text-gray-300 ml-auto flex-shrink-0 transition" />
                </Link>
              );
            })}
          </div>
        </div>

        {/* Site overview */}
        <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Globe size={14} className="text-emerald-400" /> Site Overview
          </h2>
          <div className="space-y-3">
            {[
              { label: 'Frontend URL',  value: 'localhost:3000',       status: 'live' },
              { label: 'Backend API',   value: 'localhost:5000/api',   status: 'live' },
              { label: 'Database',      value: 'MySQL — polyester_cms',status: 'live' },
              { label: 'Admin Panel',   value: 'localhost:3001',       status: 'live' },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-xs font-medium text-gray-300">{r.label}</p>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">{r.value}</p>
                </div>
                <span className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CMS sections status */}
      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-white mb-4">All CMS Sections</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {[
            'Products','Categories','Blogs','Pages','Menus','Sliders',
            'Services','Testimonials','Gallery','Portfolio','Inquiries',
            'Media','SEO','Settings'
          ].map((s) => (
            <Link
              key={s}
              href={`/dashboard/${s.toLowerCase()}`}
              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.04] hover:border-white/10 transition group"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
              <span className="text-xs text-gray-400 group-hover:text-white transition">{s}</span>
            </Link>
          ))}
        </div>
      </div>

    </div>
  );
}
