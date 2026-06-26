'use client';

import { useEffect } from 'react';
import API from '../../lib/api';

const themeMap = {
  '--primary': 'primary_color',
  '--secondary': 'secondary_color',
};

function clamp255(n) {
  return Math.max(0, Math.min(255, n));
}

function hexToRgb(hex) {
  if (!hex) return null;
  const raw = String(hex).trim().replace('#', '');
  if (![3, 6].includes(raw.length)) return null;
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const int = Number.parseInt(full, 16);
  if (Number.isNaN(int)) return null;
  return {
    r: (int >> 16) & 255,
    g: (int >> 8) & 255,
    b: int & 255,
  };
}

function rgbToHex({ r, g, b }) {
  const to = (v) => clamp255(v).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

function mixTowards({ r, g, b }, target, amount) {
  const a = Math.max(0, Math.min(1, amount));
  return {
    r: Math.round(r + (target.r - r) * a),
    g: Math.round(g + (target.g - g) * a),
    b: Math.round(b + (target.b - b) * a),
  };
}

export default function ThemeSync() {
  useEffect(() => {
    let active = true;

    API.get('/settings/site')
      .then((res) => {
        if (!active) return;
        // Backend responses in this repo typically look like: { success: true, data: { ... } }
        // But keep this resilient if the API ever nests differently.
        const settings = res?.data?.data || res?.data || {};
        const root = document.documentElement;

        Object.entries(themeMap).forEach(([cssVar, key]) => {
          if (settings[key]) {
            root.style.setProperty(cssVar, settings[key]);
          }
        });

        // Derived variables so the UI can use soft tints / darker shades without hardcoding palette hexes.
        const primaryRgb = hexToRgb(settings.primary_color || getComputedStyle(root).getPropertyValue('--primary'));
        const secondaryRgb = hexToRgb(settings.secondary_color || getComputedStyle(root).getPropertyValue('--secondary'));

        if (primaryRgb) {
          root.style.setProperty('--primary-rgb', `${primaryRgb.r} ${primaryRgb.g} ${primaryRgb.b}`);
          root.style.setProperty('--primary-a07', `rgba(${primaryRgb.r},${primaryRgb.g},${primaryRgb.b},0.07)`);
          root.style.setProperty('--primary-a08', `rgba(${primaryRgb.r},${primaryRgb.g},${primaryRgb.b},0.08)`);
          root.style.setProperty('--primary-a12', `rgba(${primaryRgb.r},${primaryRgb.g},${primaryRgb.b},0.12)`);
          root.style.setProperty('--primary-a18', `rgba(${primaryRgb.r},${primaryRgb.g},${primaryRgb.b},0.18)`);

          // Slightly darker variant for stripes/hover states.
          const darker = mixTowards(primaryRgb, { r: 0, g: 0, b: 0 }, 0.18);
          root.style.setProperty('--primary-dark', rgbToHex(darker));
        }

        if (secondaryRgb) {
          root.style.setProperty('--secondary-rgb', `${secondaryRgb.r} ${secondaryRgb.g} ${secondaryRgb.b}`);
          root.style.setProperty('--secondary-a12', `rgba(${secondaryRgb.r},${secondaryRgb.g},${secondaryRgb.b},0.12)`);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return null;
}
