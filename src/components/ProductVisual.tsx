import { useId } from 'react';
import type { Product } from '../types';

interface ProductVisualProps {
  type: Product['visualType'];
  accentHex?: string;
  className?: string;
}

function getToneSet(hex?: string) {
  const normalized = (hex || '#1E2532').toLowerCase();
  const isLight =
    normalized === '#cbd4df' ||
    normalized === '#e7ecf2' ||
    normalized === '#b8c3d0' ||
    normalized === '#a6b0bd' ||
    normalized === '#c9d2de' ||
    normalized === '#c5cfd9' ||
    normalized === '#e9eef5' ||
    normalized === '#c9d3df' ||
    normalized === '#e7edf4';
  const isBlue = normalized === '#0b63ce' || normalized === '#6ba0da';

  if (isLight) {
    return {
      body: '#E2E8F0',
      bodyDark: '#A8B5C5',
      bodyLight: '#F8FAFC',
      rim: '#94A3B8',
      accent: '#0B63CE',
      detail: '#334155',
      screenBg: '#0F172A',
    };
  }
  if (isBlue) {
    return {
      body: '#0E64CE',
      bodyDark: '#073B7D',
      bodyLight: '#4C96EC',
      rim: '#094B9E',
      accent: '#60A5FA',
      detail: '#E0EEFF',
      screenBg: '#081C3A',
    };
  }
  return {
    body: '#222A38',
    bodyDark: '#0F1520',
    bodyLight: '#3A465B',
    rim: '#4B586E',
    accent: '#2B83EC',
    detail: '#CBD5E1',
    screenBg: '#080C14',
  };
}

