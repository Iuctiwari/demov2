'use client';
import { useEffect, useRef, useState } from 'react';

const WHY_CHOOSE_ITEMS = [
  {
    title: 'Experience',
    description:
      'Over 16 years delivering innovative and dependable protective fabric solutions for industrial, agricultural, and commercial applications.',
  },
  {
    title: 'Responsible',
    description:
      'Rigorous quality checks at every stage — from raw material inspection through production to container loading.',
  },
  {
    title: 'Customization & Bulk Production',
    description:
      'Tailor-made solutions for your exact GSM and size needs, with large-scale capacity to handle bulk orders on time.',
  },
  {
    title: 'Superior Quality Materials',
    description:
      'High-grade standardized raw materials with stringent quality checks ensure consistent durability and performance.',
  },
];

function ProgressBar({ label, value, suffix }) {
  const [w, setW] = useState(0);
  const ref = useRef();
  useEffect(() => {
    const ob = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setTimeout(() => setW(value), 100); ob.disconnect(); }
    }, { threshold: 0.4 });
    if (ref.current) ob.observe(ref.current);
    return () => ob.disconnect();
  }, [value]);

  return (
    <div className="pb" ref={ref}>
      <div className="pb__row">
        <span className="pb__label">{label}</span>
        <span className="pb__val">{suffix}</span>
      </div>
      <div className="pb__track">
        <div className="pb__fill" style={{ width: `${w}%` }} />
      </div>
      <style jsx>{`
        .pb { display: grid; gap: 9px; }
        .pb__row { display: flex; align-items: center; justify-content: space-between; }
        .pb__label { font-family: 'Poppins', sans-serif; font-size: 14px; font-weight: 500; color: rgba(255,255,255,.78); }
        .pb__val   { font-family: 'Poppins', sans-serif; font-size: 14px; font-weight: 700; color: rgba(206,42,34,.75); }
        .pb__track { width: 100%; height: 5px; background: rgba(255,255,255,.1); border-radius: 999px; overflow: hidden; }
        .pb__fill  { height: 100%; border-radius: 999px; background: rgba(206,42,34,.8);
                     transition: width 1.15s cubic-bezier(.22,.68,0,1.2); }
      `}</style>
    </div>
  );
}

export default function WhyChooseMegatexSection() {
  return (
    <section className="wc">
      <div className="wc__inner">

        {/* LEFT */}
        <div className="wc__left">
          <p className="wc__eye">03. Why Choose Us</p>
          <h2 className="wc__h2">Why Choose<br />MEGATEX</h2>
          <p className="wc__body">
            Megatex combines experience, responsible quality control, modern manufacturing, and large-scale
            customization to deliver dependable protective fabric solutions for industrial, agricultural, and commercial
            applications.
          </p>
          <div className="wc__bars">
            <ProgressBar label="Experience"       value={88} suffix="16+ Years"      />
            <ProgressBar label="Quality Checking" value={94} suffix="Raw To Loading" />
            <ProgressBar label="Bulk Production"  value={82} suffix="On Time"        />
          </div>
        </div>

        {/* RIGHT — 2×2 grid, no icons */}
        <div className="wc__grid">
          {WHY_CHOOSE_ITEMS.map((item, i) => (
            <article className="wc__card" key={item.title} style={{ animationDelay: `${i * 0.1}s` }}>
              <h3 className="wc__card-h">{item.title}</h3>
              <p  className="wc__card-p">{item.description}</p>
            </article>
          ))}
        </div>

      </div>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');

        @keyframes wc-up   { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes wc-left { from{opacity:0;transform:translateX(-24px)} to{opacity:1;transform:translateX(0)} }

        .wc {
          font-family: 'Poppins', sans-serif;
          background: #1c2129;
          padding: 92px 0 96px;
          position: relative;
          overflow: hidden;
        }
        .wc::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 3px;
          background: linear-gradient(90deg, #2249B8, #2249B8);
        }
        .wc::after {
          content: '';
          position: absolute; bottom: -140px; right: -140px;
          width: 560px; height: 560px; border-radius: 50%;
          border: 1px solid rgba(255,255,255,.03);
          pointer-events: none;
        }

        .wc__inner {
          max-width: 1240px; margin: 0 auto; padding: 0 36px;
          display: grid;
          grid-template-columns: 0.4fr 0.6fr;
          gap: 80px; align-items: center;
          position: relative; z-index: 1;
        }

        .wc__left { animation: wc-left 0.7s cubic-bezier(.22,.68,0,1.2) both; }

        .wc__eye {
          font-size: 11px; font-weight: 700; letter-spacing: .2em;
          text-transform: uppercase; color: rgba(206,42,34,.8); margin: 0 0 20px;
        }

        .wc__h2 {
          font-size: clamp(2.4rem,4.5vw,4rem); font-weight: 600;
          line-height: 1.08; letter-spacing: -.04em;
          color: #fff; margin: 0 0 24px;
        }

        .wc__body {
          font-size: 15px; font-weight: 400; line-height: 1.82;
          color: rgba(255,255,255,.48); margin: 0 0 52px; max-width: 44ch;
        }

        .wc__bars { display: grid; gap: 30px; }

        /* ── right grid ── */
        .wc__grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 16px;
        }

        /* ── card — min-height 60px, content trimmed to fit ── */
        .wc__card {
          min-height: 60px;
          background: rgba(255,255,255,.03);
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 4px;
          padding: 22px 22px 20px;
          position: relative; overflow: hidden;

          opacity: 0;
          animation: wc-up 0.6s cubic-bezier(.22,.68,0,1.2) both;

          transition:
            transform    .28s cubic-bezier(.22,.68,0,1.2),
            background   .28s ease,
            border-color .28s ease,
            box-shadow   .28s ease;
        }

        .wc__card::before {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, #2249B8, #2249B8);
          transform: scaleX(0); transform-origin: left;
          transition: transform .34s cubic-bezier(.22,.68,0,1.2);
        }
        .wc__card::after {
          content: '';
          position: absolute; top: 0; left: 0; bottom: 0; width: 3px;
          background: #2249B8;
          transform: scaleY(0); transform-origin: bottom;
          transition: transform .34s cubic-bezier(.22,.68,0,1.2);
        }

        .wc__card:hover {
          transform: translateY(-5px);
          background: rgba(255,255,255,.06);
          border-color: rgba(255,255,255,.16);
          box-shadow: 0 20px 48px rgba(0,0,0,.4);
        }
        .wc__card:hover::before { transform: scaleX(1); }
        .wc__card:hover::after  { transform: scaleY(1); }
        .wc__card:hover .wc__card-h { color: #fff; }

        .wc__card-h {
          font-size: 14.5px; font-weight: 700; line-height: 1.25;
          color: rgba(255,255,255,.92); margin: 0 0 8px;
          letter-spacing: -.01em;
          transition: color .25s;
        }

        .wc__card-p {
          font-size: 12.5px; font-weight: 400; line-height: 1.7;
          color: rgba(255,255,255,.38); margin: 0;
        }

        /* ── responsive ── */
        @media (max-width: 1100px) {
          .wc__inner { grid-template-columns: 1fr; gap: 56px; }
        }
        @media (max-width: 680px) {
          .wc { padding: 68px 0 72px; }
          .wc__inner { padding: 0 20px; }
          .wc__grid { grid-template-columns: 1fr; }
          .wc__h2 { font-size: clamp(2rem, 7vw, 2.8rem); }
        }
      `}</style>
    </section>
  );
}