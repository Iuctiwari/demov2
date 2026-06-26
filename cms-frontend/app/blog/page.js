import BlogListingClient from './BlogListingClient';
import { getAllBlogs, getSiteSettings } from './blog-data';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Blog - Polyester Company',
  description: 'Read company news, industry insights, and product updates published from the admin dashboard.',
};
export default async function BlogPage({ searchParams }) {
  const resolvedSearch = await searchParams;
  const initialSearch = String(resolvedSearch?.q || '').trim();
  const [posts, siteSettings] = await Promise.all([
    getAllBlogs(),
    getSiteSettings(),
  ]);

  return (
    <BlogListingClient
      posts={posts}
      siteSettings={siteSettings}
      initialSearch={initialSearch}
    />
  );
}