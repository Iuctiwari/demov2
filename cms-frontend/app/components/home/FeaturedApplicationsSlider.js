'use client';



import Image from 'next/image';

import iconOne from '../../admin/img/featureicons/1.png';

import iconTwo from '../../admin/img/featureicons/2.png';

import iconThree from '../../admin/img/featureicons/3.png';

import iconFour from '../../admin/img/featureicons/4.png';

import iconFive from '../../admin/img/featureicons/5.png';

import iconSix from '../../admin/img/featureicons/6.png';
import { toAbsoluteMediaUrl } from '../../../lib/runtime-url';



const FEATURED_SERVICE_ITEMS = [

  {

    title: 'Skilled Operations',

    description:

      'Strong process planning and coordinated production teams help maintain consistency across high-volume manufacturing.',

    image: iconOne,

    accent: '#12b5d0',

    tint: '#eaf7fd',

  },

  {

    title: 'Trusted Partnership',

    description:

      'Long-term relationships are built through dependable support, responsive communication, and ethical service commitment.',

    image: iconTwo,

    accent: '#f59e0b',

    tint: '#fff5e8',

  },

  {

    title: 'Customer Protection',

    description:

      'Every order is backed by careful handling, secure processing, and product standards designed to protect customer trust.',

    image: iconThree,

    accent: '#7c3aed',

    tint: '#f3ecff',

  },

  {

    title: 'Recognized Service',

    description:

      'A customer-first approach and consistent delivery create a service experience that stands out in competitive markets.',

    image: iconFour,

    accent: '#ef4444',

    tint: '#fff0f0',

  },

  {

    title: 'Sustainable Innovation',

    description:

      'Smarter ideas, process improvements, and responsible manufacturing choices support better performance over time.',

    image: iconFive,

    accent: '#16a34a',

    tint: '#edf9ef',

  },

  {

    title: 'Verified Quality',

    description:

      'Focused inspection and quality checks help ensure reliable materials, durable output, and dependable application results.',

    image: iconSix,

    accent: '#1d4ed8',

    tint: '#ecf3ff',

  },

];



