'use client';

import Image from 'next/image';
import ambujaLogo from '../../admin/img/Ambuja-Cement-Logo-Vector.logo.png';
import asianPaintsLogo from '../../admin/img/asianpaints-logo-.png';
import bataLogo from '../../admin/img/Bata-Logo.jpg.jpeg';
import dalmiaLogo from '../../admin/img/Dalmia_Bharat_Group_idt75dg6Gu_0.png';
import bajajLogo from '../../admin/img/logo-Bajaj.png';
import tataMotorsLogo from '../../admin/img/png-transparent-tata-motors-logo-car-tamo-racemo-philippines-car-blue-text-logo-thumbnail.png';
import sonalLogo from '../../admin/img/sonal_logo.png';
import tataSteelLogo from '../../admin/img/tata-steel-logo-blue-background-wur617j4ikw1llzc-wur617j4ikw1llzc.png';

const BRAND_LOGOS = [
  { name: 'Ambuja Cement', src: ambujaLogo.src, width: ambujaLogo.width, height: ambujaLogo.height },
  { name: 'Asian Paints', src: asianPaintsLogo.src, width: asianPaintsLogo.width, height: asianPaintsLogo.height },
  { name: 'Bata', src: bataLogo.src, width: bataLogo.width, height: bataLogo.height },
  { name: 'Dalmia Bharat', src: dalmiaLogo.src, width: dalmiaLogo.width, height: dalmiaLogo.height },
  { name: 'IFFCO', src: '/admin/img/iffco_logo_png.avif', width: 160, height: 50 },
  { name: 'Bajaj', src: bajajLogo.src, width: bajajLogo.width, height: bajajLogo.height },
  { name: 'Tata Motors', src: tataMotorsLogo.src, width: tataMotorsLogo.width, height: tataMotorsLogo.height },
  { name: 'Sonal', src: sonalLogo.src, width: sonalLogo.width, height: sonalLogo.height },
  { name: 'Tata Steel', src: tataSteelLogo.src, width: tataSteelLogo.width, height: tataSteelLogo.height },
];

function Arrow({ right = false }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {right ? <path d="m9 18 6-6-6-6" /> : <path d="m15 18-6-6 6-6" />}
    </svg>
  );
}

export default function BrandPartnersMarquee() {
  return (
    <section className="brand-marquee" data-reveal="up" data-reveal-delay="0">
      <div className="brand-marquee__inner">
        <p className="brand-marquee__eyebrow">Our Brand Partners</p>

        <div className="brand-marquee__bar">
          <div className="brand-marquee__arrow" aria-hidden="true">
            <Arrow />
          </div>

          <div className="brand-marquee__viewport">
            <div className="brand-marquee__track">
              {[...BRAND_LOGOS, ...BRAND_LOGOS].map((logo, index) => (
                <div className="brand-marquee__logo-card" key={`${logo.name}-${index}`}>
                  <Image
                    src={logo.src}
                    alt={logo.name}
                    width={logo.width}
                    height={logo.height}
                    className="brand-marquee__logo"
                    sizes="160px"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="brand-marquee__arrow" aria-hidden="true">
            <Arrow right />
          </div>
        </div>
      </div>

      <style jsx>{`
        .brand-marquee {
          background:
            linear-gradient(135deg, #f8fbff 0%, #fff7ed 52%, #eff6ff 100%);
          padding: 24px 0 22px;
          border-top: 3px solid #2563eb;
          border-bottom: 1px solid rgba(59, 130, 246, 0.14);
          overflow: hidden;
        }

        .brand-marquee__inner {
          width: min(1320px, calc(100% - 24px));
          margin: 0 auto;
        }

        .brand-marquee__eyebrow {
          margin: 0 0 10px;
          text-align: center;
          color: #2563eb;
          font-size: 12px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.18em;
        }

        .brand-marquee__bar {
          display: grid;
          grid-template-columns: 32px minmax(0, 1fr) 32px;
          align-items: center;
          gap: 10px;
          background: rgba(255, 255, 255, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 24px;
          padding: 14px 18px;
          box-shadow: 0 16px 36px rgba(37, 99, 235, 0.08);
          backdrop-filter: blur(8px);
        }

        .brand-marquee__arrow {
          color: #2563eb;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(14, 165, 233, 0.08));
        }

        .brand-marquee__viewport {
          overflow: hidden;
        }

        .brand-marquee__track {
          display: flex;
          align-items: center;
          gap: 28px;
          width: max-content;
          animation: brand-marquee-scroll 24s linear infinite;
        }

        .brand-marquee__logo-card {
          min-width: 138px;
          height: 67px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          padding: 8px 12px;
          border-radius: 16px;
          background: linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.82));
          border: 1px solid rgba(59, 130, 246, 0.12);
          box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
          transition: transform 0.24s ease, box-shadow 0.24s ease, border-color 0.24s ease;
        }

        .brand-marquee__logo-card:nth-child(3n + 1) {
          background:
            linear-gradient(135deg, rgba(255,255,255,0.96), rgba(239,246,255,0.92));
        }

        .brand-marquee__logo-card:nth-child(3n + 2) {
          background:
            linear-gradient(135deg, rgba(255,255,255,0.96), rgba(254,242,242,0.92));
        }

        .brand-marquee__logo-card:nth-child(3n + 3) {
          background:
            linear-gradient(135deg, rgba(255,255,255,0.96), rgba(240,253,244,0.92));
        }

        .brand-marquee__logo-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 16px 30px rgba(37, 99, 235, 0.12);
          border-color: rgba(37, 99, 235, 0.2);
        }

        :global(.brand-marquee__logo) {
          width: auto;
          height: 34px;
          max-width: 150px;
          object-fit: contain;
          filter: grayscale(0.2) saturate(1.05);
          opacity: 0.96;
          transition: transform 0.24s ease, filter 0.24s ease, opacity 0.24s ease;
        }

        .brand-marquee__logo-card:hover :global(.brand-marquee__logo) {
          filter: grayscale(0) saturate(1.12);
          opacity: 1;
          transform: scale(1.04);
        }

        @keyframes brand-marquee-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @media (max-width: 767px) {
          .brand-marquee {
            padding: 20px 0 18px;
          }

          .brand-marquee__bar {
            grid-template-columns: 1fr;
            padding: 12px;
            border-radius: 20px;
          }

          .brand-marquee__arrow {
            display: none;
          }

          .brand-marquee__track {
            gap: 20px;
            animation-duration: 18s;
          }

          .brand-marquee__logo-card {
            min-width: 110px;
            height: 59px;
            padding: 6px 10px;
          }

          :global(.brand-marquee__logo) {
            height: 26px;
            max-width: 112px;
          }
        }
      `}</style>
    </section>
  );
}
