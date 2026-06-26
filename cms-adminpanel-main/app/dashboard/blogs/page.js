'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import API from '../../../lib/api';
import { Plus, Search, Edit, Trash2, Newspaper, Eye, EyeOff } from 'lucide-react';

export default function BlogsPage() {
  const [blogs, setBlogs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');

  const fetch = async () => {
    try {
      const res = await API.get('/blogs/admin/all');
      setBlogs(res.data.data || []);
    } catch (e) {}
    setLoading(false);
  };

  useEffect(() => { fetch(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this blog post?')) return;
    try {
      await API.delete(`/blogs/${id}`);
      setBlogs(p => p.filter(b => b.id !== id));
    } catch (e) { alert('Failed to delete.'); }
  };

  const handleToggle = async (blog) => {
    try {
      await API.put(`/blogs/${blog.id}`, {
        ...blog,
        status: blog.status === 'published' ? 'draft' : 'published'
      });
      fetch();
    } catch (e) {}
  };

  const filtered = blogs.filter(b =>
    b.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Blogs</h1>
          <p className="text-gray-500 text-sm mt-0.5">{blogs.length} posts total</p>
        </div>
        <Link
          href="/dashboard/blogs/new"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          <Plus size={15} /> Write Post
        </Link>
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          placeholder="Search blog posts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-[#1a1d27] border border-white/[0.08] text-gray-200 text-sm rounded-lg pl-9 pr-4 py-2.5 focus:outline-none focus:border-blue-500 placeholder-gray-600"
        />
      </div>

      <div className="bg-[#1a1d27] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? (
          <div className="py-20 text-center text-gray-500 text-sm">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-20">
            <Newspaper size={36} className="text-gray-700 mb-3" />
            <p className="text-gray-400 font-medium">No blog posts yet</p>
            <Link href="/dashboard/blogs/new" className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition">
              Write First Post
            </Link>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06]">
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Title</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden md:table-cell">Author</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3 hidden sm:table-cell">Date</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {filtered.map(blog => (
                <tr key={blog.id} className="hover:bg-white/[0.02] transition">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-white/5 border border-white/10 overflow-hidden flex-shrink-0">
                        {blog.featured_image
                          ? <img src={`${(process.env.NEXT_PUBLIC_API_URL || (typeof window !== 'undefined' ? window.location.origin.replace(/:\d+$/, ':5000') : 'http://localhost:5000/api')).replace(/\/api\/?$/, '')}${blog.featured_image}`} className="w-full h-full object-cover" alt="" />
                          : <div className="w-full h-full flex items-center justify-center"><Newspaper size={14} className="text-gray-600" /></div>
                        }
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate max-w-[220px]">{blog.title}</p>
                        <p className="text-xs text-gray-500 truncate max-w-[220px]">{blog.excerpt || blog.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden md:table-cell">
                    <span className="text-xs text-gray-400">{blog.author_name || 'Admin'}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium
                      ${blog.status === 'published' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {blog.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className="text-xs text-gray-500">
                      {blog.created_at ? new Date(blog.created_at).toLocaleDateString('en-IN') : '—'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => handleToggle(blog)} className="p-1.5 rounded-lg text-gray-500 hover:text-yellow-400 hover:bg-yellow-400/10 transition" title="Toggle publish">
                        {blog.status === 'published' ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <Link href={`/dashboard/blogs/${blog.id}/edit`} className="p-1.5 rounded-lg text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 transition">
                        <Edit size={14} />
                      </Link>
                      <button onClick={() => handleDelete(blog.id)} className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-400/10 transition">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
