import { Headset, Package, ShieldCheck, Truck } from 'lucide-react';

function chunk(array, size) {
  const chunks = [];
  for (let i = 0; i < array.length; i += size) chunks.push(array.slice(i, i + size));
  return chunks;
}

function getDescriptionParagraphs(descriptionHtml, introText) {
  const source = String(descriptionHtml || introText || '').trim();
  if (!source) return [];

  const cleaned = source
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const WHY_CHOOSE_CARDS = [
  {
    icon: ShieldCheck,
    title: 'Quality Assured',
    description: 'Premium HDPE Material for maximum durability',
  },
  {
    icon: Truck,
    title: 'Fast & Safe Delivery',
    description: 'Timely delivery with secure packaging',
  },
  {
    icon: Package,
    title: 'Bulk Order Support',
    description: 'Best pricing for bulk and repeat orders',
  },
  {
    icon: Headset,
    title: 'Dedicated Support',
    description: '24 / 7 customer support available',
  },
];

export default function ProductDescription({
  descriptionHtml,
  introText,
  bullets = []
}) {
  const featureRows = bullets.slice(0, 8);
  const half = Math.ceil(featureRows.length / 2) || 1;
  const featureGroups = chunk(featureRows, half);
  const paragraphs = getDescriptionParagraphs(descriptionHtml, introText);

  return (
    <section style={{ width: '100%', maxWidth: 1180, margin: '32px auto 0', padding: '0 20px' }}>

      {/* ── Description + Key Features ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: featureRows.length ? '1.4fr 1fr' : '1fr',
        gap: 0,
        border: '1px solid #e2eaf4',
        borderRadius: 18,
        background: '#fff',
        overflow: 'hidden',
        marginBottom: 0,
      }}
        className="prod-desc-grid"
      >
        {/* Left: description */}
        <div style={{
          padding: '32px 36px',
          borderRight: featureRows.length ? '1px solid #e2eaf4' : 'none',
        }}
          className="prod-desc-left"
        >
          <h2 style={{
            fontSize: 'clamp(1.6rem, 3vw, 2.2rem)',
            fontWeight: 800,
            color: '#0f172a',
            letterSpacing: '-0.03em',
            textAlign: 'center',
            marginBottom: 20,
          }}>
            Product Description
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {paragraphs.length ? (
              paragraphs.map((paragraph, index) => (
                <p key={`desc-paragraph-${index}`} style={{
                  fontSize: 15,
                  lineHeight: 1.8,
                  color: '#334155',
                  textAlign: 'center',
                  margin: 0,
                }}>
                  {paragraph}
                </p>
              ))
            ) : (
              <p style={{ fontSize: 15, lineHeight: 1.8, color: '#334155', textAlign: 'center', margin: 0 }}>
                {introText}
              </p>
            )}
          </div>
        </div>

        {/* Right: Key Features */}
        {featureRows.length > 0 && (
          <div style={{ padding: '32px 28px', background: '#fff' }}>
            <h3 style={{
              fontSize: 18,
              fontWeight: 800,
              color: '#0f172a',
              marginBottom: 18,
              letterSpacing: '-0.01em',
            }}>
              Key Features
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: featureGroups.length > 1 ? '1fr 1fr' : '1fr',
              gap: '4px 24px',
            }}>
              {featureGroups.map((group, groupIndex) => (
                <ul key={`feature-group-${groupIndex}`} style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {group.map((entry) => (
                    <li key={`feature-${entry.id || entry.label}`} style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      fontSize: 14,
                      lineHeight: 1.55,
                      color: '#334155',
                    }}>
                      {/* Blue circle bullet */}
                      <span style={{
                        width: 8, height: 8,
                        borderRadius: '50%',
                        background: '#2563eb',
                        flexShrink: 0,
                        marginTop: 5,
                      }} />
                      <span>
                        <span style={{ fontWeight: 700, color: '#0f172a' }}>{entry.label}:</span>{' '}
                        <span>{entry.value}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Why Choose Our Products ── */}
      <div style={{
        marginTop: 32,
        padding: '36px 24px 32px',
        border: '1px solid #e2eaf4',
        borderRadius: 18,
        background: '#fff',
      }}>
        <h3 style={{
          fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
          fontWeight: 900,
          color: '#0f172a',
          letterSpacing: '-0.04em',
          textAlign: 'center',
          marginBottom: 6,
        }}>
          Why Choose Our Products?
        </h3>
        <p style={{
          textAlign: 'center',
          fontSize: 15,
          color: '#64748b',
          marginBottom: 28,
        }}>
          Trusted by thousands of customers worldwide
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
        }}
          className="why-choose-grid"
        >
          {WHY_CHOOSE_CARDS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} style={{
                border: '1px solid #e2eaf4',
                borderRadius: 14,
                background: '#fff',
                padding: '22px 18px 20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 0,
              }}>
                {/* Icon circle */}
                <div style={{
                  width: 44, height: 44,
                  borderRadius: '50%',
                  border: '1px solid #dbe4ef',
                  background: '#f8fafc',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#2563eb',
                  marginBottom: 14,
                }}>
                  <Icon size={20} />
                </div>

                <h4 style={{
                  fontSize: 17,
                  fontWeight: 800,
                  color: '#0f172a',
                  marginBottom: 6,
                  letterSpacing: '-0.01em',
                }}>
                  {item.title}
                </h4>
                <p style={{
                  fontSize: 13,
                  color: '#64748b',
                  lineHeight: 1.55,
                  margin: 0,
                }}>
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Responsive overrides */}
      <style>{`
        @media (max-width: 820px) {
          .prod-desc-grid {
            grid-template-columns: 1fr !important;
          }
          .prod-desc-left {
            border-right: none !important;
            border-bottom: 1px solid #e2eaf4;
            padding: 24px 20px !important;
          }
          .why-choose-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 480px) {
          .why-choose-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </section>
  );
}