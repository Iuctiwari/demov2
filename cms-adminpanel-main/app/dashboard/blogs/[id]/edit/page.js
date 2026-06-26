'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import API from '../../../../../lib/api';
import { BlogForm } from '../../new/page';

export default function EditBlogPage() {
  const { id } = useParams();
  const [blog, setBlog]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/blogs/admin/${id}`)
      .then(r => setBlog(r.data.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500 text-sm">Loading...</div>;
  if (!blog)   return <div className="flex items-center justify-center h-64 text-red-400 text-sm">Post not found.</div>;

  return <BlogForm blog={blog} />;
}
