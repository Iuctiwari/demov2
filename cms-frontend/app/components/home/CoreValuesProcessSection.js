'use client';

const CORE_VALUE_ITEMS = [
  {
    title: 'Quality Excellence',
    description:
      'We are committed to manufacturing products with superior quality standards, using advanced materials to ensure long-lasting performance and durability.',
    icon: 'quality',
    tint: '#e8f1ff',
    iconColor: '#2b6fd6',
  },
  {
    title: 'Innovation & Continuous Improvement',
    description:
      'We constantly upgrade our processes, explore new materials to stay ahead in quality, efficiency, and sustainability.',
    icon: 'innovation',
    tint: '#edf8ea',
    iconColor: '#5aa84f',
  },
  {
    title: 'Customer Satisfaction',
    description:
      'Customer needs are at the heart of our operation — we deliver consistent, reliable, and value-packed solutions to exceed expectations.',
    icon: 'customer',
    tint: '#fdeeee',
    iconColor: '#de5b57',
  },
  {
    title: 'Integrity & Transparency',
    description:
      'We believe in honest communication, ethical business practices, and transparent deals, ensuring trust with our customers, suppliers, and employees.',
    icon: 'integrity',
    tint: '#f3efff',
    iconColor: '#8a6ad8',
  },
  {
    title: 'Commitment & Reliability',
    description:
      'Timely delivery, consistent product quality, and dependable service define our commitment to every customer and partner.',
    icon: 'commitment',
    tint: '#fff5e2',
    iconColor: '#d8a124',
  },
  {
    title: 'Teamwork & Collaboration',
    description:
      'Our strength lies in unity — we work together with mutual respect, coordination, and shared goals to achieve excellence.',
    icon: 'team',
    tint: '#eaf9fb',
    iconColor: '#4ba9b9',
  },
];

function ValueIcon({ kind }) {
  const common = {
    width: '18',
    height: '18',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.8',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  switch (kind) {
    case 'quality':
      return <svg {...common}><path d="M12 3 5 6v5c0 5 3.5 8.3 7 10 3.5-1.7 7-5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>;
    case 'innovation':
      return <svg {...common}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 6 6c0 2.2-1.2 4.1-3 5.2V16H9v-1.8A6 6 0 0 1 6 9a6 6 0 0 1 6-6Z" /></svg>;
    case 'customer':
      return <svg {...common}><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M21 8v6" /><path d="M18 11h6" /></svg>;
    case 'integrity':
      return <svg {...common}><path d="M8 11a4 4 0 1 1 8 0c0 4-4 7-4 7s-4-3-4-7Z" /><circle cx="12" cy="11" r="1.5" /><path d="M5 21c1.5-2.2 3.7-3 7-3s5.5.8 7 3" /></svg>;
    case 'commitment':
      return <svg {...common}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /><path d="m9.5 11.5 1.6 1.6 3.4-3.6" /></svg>;
    case 'team':
      return <svg {...common}><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9" /><path d="M16 3.1a4 4 0 0 1 0 7.8" /></svg>;
    default:
      return <svg {...common}><circle cx="12" cy="12" r="8" /></svg>;
  }
}

export default function CoreValuesProcessSection() {
  return (
    <section className="core-values">
      <div className="core-values__wrap">
        <div className="core-values__intro" data-reveal="left" data-reveal-delay="0">
          <p className="core-values__eyebrow">Our Core Value</p>
          <h2 className="core-values__title">
            Built on a foundation of <span>strong values</span>
          </h2>
          <p className="core-values__copy">
            Every product we make and every relationship we build is guided by a clear set of principles
            that define who we are as a company.
          
            {'\n\n'}
            Our focus on advanced manufacturing, consistent quality control, and customer-first service
            helps us build long-term partnerships with reliable products and timely delivery.
          </p>
        </div>

        <div className="core-values__grid">
          {CORE_VALUE_ITEMS.map((item, index) => (
            <article className="core-values__card" data-reveal="up" data-reveal-delay={120 + (index * 90)} key={item.title}>
              <div className="core-values__card-top">
                <span className="core-values__icon" style={{ background: item.tint, color: item.iconColor }}>
                  <ValueIcon kind={item.icon} />
                </span>
                <h3 className="core-values__card-title">{item.title}</h3>
              </div>
              <p className="core-values__card-copy">{item.description}</p>
            </article>
          ))}
        </div>
      </div>

      <style jsx>{`
        .core-values {
          background: #f5f8fd;
          padding: 56px 0 60px;
        }

        .core-values__wrap {
          width: min(1180px, calc(100% - 40px));
          margin: 0 auto;
          display: grid;
          grid-template-columns: 0.72fr 1.28fr;
          gap: 18px;
          align-items: start;
        }

        .core-values__intro {
          padding: 10px 18px 0 4px;
        }

        .core-values__eyebrow {
          margin: 0 0 12px;
          color: #1fb56a;
          font-size: 12px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .core-values__title {
          margin: 0 0 14px;
          color: #11244c;
          font-size: clamp(2rem, 2.7vw, 2.9rem);
          line-height: 1.16;
          letter-spacing: -0.04em;
          font-weight: 600;
          max-width: 10.5ch;
        }

        .core-values__title span {
          color: #2457ba;
        }

        .core-values__copy {
          margin: 0;
          max-width: 34ch;
          color: #697a93;
          font-size: 14px;
          line-height: 1.72;
          white-space: pre-line;
        }

        .core-values__grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .core-values__card {
          min-height: 166px;
          padding: 18px 16px 16px;
          border-radius: 12px;
          background: #fff;
          border: 1px solid #e8edf5;
          box-shadow: 0 6px 18px rgba(15, 23, 42, 0.035);
        }

        .core-values__card-top {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 12px;
        }

        .core-values__icon {
          width: 36px;
          height: 36px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .core-values__card-title {
          margin: 1px 0 0;
          color: #223a67;
          font-size: 13px;
          line-height: 1.4;
          font-weight: 700;
        }

        .core-values__card-copy {
          margin: 0;
          color: #6d7d95;
          font-size: 12.5px;
          line-height: 1.72;
        }

        @media (max-width: 1100px) {
          .core-values__wrap {
            grid-template-columns: 1fr;
          }

          .core-values__intro {
            padding: 0;
          }

          .core-values__copy,
          .core-values__title {
            max-width: none;
          }
        }

        @media (max-width: 820px) {
          .core-values__grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .core-values {
            padding: 48px 0 52px;
          }

          .core-values__wrap {
            width: min(1240px, calc(100% - 24px));
          }

          .core-values__grid {
            grid-template-columns: 1fr;
          }

        }
      `}</style>
    </section>
  );
}