export default function FeaturedApplicationsSlider() {
  const featuredVisualImage = toAbsoluteMediaUrl('/uploads/banner1.jpg');

  return (

    <section className="fs">

      <div className="fs__wrap">

        <div className="fs__hero">

          <div className="fs__copy" data-reveal="left" data-reveal-delay="0">

            <div className="fs__eyebrow-row">

              <span className="fs__eyebrow-icon" aria-hidden="true">

                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">

                  <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />

                </svg>

              </span>

              <p className="fs__eyebrow">Featured Services</p>

            </div>

            <span className="fs__mini-line" />

            <h2 className="fs__title">

              Find the perfect material with our advanced <span>features</span>

            </h2>

            <span className="fs__title-line" />

            <p className="fs__sub">

              PVC coated tarpaulin is fabricated from 100% polyester scrim coated with high-quality PVC paste on both

              sides to strengthen the binding. It is resistant to water, dirt, sunlight, and chemicals while also

              adding strength and durability for long-term industrial and commercial use.

            </p>

          </div>



          <div className="fs__visual" data-reveal="right" data-reveal-delay="120">

            <div className="fs__dots" />

            <div className="fs__image-frame">

              

              {/* ── CHANGED: real image replacing placeholder ── */}

              <img

                src={featuredVisualImage}

                alt="Factory Visual"

                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 1 }}

              />

            </div>

          </div>

        </div>



        <div className="fs__grid">

          {FEATURED_SERVICE_ITEMS.map((item, index) => (

            <article className="fs__card" data-reveal="up" data-reveal-delay={120 + (index * 80)} key={item.title}>

              <div className="fs__icon-shell" style={{ background: item.tint }}>

                <Image src={item.image} alt={item.title} className="fs__icon-image" sizes="96px" />

              </div>

              <h3 className="fs__card-title">{item.title}</h3>

              <span className="fs__card-line" style={{ background: item.accent }} />

              <p className="fs__card-desc">{item.description}</p>

            </article>

          ))}

        </div>



      </div>



      <style jsx>{`

        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');



        .fs {

          font-family: 'Poppins', sans-serif;

          background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);

          padding: 58px 0 72px;

          overflow: hidden;

        }



        .fs__wrap {

          width: min(1320px, calc(100% - 40px));

          margin: 0 auto;

        }



        .fs__hero {

          display: grid;

          grid-template-columns: 0.4fr 0.6fr;

          gap: 36px;

          align-items: center;

          margin-bottom: 34px;

        }



        .fs__copy {

          max-width: 640px;

        }



        .fs__eyebrow-row {

          display: flex;

          align-items: center;

          gap: 10px;

          margin-bottom: 6px;

        }



        .fs__eyebrow-icon {

          color: #1fb56a;

          display: inline-flex;

          align-items: center;

          justify-content: center;

          line-height: 1;

        }



        .fs__eyebrow {

          margin: 0;

          color: #1fb56a;

          font-size: 13px;

          font-weight: 700;

          text-transform: uppercase;

          letter-spacing: 0.16em;

        }



        .fs__mini-line {

          display: block;

          width: 28px;

          height: 3px;

          border-radius: 999px;

          background: #1fb56a;

          margin: 0 0 18px;

        }



        .fs__title {

          margin: 0;

          color: #0f1c4d;

          font-size: 40px;

          line-height: 1.08;

          font-weight: 600;

          letter-spacing: -0.055em;

          max-width: 11ch;

        }



        .fs__title span {

          color: #2563eb;

        }



        .fs__title-line {

          display: block;

          width: 54px;

          height: 4px;

          border-radius: 999px;

          background: #2563eb;

          margin: 18px 0 18px;

        }



        .fs__sub {

          margin: 0;

          max-width: 37ch;

          color: #5d6d86;

          font-size: 15px;

          line-height: 1.8;

        }



        .fs__visual {

          position: relative;

        }



        .fs__dots {

          position: absolute;

          top: 34px;

          left: 20px;

          width: 92px;

          height: 92px;

          background-image: radial-gradient(rgba(37, 99, 235, 0.24) 1.6px, transparent 1.6px);

          background-size: 10px 10px;

          opacity: 0.75;

          z-index: 0;

        }



        .fs__image-frame {

          position: relative;

          min-height: 360px;

          border-radius: 42px;

          overflow: hidden;

          background: linear-gradient(135deg, #dcecff 0%, #f8fbff 48%, #d7e8ff 100%);

          clip-path: polygon(12% 0, 100% 0, 100% 84%, 88% 100%, 0 100%, 0 18%);

          box-shadow: 0 28px 60px rgba(37, 99, 235, 0.12);

        }



        



        .fs__grid {

          display: grid;

          grid-template-columns: repeat(6, minmax(0, 1fr));

          gap: 18px;

        }



        .fs__card {

          background: #ffffff;

          border: 1px solid #e6edf7;

          border-radius: 22px;

          padding: 20px 18px 22px;

          box-shadow: 0 16px 34px rgba(15, 23, 42, 0.06);

          text-align: left;

        }



        .fs__icon-shell {

          width: 56px;

          height: 56px;

          border-radius: 999px;

          display: inline-flex;

          align-items: center;

          justify-content: center;

          margin-bottom: 14px;

        }



        :global(.fs__icon-image) {

          width: 36px;

          height: 36px;

          object-fit: contain;

        }



        .fs__card-title {

          margin: 0 0 6px;

          color: #13234b;

          font-size: 12px;

          line-height: 1.35;

          font-weight: 700;

        }



        .fs__card-line {

          display: block;

          width: 42px;

          height: 2px;

          border-radius: 999px;

          margin: 10px 0 12px;

        }



        .fs__card-desc {

          margin: 0;

          color: #5d6d86;

          font-size: 13.5px;

          line-height: 1.72;

        }



        @media (max-width: 1220px) {

          .fs__hero {

            grid-template-columns: 1fr;

          }



          .fs__copy,

          .fs__sub,

          .fs__title {

            max-width: none;

          }



          .fs__grid {

            grid-template-columns: repeat(3, minmax(0, 1fr));

          }

        }



        @media (max-width: 860px) {

          .fs__grid {

            grid-template-columns: repeat(2, minmax(0, 1fr));

          }



          .fs__image-frame {

            min-height: 300px;

          }

        }



        @media (max-width: 640px) {

          .fs {

            padding: 48px 0 56px;

          }



          .fs__wrap {

            width: min(1320px, calc(100% - 24px));

          }



          .fs__hero {

            gap: 26px;

            margin-bottom: 28px;

          }



          .fs__title {

            font-size: clamp(2rem, 10vw, 3rem);

          }



          .fs__grid {

            grid-template-columns: 1fr;

            gap: 16px;

          }



          .fs__card {

            padding: 16px 14px;

          }



          .fs__icon-shell {

            width: 48px;

            height: 48px;

            margin-bottom: 12px;

          }



          :global(.fs__icon-image) {

            width: 30px;

            height: 30px;

          }



          .fs__card-title {

            font-size: 11px;

            line-height: 1.35;

            min-height: auto;

          }



          .fs__card-line {

            margin: 8px 0 10px;

          }



          .fs__card-desc {

            font-size: 11.5px;

            line-height: 1.65;

          }



          .fs__image-frame {

            min-height: 260px;

            clip-path: none;

            border-radius: 26px;

          }



          .fs__image-placeholder {

            inset: 16px;

            border-radius: 22px;

            padding: 20px;

          }

        }

      `}</style>

    </section>

  );

}
