import Link from 'next/link';
import { ArrowRight, CalendarDays } from 'lucide-react';

function cardAccentColor(tag) {
  const value = String(tag || '').toLowerCase();
  if (value.includes('sustain')) return '#16a34a';
  if (value.includes('product')) return '#11244c';
  if (value.includes('news')) return '#7c3aed';
  return '#1266ed';
}

export default function BlogCard({ post }) {
  const accentColor = cardAccentColor(post.primaryTag);
  const published = post.published || { day: '--', month: '---', year: '' };

  return (
    <article className={`blog-card ${post.image ? '' : 'blog-card--empty-image'}`}>
      <Link href={`/blog/${post.slug}`} className="blog-card__link">
        <div className="blog-card__image">
          {post.image ? (
            <img src={post.image} alt={post.title} />
          ) : (
            <div className="blog-card__placeholder" />
          )}

          {post.primaryTag && (
            <span className="blog-card__tag" style={{ backgroundColor: accentColor }}>
              {post.primaryTag}
            </span>
          )}

          <div className="blog-card__date">
            <CalendarDays aria-hidden="true" />
            <div>
              <strong>{published.day}</strong>
              <span>
                {published.month}
                {published.year ? `, ${published.year}` : ''}
              </span>
            </div>
          </div>
        </div>

        <div className="blog-card__body">
          <h2>{post.title}</h2>

          {post.excerpt && (
            <p>{post.excerpt}</p>
          )}

          <div className="blog-card__meta">
            <div className="blog-card__author">
              {post.authorImage ? (
                <img src={post.authorImage} alt={post.authorName} />
              ) : (
                <span>{post.authorInitials}</span>
              )}
              <small>
                By <b>{post.authorName}</b>
              </small>
            </div>

            <div className="blog-card__read">
              {post.readTime && <small>{post.readTime} Min Read</small>}
              <ArrowRight aria-hidden="true" />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}