export function ProductVisual({ type, accentHex, className = '' }: ProductVisualProps) {
  const t = getToneSet(accentHex);
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const bodyGradId = `body-${uid}`;
  const metalGradId = `metal-${uid}`;
  const shadowId = `shadow-${uid}`;
  const glassId = `glass-${uid}`;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#F8FAFD] to-[#EEF2F7] ${className}`}
    >
      {/* Subtle architectural studio grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(255,255,255,0.95) 0%, rgba(238,242,247,0.4) 68%, rgba(226,232,242,0.5) 100%)',
        }}
      />

      <svg
        viewBox="0 0 360 270"
        className="relative z-10 h-full w-full transition-transform duration-300 ease-out"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={t.bodyLight} />
            <stop offset="48%" stopColor={t.body} />
            <stop offset="100%" stopColor={t.bodyDark} />
          </linearGradient>
          <linearGradient id={metalGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <radialGradient id={shadowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0C1322" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#0C1322" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0C1322" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={glassId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#0B63CE" stopOpacity="0.16" />
          </linearGradient>
        </defs>

        {/* Ground contact shadow */}
        <ellipse cx="180" cy="222" rx="92" ry="13" fill={`url(#${shadowId})`} />

        {type === 'headphones' && (
          <g>
            {/* Headband arc */}
            <path
              d="M110 132 C110 62, 250 62, 250 132"
              fill="none"
              stroke={`url(#${bodyGradId})`}
              strokeWidth="16"
              strokeLinecap="round"
            />
            {/* Cushion inner band */}
            <path
              d="M121 124 C121 76, 239 76, 239 124"
              fill="none"
              stroke={t.bodyDark}
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Anodized sliders */}
            <rect x="103" y="122" width="12" height="36" rx="6" fill={`url(#${metalGradId})`} />
            <rect x="245" y="122" width="12" height="36" rx="6" fill={`url(#${metalGradId})`} />
            {/* Left earcup */}
            <g transform="translate(86, 134) rotate(-6)">
              <rect x="0" y="0" width="44" height="78" rx="22" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1" />
              <rect x="28" y="4" width="18" height="70" rx="9" fill={t.bodyDark} />
              <rect x="10" y="16" width="10" height="46" rx="5" fill={t.accent} opacity="0.22" />
              <circle cx="15" cy="39" r="3" fill={t.accent} opacity="0.85" />
            </g>
            {/* Right earcup */}
            <g transform="translate(230, 129) rotate(6)">
              <rect x="0" y="0" width="44" height="78" rx="22" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1" />
              <rect x="-2" y="4" width="18" height="70" rx="9" fill={t.bodyDark} />
              <circle cx="29" cy="39" r="9" fill="none" stroke={t.rim} strokeWidth="1.2" opacity="0.7" />
              <circle cx="29" cy="39" r="3" fill={t.accent} opacity="0.85" />
            </g>
          </g>
        )}

        {type === 'earbuds' && (
          <g>
            {/* Open charging case base */}
            <rect x="106" y="126" width="148" height="84" rx="34" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1.2" />
            <path d="M106 154 L254 154" stroke={t.rim} strokeWidth="1" opacity="0.45" />
            {/* Case lid flipped back */}
            <path d="M114 126 L114 96 C114 70, 246 70, 246 96 L246 126 Z" fill={t.bodyLight} stroke={t.rim} strokeWidth="1" opacity="0.92" />
            {/* Inner cradle recess */}
            <rect x="122" y="106" width="116" height="36" rx="18" fill={t.bodyDark} opacity="0.85" />
            {/* Status LED slit */}
            <rect x="171" y="168" width="18" height="3" rx="1.5" fill={t.accent} />
            {/* Left earbud hovering slightly */}
            <g transform="translate(138, 86)">
              <ellipse cx="14" cy="14" rx="15" ry="12" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1" />
              <rect x="11" y="18" width="8" height="34" rx="4" fill={`url(#${metalGradId})`} />
              <ellipse cx="5" cy="13" rx="5" ry="7" fill={t.bodyDark} />
            </g>
            {/* Right earbud hovering slightly */}
            <g transform="translate(194, 86)">
              <ellipse cx="14" cy="14" rx="15" ry="12" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1" />
              <rect x="9" y="18" width="8" height="34" rx="4" fill={`url(#${metalGradId})`} />
              <ellipse cx="23" cy="13" rx="5" ry="7" fill={t.bodyDark} />
            </g>
          </g>
        )}

        {type === 'speaker' && (
          <g>
            {/* Extruded monolith body */}
            <rect x="108" y="64" width="144" height="148" rx="22" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1.2" />
            {/* Top control bevel */}
            <rect x="128" y="59" width="104" height="6" rx="3" fill={`url(#${metalGradId})`} />
            {/* Perforated acoustic grille */}
            <rect x="120" y="78" width="120" height="120" rx="14" fill={t.bodyDark} opacity="0.28" />
            {/* Precision woofer rings */}
            <circle cx="180" cy="150" r="34" fill="none" stroke={t.detail} strokeWidth="1.4" opacity="0.26" />
            <circle cx="180" cy="150" r="24" fill="none" stroke={t.detail} strokeWidth="1.2" opacity="0.22" />
            <circle cx="180" cy="150" r="10" fill={t.accent} opacity="0.65" />
            {/* Tweeter ring */}
            <circle cx="180" cy="100" r="12" fill="none" stroke={t.detail} strokeWidth="1.2" opacity="0.3" />
            <circle cx="180" cy="100" r="4" fill={t.detail} opacity="0.4" />
            {/* Subtle rubber feet */}
            <rect x="126" y="210" width="22" height="5" rx="2.5" fill={t.bodyDark} />
            <rect x="212" y="210" width="22" height="5" rx="2.5" fill={t.bodyDark} />
            {/* Power accent slit */}
            <rect x="172" y="196" width="16" height="2.5" rx="1.25" fill={t.accent} />
          </g>
        )}

        {type === 'watch' && (
          <g>
            {/* Upper & lower strap */}
            <path d="M150 48 L210 48 L214 96 L146 96 Z" rx="8" fill={t.bodyDark} />
            <path d="M146 176 L214 176 L208 224 L152 224 Z" rx="8" fill={t.bodyDark} />
            {/* Titanium crown & side button */}
            <rect x="228" y="114" width="9" height="22" rx="3" fill={`url(#${metalGradId})`} />
            <rect x="228" y="144" width="5" height="24" rx="2" fill={`url(#${metalGradId})`} />
            {/* Grade-5 Titanium case */}
            <rect x="132" y="84" width="96" height="104" rx="24" fill={`url(#${metalGradId})`} stroke={t.rim} strokeWidth="1" />
            {/* Sapphire glass screen */}
            <rect x="140" y="92" width="80" height="88" rx="18" fill={t.screenBg} />
            <rect x="140" y="92" width="80" height="88" rx="18" fill={`url(#${glassId})`} />
            {/* Minimalist precision watch face */}
            <circle cx="180" cy="136" r="28" fill="none" stroke="#334155" strokeWidth="1.5" strokeDasharray="2 5" />
            <circle cx="180" cy="136" r="21" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="96 40" strokeLinecap="round" transform="rotate(-90 180 136)" />
            <text x="180" y="140" textAnchor="middle" fill="#F8FAFC" fontFamily="IBM Plex Mono, monospace" fontSize="14" fontWeight="600">
              10:09
            </text>
            <text x="180" y="152" textAnchor="middle" fill="#94A3B8" fontFamily="IBM Plex Mono, monospace" fontSize="7">
              68 BPM
            </text>
          </g>
        )}

        {type === 'band' && (
          <g transform="rotate(-12 180 135)">
            {/* Sleek continuous strap */}
            <path d="M156 38 C156 28, 204 28, 204 38 L206 232 C206 242, 154 242, 154 232 Z" fill={t.body} stroke={t.rim} strokeWidth="1" />
            {/* Center glass capsule */}
            <rect x="158" y="84" width="44" height="104" rx="22" fill={t.screenBg} stroke={t.rim} strokeWidth="1.5" />
            <rect x="158" y="84" width="44" height="104" rx="22" fill={`url(#${glassId})`} />
            {/* Crisp minimalist readout */}
            <text x="180" y="122" textAnchor="middle" fill="#F8FAFC" fontFamily="IBM Plex Mono, monospace" fontSize="15" fontWeight="600">
              09
            </text>
            <text x="180" y="139" textAnchor="middle" fill={t.accent} fontFamily="IBM Plex Mono, monospace" fontSize="15" fontWeight="600">
              42
            </text>
            <rect x="169" y="152" width="22" height="4" rx="2" fill="#1E293B" />
            <rect x="169" y="152" width="16" height="4" rx="2" fill={t.accent} />
            <text x="180" y="168" textAnchor="middle" fill="#94A3B8" fontFamily="IBM Plex Mono, monospace" fontSize="6.5">
              8,420
            </text>
          </g>
        )}

        {type === 'powerbank' && (
          <g>
            {/* Main aluminum slab */}
            <rect x="116" y="58" width="128" height="156" rx="18" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1.2" />
            {/* Ribbed side sheen */}
            <line x1="130" y1="74" x2="130" y2="198" stroke="#FFFFFF" strokeWidth="1" opacity="0.16" />
            <line x1="230" y1="74" x2="230" y2="198" stroke="#000000" strokeWidth="1.2" opacity="0.22" />
            {/* Recessed OLED wattage display */}
            <rect x="136" y="80" width="88" height="54" rx="8" fill={t.screenBg} stroke={t.rim} strokeWidth="0.8" />
            <text x="180" y="106" textAnchor="middle" fill="#F8FAFC" fontFamily="IBM Plex Mono, monospace" fontSize="18" fontWeight="600">
              140W
            </text>
            <text x="180" y="122" textAnchor="middle" fill={t.accent} fontFamily="IBM Plex Mono, monospace" fontSize="8">
              PD 3.1 · 92%
            </text>
            {/* Precision charge bar */}
            <rect x="148" y="154" width="64" height="5" rx="2.5" fill={t.bodyDark} />
            <rect x="148" y="154" width="54" height="5" rx="2.5" fill={t.accent} />
            {/* Subtle brand imprint */}
            <text x="180" y="192" textAnchor="middle" fill={t.detail} opacity="0.65" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9" letterSpacing="1.8">
              25000 mAh
            </text>
          </g>
        )}

        {type === 'gancharger' && (
          <g>
            {/* Folding metal prongs on top */}
            <rect x="160" y="54" width="7" height="22" rx="2" fill={`url(#${metalGradId})`} />
            <rect x="193" y="54" width="7" height="22" rx="2" fill={`url(#${metalGradId})`} />
            {/* Matte GaN body */}
            <rect x="122" y="72" width="116" height="132" rx="20" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1.2" />
            {/* Gloss bevel face plate */}
            <rect x="134" y="146" width="92" height="44" rx="10" fill={t.bodyDark} opacity="0.88" />
            {/* USB-C ports x3 */}
            <rect x="148" y="160" width="14" height="5" rx="2.5" fill={t.accent} opacity="0.85" />
            <rect x="170" y="160" width="14" height="5" rx="2.5" fill="#94A3B8" />
            <rect x="192" y="160" width="14" height="5" rx="2.5" fill="#94A3B8" />
            {/* USB-A port */}
            <rect x="158" y="174" width="44" height="6" rx="2" fill="#334155" />
            <rect x="160" y="175" width="40" height="2" rx="1" fill={t.accent} opacity="0.6" />
            {/* Wattage stamp */}
            <text x="180" y="114" textAnchor="middle" fill={t.detail} fontFamily="Plus Jakarta Sans, sans-serif" fontSize="22" fontWeight="700" opacity="0.85">
              100W
            </text>
            <text x="180" y="130" textAnchor="middle" fill={t.detail} opacity="0.5" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" letterSpacing="1.5">
              GAN III
            </text>
          </g>
        )}

        {type === 'keyboard' && (
          <g transform="translate(0, 12)">
            {/* CNC aluminum frame */}
            <rect x="52" y="84" width="256" height="112" rx="14" fill={`url(#${bodyGradId})`} stroke={t.rim} strokeWidth="1.2" />
            {/* Recessed inner plate */}
            <rect x="64" y="96" width="232" height="88" rx="8" fill={t.bodyDark} opacity="0.9" />
            {/* Keycap rows */}
            {[0, 1, 2, 3].map((row) =>
              Array.from({ length: 12 }).map((_, col) => {
                const isEsc = row === 0 && col === 0;
                const isEnter = row === 2 && col === 11;
                const isSpace = row === 3 && col >= 3 && col <= 7;
                if (row === 3 && col > 3 && col <= 7) return null;
                if (row === 0 && col === 11) {
                  // Rotary volume knob
                  return (
                    <g key={`${row}-${col}`}>
                      <circle cx="280" cy="110" r="8.5" fill={`url(#${metalGradId})`} stroke={t.rim} strokeWidth="0.8" />
                      <circle cx="280" cy="110" r="3" fill={t.accent} />
                    </g>
                  );
                }
                const x = 70 + col * 18.2;
                const y = 102 + row * 19.5;
                const w = isSpace ? 87 : 15;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={x}
                    y={y}
                    width={w}
                    height="15"
                    rx="3.2"
                    fill={isEsc || isEnter ? t.accent : t.bodyLight}
                    opacity={isEsc || isEnter ? 0.95 : 0.92}
                  />
                );
              })
            )}
          </g>
        )}

        {type === 'mouse' && (
          <g>
            {/* Ergonomic sculpted silhouette */}
            <path
              d="M180 56 C220 56, 232 92, 230 144 C228 192, 208 214, 180 214 C152 214, 132 192, 130 144 C128 92, 140 56, 180 56 Z"
              fill={`url(#${bodyGradId})`}
              stroke={t.rim}
              strokeWidth="1.2"
            />
            {/* Split button seam */}
            <line x1="180" y1="56" x2="180" y2="122" stroke={t.rim} strokeWidth="1.2" opacity="0.55" />
            <path d="M132 118 Q180 124 228 118" fill="none" stroke={t.rim} strokeWidth="1" opacity="0.45" />
            {/* Machined magnesium scroll wheel */}
            <rect x="174" y="78" width="12" height="28" rx="6" fill={`url(#${metalGradId})`} stroke={t.bodyDark} strokeWidth="0.8" />
            <line x1="180" y1="83" x2="180" y2="101" stroke={t.accent} strokeWidth="2" strokeLinecap="round" />
            {/* Subtle palm light line */}
            <rect x="172" y="182" width="16" height="3" rx="1.5" fill={t.accent} opacity="0.8" />
            {/* Highlight sweep */}
            <path d="M150 76 C140 100, 140 156, 149 182" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.18" />
          </g>
        )}
      </svg>
    </div>
  );
}
