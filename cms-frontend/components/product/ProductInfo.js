'use client';

import { BadgeCheck, Download, Leaf, Phone, Star, Info } from 'lucide-react';
import ProductSpecs from './ProductSpecs';

function formatPrice(value) {
  const text = String(value || '').trim();
  if (!text) return 'Price on Request';
  if (text.startsWith('₹') || text.startsWith('$')) return text;
  return text.includes('INR') ? text : `₹${text}`;
}

/* ── Trust badge icons ── */
function TrustBadgeIcon({ type }) {
  if (type === 'payment') return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" />
    </svg>
  );
  if (type === 'invoice') return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M16 13H8M16 17H8M10 9H8" />
    </svg>
  );
  if (type === 'bulk') return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="M12 12 4 7.5" /><path d="M12 12l8-4.5" /><path d="M12 12v9" />
    </svg>
  );
  if (type === 'delivery') return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 17H6a2 2 0 0 1-2-2V7h10v10Z" /><path d="M14 10h3l3 3v4h-6" /><circle cx="7.5" cy="17.5" r="1.5" /><circle cx="17.5" cy="17.5" r="1.5" />
    </svg>
  );
  return null;
}

const TRUST_BADGES = [
  { type: 'payment', line1: 'Secure', line2: 'Payments' },
  { type: 'invoice', line1: 'GST', line2: 'Invoice' },
  { type: 'bulk', line1: 'Bulk Order', line2: 'Support' },
  { type: 'delivery', line1: 'Fast', line2: 'Delivery' },
];

export default function ProductInfo({
  product,
  displayConfig,
  specRows,
  introText,
  forms,
  onOpenQuote,
  onOpenCallback
}) {
  const priceText = formatPrice(displayConfig?.price_value_text || product?.price);
  const moqText = displayConfig?.moq_text || product?.minimum_order_quantity || 'MOQ : 10 sq ft';
  const quoteLabel = displayConfig?.quote_button_label || 'Get a Price / Quote';
  const callbackLabel = displayConfig?.callback_button_label || 'Request To Call Back';

  /* Parse intro text into bullet points if it contains line breaks or sentences */
  const highlightBullets = (() => {
    const text = introText || '';
    const lines = text.split(/\n|(?<=\.)\s+/).map((s) => s.trim()).filter(Boolean);
    return lines.length > 1 ? lines.slice(0, 3) : [text];
  })();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

      {/* ── Title ── */}
      <div>
        <h1 style={{
          fontSize: 'clamp(1.4rem, 2.5vw, 2rem)',
          fontWeight: 800,
          color: '#0f172a',
          lineHeight: 1.25,
          letterSpacing: '-0.02em',
          marginBottom: 12,
        }}>
          {product?.name || product?.title || 'Product'}
        </h1>

        {/* Rating & trust */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ display: 'flex', gap: 2 }}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} size={15} style={{ fill: '#facc15', color: '#facc15' }} />
              ))}
            </div>
            <span style={{ fontWeight: 700, fontSize: 14, color: '#0f172a' }}>4.8</span>
            <span style={{ fontSize: 13, color: '#64748b' }}>(126 reviews)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <BadgeCheck size={15} style={{ color: '#16a34a' }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#15803d' }}>Trusted by 2,500+ buyers</span>
          </div>
        </div>
      </div>

      {/* ── Price row ── */}
      <div style={{
        borderTop: '1px solid #e2eaf4',
        borderBottom: '1px solid #e2eaf4',
        padding: '18px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        flexWrap: 'wrap',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
              {priceText}
            </span>
            <span style={{ fontSize: 16, color: '#64748b', fontWeight: 500 }}>/ sq ft</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 13, color: '#64748b' }}>{moqText}</span>
            <Info size={13} style={{ color: '#94a3b8', cursor: 'help' }} />
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenQuote}
          style={{
            height: 40,
            padding: '0 20px',
            borderRadius: 8,
            border: '1.5px solid #1a4fc4',
            background: '#fff',
            color: '#1a4fc4',
            fontSize: 13.5,
            fontWeight: 700,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'background 0.18s',
          }}
        >
          Get Latest Price
        </button>
      </div>

      {/* ── Action buttons ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Orange primary */}
        <button
          type="button"
          onClick={onOpenQuote}
          style={{
            width: '100%',
            height: 52,
            borderRadius: 10,
            border: 'none',
            background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
            color: '#fff',
            fontSize: 15,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            cursor: 'pointer',
            boxShadow: '0 6px 18px rgba(249,115,22,0.32)',
            transition: 'opacity 0.18s',
          }}
        >
          <Phone size={18} />
          {quoteLabel}
        </button>

        {/* Gray secondary */}
        <button
          type="button"
          onClick={onOpenCallback}
          style={{
            width: '100%',
            height: 52,
            borderRadius: 10,
            border: '1.5px solid #d1d9e6',
            background: '#fff',
            color: '#0f172a',
            fontSize: 15,
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 10,
            cursor: 'pointer',
            transition: 'background 0.18s',
          }}
        >
          <Download size={18} />
          {callbackLabel}
        </button>
      </div>

      {/* ── Trust badges ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        border: '1px solid #e2eaf4',
        borderRadius: 12,
        overflow: 'hidden',
        background: '#fff',
      }}>
        {TRUST_BADGES.map((badge, i) => (
          <div key={badge.line2} style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 5,
            padding: '14px 8px',
            borderRight: i < TRUST_BADGES.length - 1 ? '1px solid #e2eaf4' : 'none',
          }}>
            <span style={{ color: '#1a4fc4' }}><TrustBadgeIcon type={badge.type} /></span>
            <div style={{ textAlign: 'center', lineHeight: 1.2 }}>
              <div style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>{badge.line1}</div>
              <div style={{ fontSize: 12, color: '#0f172a', fontWeight: 700 }}>{badge.line2}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Product Specifications ── */}
      <div>
        <h2 style={{
          fontSize: 18,
          fontWeight: 800,
          color: '#0f172a',
          marginBottom: 14,
          letterSpacing: '-0.01em',
        }}>
          Product Specifications
        </h2>
        <ProductSpecs specs={specRows} />
      </div>

      {/* ── Product Highlights ── */}
      <div style={{
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        border: '1px solid #bbf7d0',
        borderRadius: 14,
        padding: '18px 20px',
        display: 'flex',
        gap: 16,
        alignItems: 'flex-start',
      }}>
        {/* Left: icon + title */}
        <div style={{ flexShrink: 0 }}>
          <div style={{
            width: 40, height: 40,
            borderRadius: '50%',
            background: '#dcfce7',
            border: '1px solid #bbf7d0',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Leaf size={18} style={{ color: '#16a34a' }} />
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginBottom: 10 }}>
            Product Highlights
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {highlightBullets.map((line, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
                  <circle cx="12" cy="12" r="10" fill="#16a34a" opacity="0.15" />
                  <path d="M8 12l3 3 5-5" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span style={{ fontSize: 13.5, color: '#374151', lineHeight: 1.55 }}>{line}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}