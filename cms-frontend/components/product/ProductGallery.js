'use client';

import { ArrowLeft, ArrowRight, ZoomIn } from 'lucide-react';

const PLACEHOLDER_IMAGE = '/uploads/banner1.png';

function Img({ src, alt, className }) {
  return <img src={src || PLACEHOLDER_IMAGE} alt={alt} className={className} />;
}

const FEATURE_BADGES = [
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    ),
    label: 'UV Stabilized',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    label: 'High Strength',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2Z" /><path d="M12 18h.01" />
      </svg>
    ),
    label: 'Reusable',
  },
  {
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    ),
    label: 'Leak Resistant',
  },
];

const THUMBNAIL_VISIBLE = 5;

export default function ProductGallery({
  images,
  activeIndex,
  onSelect,
  onPrev,
  onNext,
  productName
}) {
  const activeImage = images[activeIndex] || images[0];
  const visibleThumbs = images.slice(0, THUMBNAIL_VISIBLE);
  const extraCount = Math.max(0, images.length - THUMBNAIL_VISIBLE);

  if (!activeImage) {
    return (
      <div className="rounded-2xl bg-white p-4 border border-gray-100">
        <div className="flex aspect-square items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-400">
          No product image available
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── Main image ── */}
      <div style={{
        position: 'relative',
        background: '#f8fafc',
        borderRadius: 16,
        overflow: 'hidden',
        aspectRatio: '1 / 1',
        border: '1px solid #e8eef5',
      }}>
        {/* Best Seller badge */}
        <span style={{
          position: 'absolute', top: 14, left: 14, zIndex: 10,
          background: '#16a34a', color: '#fff',
          fontSize: 12, fontWeight: 700,
          padding: '4px 12px', borderRadius: 6,
          letterSpacing: '0.02em',
        }}>
          Best Seller
        </span>

        {/* Zoom icon */}
        <button type="button" aria-label="Zoom" style={{
          position: 'absolute', top: 14, right: 14, zIndex: 10,
          width: 36, height: 36,
          background: 'rgba(255,255,255,0.9)',
          border: '1px solid #e2eaf4',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#64748b', cursor: 'pointer',
          backdropFilter: 'blur(4px)',
        }}>
          <ZoomIn size={15} />
        </button>

        {/* Nav arrows */}
        {images.length > 1 && (
          <>
            <button type="button" onClick={onPrev} aria-label="Previous" style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 10,
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(255,255,255,0.92)', border: '1px solid #e2eaf4',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#334155', cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            }}>
              <ArrowLeft size={15} />
            </button>
            <button type="button" onClick={onNext} aria-label="Next" style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 10,
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(255,255,255,0.92)', border: '1px solid #e2eaf4',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#334155', cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            }}>
              <ArrowRight size={15} />
            </button>
          </>
        )}

        <Img
          src={activeImage.image_url}
          alt={activeImage.alt_text || productName}
          className="w-full h-full object-contain"
        />
      </div>

      {/* ── Thumbnails ── */}
      {images.length > 1 && (
        <div style={{ display: 'flex', gap: 10 }}>
          {visibleThumbs.map((image, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={image.id || `${image.image_url}-${index}`}
                type="button"
                onClick={() => onSelect(index)}
                style={{
                  width: 72, height: 72,
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: active ? '2px solid #1a4fc4' : '2px solid #e2eaf4',
                  flexShrink: 0,
                  background: '#f8fafc',
                  padding: 0,
                  cursor: 'pointer',
                  outline: active ? '3px solid rgba(26,79,196,0.15)' : 'none',
                  transition: 'border-color 0.18s, outline 0.18s',
                }}
              >
                <Img src={image.image_url} alt={image.alt_text || productName} className="w-full h-full object-cover" />
              </button>
            );
          })}

          {/* +N more */}
          {extraCount > 0 && (
            <button
              type="button"
              onClick={() => onSelect(THUMBNAIL_VISIBLE)}
              style={{
                width: 72, height: 72,
                borderRadius: 10,
                border: '2px solid #e2eaf4',
                background: '#f1f5f9',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                color: '#1a4fc4', fontWeight: 700, fontSize: 13,
                cursor: 'pointer', flexShrink: 0,
                gap: 2,
              }}
            >
              <span style={{ fontSize: 16, fontWeight: 800 }}>+{extraCount}</span>
              <span style={{ fontSize: 10, color: '#64748b', fontWeight: 600 }}>View more</span>
            </button>
          )}
        </div>
      )}

      {/* ── Feature badges row ── */}
      <div style={{
        display: 'flex',
        gap: 0,
        borderRadius: 12,
        border: '1px solid #e2eaf4',
        background: '#fff',
        overflow: 'hidden',
      }}>
        {FEATURE_BADGES.map((badge, i) => (
          <div key={badge.label} style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
            padding: '12px 8px',
            borderRight: i < FEATURE_BADGES.length - 1 ? '1px solid #e2eaf4' : 'none',
          }}>
            <span style={{ color: '#1a4fc4' }}>{badge.icon}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#475569', textAlign: 'center', lineHeight: 1.2 }}>
              {badge.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}