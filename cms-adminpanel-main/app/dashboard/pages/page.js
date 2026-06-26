'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import API from '../../../lib/api';
import { Plus, Edit, Trash2, FileText, ExternalLink, Search, Layers, CheckCircle, x } from 'lucide-react';

export default function PagesPage() {
  const [pages, setPages]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const fetch = async () => {
    try {
      const res = await API.get('/pages/admin/all');
      setPages(res.data.data || []);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this page? This will also delete all its sections.')) return;
    try {
      await API.delete(`/pages/${id}`);
      setPages(p => p.filter(pg => pg.id !== id));
    } catch (e) { alert('Failed to delete.'); }
  };

  const filtered = pages.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.slug?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold t-primary">Site Pages</h1>
          <p className="t-secondary text-sm mt-1">Manage your polyester company website structure</p>
        </div>
        <Link href="/dashboard/pages/new" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg shadow-blue-500/20">
          <Plus size={18} /> Create New Page
        </Link>
      </div>

      <div className="relative group">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 t-muted group-focus-within:text-blue-500 transition-colors" />
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by title or URL slug..." className="t-input-field pl-12 h-12 shadow-sm" />
      </div>

      <div className="t-card border rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="py-20 text-center t-secondary flex flex-col items-center gap-3">
             <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent animate-spin rounded-full"></div>
             <span className="text-sm">Loading pages...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-24 t-card bg-gray-50/50 dark:bg-white/5">
            <FileText size={48} className="t-muted mb-4 opacity-20" />
            <p className="t-primary font-bold text-lg">No pages found</p>
            <p className="t-secondary text-sm mb-6">Start by creating your first website page.</p>
            <Link href="/dashboard/pages/new" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium">Create Page</Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="t-border border-b bg-gray-50/50 dark:bg-white/5">
                  <th className="text-left text-[10px] font-bold t-muted uppercase tracking-widest px-6 py-4">Title & URL</th>
                  <th className="text-left text-[10px] font-bold t-muted uppercase tracking-widest px-6 py-4">Template</th>
                  <th className="text-left text-[10px] font-bold t-muted uppercase tracking-widest px-6 py-4">Status</th>
                  <th className="text-right text-[10px] font-bold t-muted uppercase tracking-widest px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y t-border">
                {filtered.map(page => (
                  <tr key={page.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 flex-shrink-0">
                          <Layers size={18} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold t-primary truncate">{page.title}</p>
                          <p className="text-xs t-muted font-mono mt-0.5">/{page.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-xs font-medium t-secondary bg-gray-100 dark:bg-white/10 px-2.5 py-1 rounded-md capitalize">
                        {page.template}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border ${
                        page.status === 'published' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${page.status === 'published' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        {page.status}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <a href={`/preview/${page.slug}`} target="_blank" className="p-2 t-secondary hover:t-primary hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition" title="Preview">
                          <ExternalLink size={16} />
                        </a>
                        <Link href={`/dashboard/pages/${page.id}/edit`} className="p-2 t-secondary hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition" title="Edit">
                          <Edit size={16} />
                        </Link>
                        <button onClick={() => handleDelete(page.id)} className="p-2 t-secondary hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}