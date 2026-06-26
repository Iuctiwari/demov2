import Link from 'next/link';
import { ArrowRight, CalendarDays, Clock3, UserRound, ChevronRight } from 'lucide-react';
import { notFound } from 'next/navigation';
import BlogCard from '../BlogCard';
import { getAllBlogs, getBlogBySlug } from '../blog-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const posts = await getAllBlogs();
  const post = posts.find((item) => item.slug === slug) || null;

  if (!post) {
    return {
      title: 'Blog Not Found - Polyester Company',
      description: 'The requested blog post could not be found.',
    };
  }

  return {
    title: `${post.meta_title || post.title} - Polyester Company`,
    description: post.meta_desc || post.excerpt,
  };
}

/* ─── static feature tiles shown below the hero ─── */
const FEATURE_TILES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
      </svg>
    ),
    title: 'Durable & Long-Lasting',
    desc: 'HDPE materials are built to withstand extreme outdoor conditions and heavy usage.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c-4.97 0-9 3.185-9 7.115 0 2.557 1.522 4.82 3.889 6.204C6.444 17.682 6 19.283 6 21h12c0-1.717-.444-3.318-.889-4.681C19.478 14.935 21 12.672 21 10.115 21 6.185 16.97 3 12 3Z" />
      </svg>
    ),
    title: 'Eco-Friendly',
    desc: 'Reduces plastic waste and supports sustainable farming practices.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
      </svg>
    ),
    title: 'Water Retention',
    desc: 'Effective water containment solutions for irrigation and water conservation.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 8.25H9m6 3H9m3 6-3-3h1.5a3 3 0 1 0 0-6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
    title: 'Cost Efficient',
    desc: 'Lower maintenance and replacement costs ensure better ROI for farmers.',
  },
];

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getBlogBySlug(slug), getAllBlogs()]);

  if (!post) notFound();

  const relatedPosts = posts
    .filter((item) => item.slug !== slug)
    .filter(
      (item) =>
        item.primaryTag === post.primaryTag ||
        item.tags.some((tag) => post.tags.includes(tag))
    )
    .slice(0, 3);

  const fallbackRelated = relatedPosts.length
    ? relatedPosts
    : posts.filter((item) => item.slug !== slug).slice(0, 3);

  return (
    <div className="blog-detail-page">

      {/* ══════════════════════════════════════════
          HERO — split layout: text left / image right
      ══════════════════════════════════════════ */}
      <section className="blog-detail-hero">
        <div className="blog-detail-hero__inner container-custom">

          {/* Left column */}
          <div className="blog-detail-hero__left">
            {/* Breadcrumb */}
            <nav className="blog-detail-breadcrumb">
              <Link href="/">Home</Link>
              <ChevronRight className="blog-detail-breadcrumb__sep" />
              <Link href="/blog">Blog</Link>
              <ChevronRight className="blog-detail-breadcrumb__sep" />
              <span>{post.primaryTag}</span>
            </nav>

            {/* Category pill */}
            <span className="blog-detail-category">{post.primaryTag}</span>

            <h1 className="blog-detail-hero__title">{post.title}</h1>

            <p className="blog-detail-hero__excerpt">{post.excerpt}</p>

            <div className="blog-detail-hero__meta">
              <span>
                <CalendarDays className="blog-detail-meta-icon" />
                {post.published?.full || 'Unscheduled'}
              </span>
              <span>
                <Clock3 className="blog-detail-meta-icon" />
                {post.readTime} Min Read
              </span>
              <span>
                <UserRound className="blog-detail-meta-icon" />
                {post.authorName}
              </span>
            </div>

            <div className="blog-detail-hero__actions">
              <Link href="/contact" className="blog-detail-btn-primary">Get a Quote</Link>
              
            </div>
          </div>

          {/* Right column — circular image */}
          <div className="blog-detail-hero__right">
            <div className="blog-detail-hero__img-wrap">
              {post.image ? (
                <img src={post.image} alt={post.title} className="blog-detail-hero__img" />
              ) : (
                <div className="blog-detail-hero__img-placeholder" />
              )}
              {/* Decorative leaf icon */}
              <span className="blog-detail-hero__leaf" aria-hidden="true">
                <svg viewBox="0 0 40 40" fill="none">
                  <circle cx="20" cy="20" r="20" fill="#e8f5e9" />
                  <path d="M20 10c0 0-8 4-8 12 0 4.4 3.6 8 8 8 4.4 0 8-3.6 8-8 0-4-4-8-8-12Z" fill="#43a047" opacity=".85" />
                  <path d="M20 22v6" stroke="#43a047" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
              {/* Decorative teal accent bar */}
              <span className="blog-detail-hero__accent" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FEATURE TILES
      ══════════════════════════════════════════ */}
      <section className="blog-detail-features">
        <div className="container-custom">
          <div className="blog-detail-features__grid">
            {FEATURE_TILES.map((tile) => (
              <div key={tile.title} className="blog-detail-feature-tile">
                <span className="blog-detail-feature-tile__icon">{tile.icon}</span>
                <h3 className="blog-detail-feature-tile__title">{tile.title}</h3>
                <p className="blog-detail-feature-tile__desc">{tile.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          ARTICLE BODY — two-column: image left / content right
      ══════════════════════════════════════════ */}
      <section className="blog-detail-body container-custom">
        <div className="blog-detail-body__grid">

          {/* Left: sticky image */}
          {post.image && (
            <div className="blog-detail-body__img-col">
              <div className="blog-detail-body__img-wrap">
                <img src={post.image} alt={post.title} className="blog-detail-body__img" />
              </div>
            </div>
          )}

          {/* Right: article content */}
          <div className={`blog-detail-body__content-col${!post.image ? ' blog-detail-body__content-col--full' : ''}`}>
            <p className="blog-detail-body__eyebrow">{post.primaryTag}</p>
            <h2 className="blog-detail-body__heading">
              {post.title}
            </h2>

            {post.content ? (
              <article
                className="blog-rich-content"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            ) : (
              <article className="blog-rich-content">
                <p>{post.excerpt}</p>
              </article>
            )}

            {/* Tags */}
            <div className="blog-detail-tags">
              {(post.tags?.length ? post.tags : [post.primaryTag]).map((tag) => (
                <span key={tag} className="blog-detail-tag">{tag}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          RELATED POSTS
      ══════════════════════════════════════════ */}
      {fallbackRelated.length > 0 && (
        <section className="blog-detail-related container-custom">
          <div className="blog-detail-related__header">
            <h2 className="blog-detail-related__title">Related Insights</h2>
            <Link href="/blog" className="blog-detail-related__link">
              View all posts
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="blog-grid">
            {fallbackRelated.map((item) => (
              <BlogCard key={item.id} post={item} />
            ))}
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════ */}
     

      {/* ══════════════════════════════════════════
          SCOPED STYLES — only for this page
      ══════════════════════════════════════════ */}
      <style>{`
        /* ── Page shell ── */
        .blog-detail-page {
          background: #f4f7fb;
          padding-bottom: 0;
        }

        /* ── Hero ── */
        .blog-detail-hero {
          background: #ffffff;
          border-bottom: 1px solid #e2eaf4;
          padding: 40px 0 48px;
        }
        .blog-detail-hero__inner {
          display: grid;
          grid-template-columns: 1fr 420px;
          gap: 56px;
          align-items: center;
        }
        @media (max-width: 900px) {
          .blog-detail-hero__inner {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }

        /* Breadcrumb */
        .blog-detail-breadcrumb {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          color: #64748b;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        .blog-detail-breadcrumb a { color: #64748b; transition: color .18s; }
        .blog-detail-breadcrumb a:hover { color: #1a4fc4; }
        .blog-detail-breadcrumb span { color: #1a4fc4; font-weight: 600; }
        .blog-detail-breadcrumb__sep {
          width: 14px; height: 14px; color: #cbd5e1; flex-shrink: 0;
        }

        /* Category pill */
        .blog-detail-category {
          display: inline-block;
          background: #eff6ff;
          color: #1a4fc4;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          padding: 5px 14px;
          border-radius: 999px;
          margin-bottom: 18px;
        }

        /* Title */
        .blog-detail-hero__title {
          font-size: clamp(1.9rem, 3.5vw, 2.9rem);
          font-weight: 900;
          color: #0f172a;
          line-height: 1.1;
          letter-spacing: -0.03em;
          margin-bottom: 16px;
        }

        /* Excerpt */
        .blog-detail-hero__excerpt {
          font-size: 15px;
          color: #475569;
          line-height: 1.75;
          margin-bottom: 22px;
          max-width: 540px;
        }

        /* Meta row */
        .blog-detail-hero__meta {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          margin-bottom: 28px;
        }
        .blog-detail-hero__meta span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .blog-detail-meta-icon {
          width: 15px;
          height: 15px;
          flex-shrink: 0;
        }

        /* CTA buttons */
        .blog-detail-hero__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }
        .blog-detail-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 46px;
          padding: 0 28px;
          border-radius: 8px;
          background: #1a4fc4;
          color: #ffffff;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          box-shadow: 0 6px 18px rgba(26,79,196,.28);
          transition: background .2s, box-shadow .2s, transform .2s;
        }
        .blog-detail-btn-primary:hover {
          background: #153fa0;
          transform: translateY(-1px);
          box-shadow: 0 10px 24px rgba(26,79,196,.36);
        }
        .blog-detail-btn-outline {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 46px;
          padding: 0 22px;
          border-radius: 8px;
          border: 1.5px solid #cbd5e1;
          background: transparent;
          color: #334155;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          transition: border-color .2s, color .2s;
        }
        .blog-detail-btn-outline:hover {
          border-color: #1a4fc4;
          color: #1a4fc4;
        }

        /* Right column — circular image */
        .blog-detail-hero__right {
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .blog-detail-hero__img-wrap {
          position: relative;
          width: 380px;
          height: 380px;
          border-radius: 50%;
          overflow: hidden;
          box-shadow: 0 24px 60px rgba(26,79,196,.18);
          flex-shrink: 0;
        }
        @media (max-width: 900px) {
          .blog-detail-hero__img-wrap {
            width: 280px;
            height: 280px;
          }
        }
        @media (max-width: 600px) {
          .blog-detail-hero__img-wrap {
            width: 220px;
            height: 220px;
          }
        }
        .blog-detail-hero__img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .blog-detail-hero__img-placeholder {
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, #d9e7fa 0%, #eef5ff 100%);
        }
        /* Leaf icon */
        .blog-detail-hero__leaf {
          position: absolute;
          top: -14px;
          right: -14px;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          overflow: visible;
          z-index: 2;
          pointer-events: none;
        }
        /* Teal accent bar */
        .blog-detail-hero__accent {
          position: absolute;
          bottom: 28px;
          right: -22px;
          width: 8px;
          height: 72px;
          border-radius: 4px;
          background: #26c6a0;
          z-index: 2;
        }
        @media (max-width: 900px) {
          .blog-detail-hero__leaf,
          .blog-detail-hero__accent { display: none; }
        }

        /* ── Feature tiles ── */
        .blog-detail-features {
          background: #ffffff;
          border-bottom: 1px solid #e2eaf4;
          padding: 0 0 8px;
        }
        .blog-detail-features__grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 0;
        }
        @media (max-width: 820px) {
          .blog-detail-features__grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .blog-detail-features__grid { grid-template-columns: 1fr; }
        }
        .blog-detail-feature-tile {
          padding: 28px 24px 26px;
          border-right: 1px solid #e8f0fc;
          text-align: center;
        }
        .blog-detail-feature-tile:last-child { border-right: none; }
        @media (max-width: 820px) {
          .blog-detail-feature-tile:nth-child(2) { border-right: none; }
          .blog-detail-feature-tile { border-bottom: 1px solid #e8f0fc; }
          .blog-detail-feature-tile:nth-child(3),
          .blog-detail-feature-tile:nth-child(4) { border-bottom: none; }
        }
        .blog-detail-feature-tile__icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background: #eff6ff;
          color: #1a4fc4;
          margin-bottom: 12px;
        }
        .blog-detail-feature-tile__title {
          font-size: 13.5px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 6px;
        }
        .blog-detail-feature-tile__desc {
          font-size: 12px;
          color: #64748b;
          line-height: 1.55;
        }

        /* ── Article body ── */
        .blog-detail-body {
          padding-top: 48px;
          padding-bottom: 16px;
        }
        .blog-detail-body__grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
          align-items: start;
        }
        @media (max-width: 820px) {
          .blog-detail-body__grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
        }
        .blog-detail-body__img-col {
          position: sticky;
          top: 80px;
        }
        .blog-detail-body__img-wrap {
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 12px 36px rgba(15,23,42,.1);
          border: 1px solid #e2eaf4;
        }
        .blog-detail-body__img {
          width: 100%;
          height: auto;
          display: block;
          object-fit: cover;
        }
        .blog-detail-body__content-col--full {
          grid-column: 1 / -1;
        }
        .blog-detail-body__eyebrow {
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: #1a4fc4;
          margin-bottom: 12px;
        }
        .blog-detail-body__heading {
          font-size: clamp(1.5rem, 2.5vw, 2rem);
          font-weight: 900;
          color: #0f172a;
          letter-spacing: -0.03em;
          line-height: 1.2;
          margin-bottom: 20px;
        }

        /* Tags */
        .blog-detail-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 32px;
        }
        .blog-detail-tag {
          display: inline-flex;
          align-items: center;
          padding: 5px 14px;
          border-radius: 999px;
          border: 1px solid #dbeafe;
          background: #eff6ff;
          color: #1a4fc4;
          font-size: 12px;
          font-weight: 600;
        }

        /* ── Related posts ── */
        .blog-detail-related {
          padding-top: 52px;
          padding-bottom: 20px;
        }
        .blog-detail-related__header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 28px;
        }
        .blog-detail-related__title {
          font-size: clamp(1.4rem, 2.5vw, 1.9rem);
          font-weight: 900;
          color: #0f172a;
          letter-spacing: -0.03em;
        }
        .blog-detail-related__link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13.5px;
          font-weight: 700;
          color: #1a4fc4;
          text-decoration: none;
          white-space: nowrap;
        }
        .blog-detail-related__link:hover { text-decoration: underline; }

        /* ── CTA banner ── */
        .blog-detail-cta {
          padding-top: 40px;
          padding-bottom: 52px;
        }
        .blog-detail-cta__inner {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          gap: 20px;
          padding: 24px 32px;
          border-radius: 16px;
          background: #1a3a8f;
          box-shadow: 0 8px 30px rgba(26,58,143,.28);
        }
        @media (max-width: 640px) {
          .blog-detail-cta__inner {
            grid-template-columns: auto 1fr;
            gap: 14px;
            padding: 20px 22px;
          }
          .blog-detail-cta__btn {
            grid-column: 1 / -1;
            justify-self: start;
          }
        }
        .blog-detail-cta__icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: rgba(255,255,255,.12);
          color: #ffffff;
          flex-shrink: 0;
        }
        .blog-detail-cta__copy h3 {
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 4px;
        }
        .blog-detail-cta__copy p {
          font-size: 13px;
          color: rgba(255,255,255,.72);
          line-height: 1.5;
        }
        .blog-detail-cta__btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          height: 44px;
          padding: 0 24px;
          border-radius: 8px;
          background: #ffffff;
          color: #1a3a8f;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 4px 12px rgba(0,0,0,.12);
          transition: transform .2s, box-shadow .2s;
          flex-shrink: 0;
        }
        .blog-detail-cta__btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(0,0,0,.18);
        }
      `}</style>

    </div>
  );
}
