'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const REVEAL_SELECTOR = [
  'main section',
  'main article',
  'main .card-surface',
  'main .t-card',
  'main .fs__card',
  'main .core-values__card',
  'main .home-testimonials__card',
  'main .partners-strip__logo-card',
  'footer .footer-cta-bar',
  'footer .footer-main-grid > div'
].join(', ');

export default function GlobalRevealMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const elements = Array.from(document.querySelectorAll(REVEAL_SELECTOR))
      .filter((el) => !el.closest('[data-no-reveal="true"]'));

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -8% 0px' }
    );

    elements.forEach((el, index) => {
      el.classList.add('reveal-on-scroll');
      const variant = el.getAttribute('data-reveal') || 'up';
      const customDelay = el.getAttribute('data-reveal-delay');
      el.classList.add(`reveal-${variant}`);
      el.style.setProperty('--reveal-delay', customDelay ? `${customDelay}ms` : `${(index % 8) * 70}ms`);
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
