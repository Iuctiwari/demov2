'use client';

import { useEffect, useMemo, useState } from 'react';
import { toAbsoluteMediaUrl } from '../../../../lib/runtime-url';

function QuoteIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M10 11H6.5A2.5 2.5 0 0 1 9 8.5V7a5 5 0 0 0-5 5v4a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1Z" />
      <path d="M20 11h-3.5A2.5 2.5 0 0 1 19 8.5V7a5 5 0 0 0-5 5v4a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1Z" />
    </svg>
  );
}

function StarRow({ rating = 5 }) {
  return (
    <div className="home-testimonials__stars" aria-label={`${rating} star rating`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= rating ? 'is-on' : ''}>★</span>
      ))}
    </div>
  );
}

function getPerPage(width) {
  if (width < 760) return 1;
  if (width < 1180) return 2;
  return 3;
}

export default function HomeTestimonialsSection({ section, testimonials = [] }) {
  const [page, setPage] = useState(0);
  const [perPage, setPerPage] = useState(3);

  useEffect(() => {
    const syncPerPage = () => setPerPage(getPerPage(window.innerWidth));
    syncPerPage();
    window.addEventListener('resize', syncPerPage, { passive: true });
    return () => window.removeEventListener('resize', syncPerPage);
  }, []);

  const content = section?.content || {};
  const heading = content.heading || 'Trusted by Businesses Worldwide';
  const eyebrow = content.subheading || 'What Our Clients Say';
  const limit = Math.max(1, parseInt(content.count, 10) || 6);

  const items = useMemo(
    () => (testimonials || []).filter(Boolean).slice(0, limit),
    [testimonials, limit]
  );

  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const currentPage = totalPages > 0 ? Math.min(page, totalPages - 1) : 0;

  useEffect(() => {
    if (totalPages <= 1) return;
    const timer = setInterval(() => {
      setPage((prev) => (prev + 1) % totalPages);
    }, 5000);
    return () => clearInterval(timer);
  }, [totalPages]);

  if (!items.length) return null;

  return (
    <section className="home-testimonials">
      <div className="home-testimonials__inner">
        <div className="home-testimonials__head">
          <p className="home-testimonials__eyebrow">{eyebrow}</p>
          <h2 className="home-testimonials__title">{heading}</h2>
        </div>

        <div className="home-testimonials__body">
          {totalPages > 1 && (
            <button
              type="button"
              className="home-testimonials__nav home-testimonials__nav--prev"
              onClick={() => setPage((prev) => (prev - 1 + totalPages) % totalPages)}
              aria-label="Previous testimonials"
            >
              ‹
            </button>
          )}

          <div className="home-testimonials__viewport">
            <div
              className="home-testimonials__track"
              style={{ transform: `translateX(-${currentPage * 100}%)` }}
            >
              {Array.from({ length: totalPages }).map((_, pageIndex) => {
                const pageItems = items.slice(pageIndex * perPage, (pageIndex + 1) * perPage);
                return (
                  <div className="home-testimonials__slide" key={pageIndex}>
                    <div className="home-testimonials__grid">
                      {pageItems.map((item) => (
              <article className="home-testimonials__card" key={item.id}>
                <div className="home-testimonials__card-top">
                  <span className="home-testimonials__quote">
                    <QuoteIcon />
                  </span>
                  <StarRow rating={item.rating || 5} />
                </div>

                <p className="home-testimonials__message">&ldquo;{item.message}&rdquo;</p>

                <div className="home-testimonials__person">
                  {item.avatar ? (
                    <img
                      src={toAbsoluteMediaUrl(item.avatar)}
                      alt={item.client_name || 'Client'}
                      className="home-testimonials__avatar"
                    />
                  ) : (
                    <div className="home-testimonials__avatar home-testimonials__avatar--fallback">
                      {item.client_name?.[0] || 'C'}
                    </div>
                  )}

                  <div className="home-testimonials__meta">
                    <p className="home-testimonials__name">{item.client_name}</p>
                    <p className="home-testimonials__role">
                      {[item.designation, item.company].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              </article>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {totalPages > 1 && (
            <button
              type="button"
              className="home-testimonials__nav home-testimonials__nav--next"
              onClick={() => setPage((prev) => (prev + 1) % totalPages)}
              aria-label="Next testimonials"
            >
              ›
            </button>
          )}
        </div>

        {totalPages > 1 && (
          <div className="home-testimonials__dots">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                className={`home-testimonials__dot ${i === currentPage ? 'is-active' : ''}`}
                onClick={() => setPage(i)}
                aria-label={`Go to testimonial page ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .home-testimonials {
          position: relative;
          overflow: hidden;
          padding: 58px 0 64px;
          background:
            linear-gradient(120deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.02) 18%, transparent 18%, transparent 38%, rgba(255,255,255,0.02) 38%, rgba(255,255,255,0.02) 54%, transparent 54%, transparent 100%),
            linear-gradient(135deg, #09245b 0%, #0c2d6b 100%);
        }

        .home-testimonials__inner {
          width: min(1280px, calc(100% - 40px));
          margin: 0 auto;
        }

        .home-testimonials__head {
          text-align: center;
          margin-bottom: 28px;
        }

        .home-testimonials__eyebrow {
          margin: 0 0 10px;
          color: #18c36a;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .home-testimonials__title {
          margin: 0;
          color: #ffffff;
          font-size: clamp(2rem, 3.5vw, 3.1rem);
          line-height: 1.14;
          letter-spacing: -0.04em;
          font-weight: 800;
        }

        .home-testimonials__body {
          display: grid;
          grid-template-columns: 54px minmax(0, 1fr) 54px;
          align-items: center;
          gap: 18px;
        }

        .home-testimonials__viewport {
          overflow: hidden;
          width: 100%;
        }

        .home-testimonials__track {
          display: flex;
          width: 100%;
          transition: transform 0.55s ease;
          will-change: transform;
        }

        .home-testimonials__slide {
          width: 100%;
          flex: 0 0 100%;
        }

        .home-testimonials__grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .home-testimonials__card {
          min-height: 220px;
          border-radius: 16px;
          border: 2px solid rgba(153, 177, 221, 0.4);
          background: #ffffff;
          box-shadow: 0 18px 42px rgba(3, 18, 48, 0.18);
          padding: 18px 18px 16px;
          display: flex;
          flex-direction: column;
        }

        .home-testimonials__card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }

        .home-testimonials__quote {
          color: #75839d;
          display: inline-flex;
        }

        .home-testimonials__stars {
          display: flex;
          gap: 4px;
          color: #d4dbe7;
          font-size: 14px;
          line-height: 1;
        }

        .home-testimonials__stars .is-on {
          color: #2cc96b;
        }

        .home-testimonials__message {
          margin: 0 0 18px;
          color: #26364f;
          font-size: 13px;
          line-height: 1.68;
          flex: 1;
          display: -webkit-box;
          -webkit-line-clamp: 5;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .home-testimonials__person {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: auto;
        }

        .home-testimonials__avatar {
          width: 44px;
          height: 44px;
          border-radius: 999px;
          object-fit: cover;
          border: 3px solid #dbe8ff;
          flex-shrink: 0;
        }

        .home-testimonials__avatar--fallback {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #2249b8, #3c74e2);
          color: #ffffff;
          font-weight: 700;
        }

        .home-testimonials__name {
          margin: 0 0 4px;
          color: #2f5fd0;
          font-size: 14px;
          line-height: 1.25;
          font-weight: 700;
        }

        .home-testimonials__role {
          margin: 0;
          color: #51627c;
          font-size: 12px;
          line-height: 1.45;
        }

        .home-testimonials__nav {
          width: 54px;
          height: 54px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.24);
          background: #ffffff;
          color: #2d63d2;
          font-size: 34px;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
          transition: transform 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;
        }

        .home-testimonials__nav:hover {
          transform: translateY(-2px);
          box-shadow: 0 16px 34px rgba(0, 0, 0, 0.18);
          color: #173f9f;
        }

        .home-testimonials__dots {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 24px;
        }

        .home-testimonials__dot {
          width: 12px;
          height: 12px;
          border-radius: 999px;
          border: none;
          background: rgba(255, 255, 255, 0.55);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .home-testimonials__dot.is-active {
          width: 28px;
          background: #2d63d2;
        }

        @media (max-width: 1179px) {
          .home-testimonials__grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 759px) {
          .home-testimonials {
            padding: 50px 0 56px;
          }

          .home-testimonials__inner {
            width: min(1280px, calc(100% - 24px));
          }

          .home-testimonials__body {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .home-testimonials__grid {
            grid-template-columns: 1fr;
          }

          .home-testimonials__nav {
            display: none;
          }

          .home-testimonials__card {
            min-height: auto;
          }
        }
      `}</style>
    </section>
  );
}
