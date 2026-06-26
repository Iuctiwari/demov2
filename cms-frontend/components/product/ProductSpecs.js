'use client';

import { Palette, Scissors, Layers, Wrench, Ruler, Cog, Target, Package, Weight, RotateCcw, Box, Cpu } from 'lucide-react';

const SPEC_ICONS = {
  'Colour': Palette,
  'Color': Palette,
  'Design Type': Scissors,
  'Layer': Layers,
  'Material': Wrench,
  'Size': Ruler,
  'Technique': Cog,
  'Usage': Target,
  'Capacity': Weight,
  'Reusable': RotateCcw,
  'Top Type': Box,
  'Application': Cpu,
  'Product Type': Package,
};

const DEFAULT_ICONS = [Ruler, Wrench, Layers, RotateCcw, Box, Cpu, Target, Package];

export default function ProductSpecs({ specs = [] }) {
  if (!specs.length) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 text-center text-sm text-gray-500">
        Specifications not available.
      </div>
    );
  }

  return (
    <div style={{
      border: '1px solid #e2eaf4',
      borderRadius: 14,
      overflow: 'hidden',
      background: '#fff',
    }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
      }}>
        {specs.slice(0, 6).map((spec, index) => {
          const Icon = SPEC_ICONS[spec.label] || DEFAULT_ICONS[index % DEFAULT_ICONS.length];
          const isLastRow = index >= specs.slice(0, 6).length - 2;
          const isRightCol = index % 2 === 1;

          return (
            <div
              key={spec.id || `${spec.label}-${index}`}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: '14px 16px',
                borderBottom: isLastRow ? 'none' : '1px solid #e2eaf4',
                borderRight: isRightCol ? 'none' : '1px solid #e2eaf4',
                background: '#fff',
              }}
            >
              {/* Icon */}
              <div style={{
                width: 34, height: 34,
                borderRadius: 8,
                background: '#f1f5f9',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
                marginTop: 1,
              }}>
                <Icon size={16} style={{ color: '#475569' }} />
              </div>

              {/* Text */}
              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#64748b',
                  marginBottom: 2,
                  letterSpacing: '0.01em',
                }}>
                  {spec.label}
                </div>
                <div style={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: '#0f172a',
                  lineHeight: 1.35,
                }}>
                  {spec.value || 'Not specified'}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}