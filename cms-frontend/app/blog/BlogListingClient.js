'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Search, ShieldCheck } from 'lucide-react';
import BlogCard from './BlogCard';

const POSTS_PER_PAGE = 6;

function matchesSearch(post, query) {
  if (!query) return true;
  const haystack = [post.title, post.excerpt, post.authorName, post.primaryTag, ...(post.tags || [])]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

export default function BlogListingClient({ posts, siteSettings, initialSearch = '' }) {
  const [query, setQuery] = useState(initialSearch);
  const [page, setPage] = useState(1);

  useEffect(() => { setQuery(initialSearch); }, [initialSearch]);
  useEffect(() => { setPage(1); }, [query]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredPosts = posts.filter((post) => matchesSearch(post, normalizedQuery));
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * POSTS_PER_PAGE;
  const visiblePosts = filteredPosts.slice(pageStart, pageStart + POSTS_PER_PAGE);
  const heroPost = posts.find((p) => p.image) || posts[0];
  const ctaTitle = siteSettings?.footer_cta_title || 'Need a Custom Solution?';
  const ctaDesc =
    siteSettings?.footer_cta_desc ||
    'Our experts are ready to help you find the perfect fabric solution for your business needs.';
  const ctaText = siteSettings?.footer_cta_button_text || 'Contact Now';
  const ctaHref = siteSettings?.footer_cta_button_url || '/contact';

  const getPageNumbers = () => {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages = [1];
    if (currentPage > 3) pages.push('...');
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="blog-page">
      <section className="relative overflow-hidden">
        <img
          src="/admin/img/blogg2.png"
          alt="Blog banner"
          className="h-auto w-full object-cover"
        />
      </section>

      <section className="blog-shell blog-toolbar" aria-label="Blog filters">
        <div className="blog-tabs">
          <span className="blog-tab">All Posts</span>
        </div>

        <label className="blog-search">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search articles..."
            aria-label="Search articles"
          />
          <Search aria-hidden="true" />
        </label>
      </section>

      <section className="blog-shell blog-results">
        {visiblePosts.length > 0 ? (
          <div className="blog-grid">
            {visiblePosts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="blog-empty">
            <p>No Match</p>
            <h2>No articles found for this search</h2>
            <span>
              Try another keyword to view published posts from the admin panel.
            </span>
          </div>
        )}

        {filteredPosts.length > POSTS_PER_PAGE && (
          <div className="blog-pagination" aria-label="Blog pagination">
            <button
              type="button"
              onClick={() => setPage((v) => Math.max(1, v - 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft aria-hidden="true" />
            </button>

            {getPageNumbers().map((item, idx) =>
              item === '...' ? (
                <span key={`dots-${idx}`} className="blog-pagination__dots">...</span>
              ) : (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPage(item)}
                  className={currentPage === item ? 'is-active' : ''}
                  aria-current={currentPage === item ? 'page' : undefined}
                >
                  {item}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => setPage((v) => Math.min(totalPages, v + 1))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

    </div>
  );
}
