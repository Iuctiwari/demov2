'use client';

import Image from 'next/image';
import amazonLogo from '../../admin/onlineimg/amazon-logo-miscellaneous-wish-text-thumbnail.png';
import googleBusinessLogo from '../../admin/onlineimg/google-my-business-logo-png-transparent.png';
import indiaMartLogo from '../../admin/onlineimg/indiamart-logo.png';
import flipkartLogo from '../../admin/onlineimg/png-clipart-logo-brand-flipkart-computer-icons-logo-for-online-shop-text-logo-thumbnail.png';
import tradeIndiaLogo from '../../admin/onlineimg/TradeIndia.svg.png';

const PARTNER_LOGOS = [
  { name: 'Amazon', src: amazonLogo },
  { name: 'Google My Business', src: googleBusinessLogo },
  { name: 'IndiaMART', src: indiaMartLogo },
  { name: 'Flipkart', src: flipkartLogo },
  { name: 'TradeIndia', src: tradeIndiaLogo },
];

export default function PartnersLogoStrip() {
  return (
    <section className="trust-strip" data-reveal="up" data-reveal-delay="0">
      <div className="trust-strip__inner">
        <p className="trust-strip__eyebrow">Trust & Credibility</p>
        <h2 className="trust-strip__title">
          We Are <span>Certified</span> And Registered With
        </h2>
        <span className="trust-strip__line" />

        <div className="trust-strip__grid">
          {PARTNER_LOGOS.map((logo, index) => (
            <article
              key={logo.name}
              className="trust-strip__card"
              data-reveal="up"
              data-reveal-delay={120 + (index * 90)}
            >
              <div className="trust-strip__logo-wrap">
                <Image
                  src={logo.src}
                  alt={logo.name}
                  className="trust-strip__logo"
                  sizes="(max-width: 768px) 80vw, 360px"
                />
              </div>
            </article>
          ))}
        </div>
      </div>

      <style jsx>{`
        .trust-strip {
          background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
          padding: 46px 0 52px;
        }

        .trust-strip__inner {
          width: min(1320px, calc(100% - 24px));
          margin: 0 auto;
        }

        .trust-strip__eyebrow {
          margin: 0 0 14px;
          text-align: center;
          color: #11244c;
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.18em;
        }

        .trust-strip__title {
          margin: 0;
          text-align: center;
          color: #14213d;
          font-size: clamp(2rem, 4vw, 4rem);
          line-height: 1.08;
          letter-spacing: -0.05em;
          font-weight: 800;
        }

        .trust-strip__title span {
          color: #2563eb;
        }

        .trust-strip__line {
          display: block;
          width: 74px;
          height: 4px;
          border-radius: 999px;
          background: #3b82f6;
          margin: 18px auto 26px;
        }

        .trust-strip__grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 8px;
        }

        .trust-strip__card {
          min-height: 96px;
          background: #ffffff;
          border: 1px solid rgba(59, 130, 246, 0.12);
          border-top: 3px solid #2563eb;
          border-radius: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 10px 8px;
          box-shadow: 0 14px 36px rgba(15, 23, 42, 0.05);
          transition: transform 0.28s ease, box-shadow 0.28s ease, border-color 0.28s ease;
        }

        .trust-strip__card:hover {
          transform: translateY(-8px);
          box-shadow: 0 22px 48px rgba(37, 99, 235, 0.14);
          border-color: rgba(37, 99, 235, 0.25);
        }

        .trust-strip__logo-wrap {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        :global(.trust-strip__logo) {
          width: auto;
          height: 28px;
          max-width: 88%;
          object-fit: contain;
          transition: transform 0.28s ease, filter 0.28s ease;
        }

        .trust-strip__card:hover :global(.trust-strip__logo) {
          transform: scale(1.04);
          filter: saturate(1.05);
        }

        @media (max-width: 1280px) {
          .trust-strip__grid {
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 6px;
          }

          .trust-strip__card {
            min-height: 86px;
            padding: 8px 6px;
          }

          :global(.trust-strip__logo) {
            height: 24px;
          }
        }

        @media (max-width: 1024px) {
          .trust-strip__grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 12px;
          }

          .trust-strip__card {
            min-height: 92px;
            padding: 10px 8px;
          }

          :global(.trust-strip__logo) {
            height: 28px;
          }
        }

        @media (max-width: 767px) {
          .trust-strip {
            padding: 42px 0 48px;
          }

          .trust-strip__grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }

          .trust-strip__card {
            min-height: 92px;
            border-radius: 16px;
            padding: 10px 8px;
          }

          :global(.trust-strip__logo) {
            height: 24px;
            max-width: 88%;
          }
        }
      `}</style>
    </section>
  );
}
