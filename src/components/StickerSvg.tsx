import React from 'react';
import type { StickerId } from '../types/studio';

export function getStickerMarkup(id: StickerId): string {
  switch (id) {
    case 'goldfish-3d':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100">
        <defs>
          <radialGradient id="gfBody" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="#fff3b0"/>
            <stop offset="35%" stop-color="#ff8c1a"/>
            <stop offset="85%" stop-color="#e04300"/>
            <stop offset="100%" stop-color="#9e2400"/>
          </radialGradient>
          <linearGradient id="gfFin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffd280" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#ff5e14" stop-opacity="0.72"/>
          </linearGradient>
        </defs>
        <path d="M74 44 C92 18, 114 14, 112 36 C110 46, 98 50, 96 52 C104 58, 114 70, 108 82 C100 94, 84 74, 72 60 Z" fill="url(#gfFin)" stroke="#ffae52" stroke-width="1.5"/>
        <path d="M36 30 C44 12, 66 12, 72 32 Z" fill="url(#gfFin)"/>
        <path d="M40 68 C48 84, 62 84, 66 68 Z" fill="url(#gfFin)"/>
        <ellipse cx="48" cy="50" rx="32" ry="21" fill="url(#gfBody)" stroke="#ff9a3c" stroke-width="1.5"/>
        <ellipse cx="38" cy="40" rx="14" ry="5" fill="#ffffff" fill-opacity="0.45"/>
        <circle cx="26" cy="45" r="5" fill="#ffffff"/>
        <circle cx="25" cy="45" r="2.8" fill="#0f172a"/>
        <circle cx="24" cy="44" r="1" fill="#ffffff"/>
      </svg>`;

    case 'goldfish-bubble':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 110">
        <defs>
          <radialGradient id="gbBubble" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85"/>
            <stop offset="45%" stop-color="#7dd3fc" stop-opacity="0.32"/>
            <stop offset="80%" stop-color="#0284c7" stop-opacity="0.58"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.9"/>
          </radialGradient>
        </defs>
        <circle cx="55" cy="55" r="46" fill="#0ea5e9" fill-opacity="0.22"/>
        <path d="M68 53 C82 38, 92 40, 88 54 C92 68, 80 72, 68 59 Z" fill="#ff7a1a" fill-opacity="0.88"/>
        <ellipse cx="50" cy="57" rx="21" ry="14" fill="#ff7014"/>
        <ellipse cx="46" cy="51" rx="9" ry="3.5" fill="#ffd9a0" fill-opacity="0.6"/>
        <circle cx="36" cy="54" r="3.5" fill="#ffffff"/>
        <circle cx="35.5" cy="54" r="2" fill="#0f172a"/>
        <circle cx="55" cy="55" r="46" fill="url(#gbBubble)" stroke="#e0f2fe" stroke-width="2.5"/>
        <ellipse cx="38" cy="31" rx="14" ry="7" transform="rotate(-26 38 31)" fill="#ffffff" fill-opacity="0.85"/>
      </svg>`;

    case 'aero-globe':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <radialGradient id="oceanG" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#93e2ff"/>
            <stop offset="48%" stop-color="#0284c7"/>
            <stop offset="100%" stop-color="#0a2e6e"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="43" fill="url(#oceanG)" stroke="#ffffff" stroke-width="2.5"/>
        <path d="M26 32 C36 22, 52 24, 56 35 C58 42, 46 46, 48 56 C50 66, 36 74, 26 62 C20 52, 20 40, 26 32 Z" fill="#22c55e" stroke="#86efac" stroke-width="1"/>
        <path d="M62 24 C74 26, 84 40, 80 56 C76 68, 64 70, 62 56 C60 44, 56 34, 62 24 Z" fill="#16a34a" stroke="#86efac" stroke-width="1"/>
        <ellipse cx="38" cy="27" rx="18" ry="9" transform="rotate(-20 38 27)" fill="#ffffff" fill-opacity="0.52"/>
      </svg>`;

    case 'aero-start-btn':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 68">
        <defs>
          <linearGradient id="stBtn" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#a5e8ff"/>
            <stop offset="46%" stop-color="#228ef5"/>
            <stop offset="52%" stop-color="#0c61cc"/>
            <stop offset="100%" stop-color="#3bb6ff"/>
          </linearGradient>
        </defs>
        <g transform="rotate(-12 60 34)">
          <rect x="10" y="14" width="96" height="36" rx="18" fill="url(#stBtn)" stroke="#ffffff" stroke-width="3"/>
          <rect x="16" y="17" width="84" height="12" rx="6" fill="#ffffff" fill-opacity="0.45"/>
          <text x="58" y="38" text-anchor="middle" fill="#ffffff" font-family="Tahoma, sans-serif" font-weight="700" font-size="18">start</text>
        </g>
        <polygon points="94,34 94,62 102,55 108,65 113,62 107,52 117,52" fill="#ffffff" stroke="#0f172a" stroke-width="2.5" stroke-linejoin="round"/>
      </svg>`;

    case 'y2k-cool':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 70">
        <g transform="rotate(-7 60 35)">
          <rect x="8" y="12" width="104" height="46" fill="#0b3be0" stroke="#ffffff" stroke-width="3"/>
          <text x="60" y="45" text-anchor="middle" fill="#ffffff" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="30" letter-spacing="1">COOL</text>
        </g>
      </svg>`;

    case 'y2k-bang':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80">
        <g transform="rotate(14 50 40)">
          <rect x="14" y="14" width="72" height="52" fill="#0b3be0" stroke="#ffffff" stroke-width="3"/>
          <text x="50" y="51" text-anchor="middle" fill="#ffffff" font-family="Impact, Arial Black, sans-serif" font-weight="900" font-size="34" letter-spacing="2">!!!</text>
        </g>
      </svg>`;

    case 'pixel-star':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" shape-rendering="crispEdges">
        <path d="M40 12 H52 V24 H64 V32 H80 V44 H68 V56 H76 V76 H60 V68 H48 V60 H36 V68 H20 V76 H28 V56 H16 V44 H32 V32 H40 Z" fill="#facc15" stroke="#b45309" stroke-width="4"/>
        <rect x="38" y="26" width="16" height="16" fill="#fef08a"/>
        <rect x="74" y="68" width="12" height="12" fill="#fde047" stroke="#b45309" stroke-width="2"/>
      </svg>`;

    case 'halftone-star':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <pattern id="htDots" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="2.7" fill="#1d4ed8"/>
          </pattern>
        </defs>
        <path d="M50 6 L62 36 L94 38 L69 59 L77 91 L50 73 L23 91 L31 59 L6 38 L38 36 Z" fill="url(#htDots)" stroke="#60a5fa" stroke-width="2"/>
      </svg>`;

    case 'win-error-x':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <radialGradient id="rxG" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#ff9999"/>
            <stop offset="45%" stop-color="#ef4444"/>
            <stop offset="100%" stop-color="#991b1b"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="42" fill="url(#rxG)" stroke="#ffffff" stroke-width="4"/>
        <path d="M32 32 L68 68 M68 32 L32 68" stroke="#ffffff" stroke-width="11" stroke-linecap="round"/>
      </svg>`;

    case 'paint-toolbar':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 130">
        <rect x="2" y="2" width="60" height="126" fill="#d4d0c8" stroke="#404040" stroke-width="2"/>
        <rect x="4" y="4" width="56" height="122" fill="none" stroke="#ffffff" stroke-width="2"/>
        <g fill="#f1f5f9" stroke="#64748b" stroke-width="1.5">
          <rect x="8" y="10" width="22" height="22"/><rect x="34" y="10" width="22" height="22"/>
          <rect x="8" y="35" width="22" height="22"/><rect x="34" y="35" width="22" height="22"/>
          <rect x="8" y="60" width="22" height="22"/><rect x="34" y="60" width="22" height="22"/>
          <rect x="8" y="85" width="22" height="22"/><rect x="34" y="85" width="22" height="22"/>
        </g>
        <path d="M14 16 L24 26 M40 16 L50 26" stroke="#0f172a" stroke-width="2"/>
        <circle cx="19" cy="46" r="5" fill="#2563eb"/>
        <text x="45" y="52" text-anchor="middle" font-family="serif" font-weight="700" font-size="14" fill="#0f172a">A</text>
        <rect x="13" y="66" width="12" height="10" fill="none" stroke="#0f172a" stroke-width="1.5"/>
        <ellipse cx="45" cy="71" rx="6" ry="4" fill="none" stroke="#0f172a" stroke-width="1.5"/>
        <rect x="10" y="110" width="44" height="12" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>
      </svg>`;

    case 'aero-bubble':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <radialGradient id="bGrad" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
            <stop offset="30%" stop-color="#a5f3fc" stop-opacity="0.55"/>
            <stop offset="75%" stop-color="#0284c7" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.88"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="44" fill="url(#bGrad)" stroke="#e0f2fe" stroke-width="2.5"/>
        <ellipse cx="34" cy="30" rx="14" ry="8" transform="rotate(-28 34 30)" fill="#ffffff" fill-opacity="0.85"/>
        <circle cx="68" cy="70" r="6" fill="#ffffff" fill-opacity="0.55"/>
      </svg>`;

    case 'aqua-star':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="sGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#bae6fd"/>
            <stop offset="48%" stop-color="#0ea5e9"/>
            <stop offset="52%" stop-color="#0369a1"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
        </defs>
        <path d="M50 6 L62 35 L94 37 L69 58 L77 90 L50 72 L23 90 L31 58 L6 37 L38 35 Z" fill="url(#sGrad)" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"/>
        <path d="M50 13 L59 35 L82 37 L50 50 L18 37 L41 35 Z" fill="#ffffff" fill-opacity="0.45"/>
      </svg>`;

    case 'y2k-butterfly':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="wingG" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#67e8f9"/>
            <stop offset="50%" stop-color="#2563eb"/>
            <stop offset="100%" stop-color="#34d399"/>
          </linearGradient>
        </defs>
        <path d="M48 48 C28 14, 6 20, 12 44 C16 58, 34 58, 48 52 Z" fill="url(#wingG)" stroke="#ffffff" stroke-width="2.5"/>
        <path d="M52 48 C72 14, 94 20, 88 44 C84 58, 66 58, 52 52 Z" fill="url(#wingG)" stroke="#ffffff" stroke-width="2.5"/>
        <path d="M48 54 C32 58, 18 74, 28 84 C36 92, 46 76, 49 60 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>
        <path d="M52 54 C68 58, 82 74, 72 84 C64 92, 54 76, 51 60 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="2.5"/>
        <rect x="47" y="34" width="6" height="38" rx="3" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.5"/>
        <circle cx="28" cy="38" r="5" fill="#ffffff" fill-opacity="0.65"/>
        <circle cx="72" cy="38" r="5" fill="#ffffff" fill-opacity="0.65"/>
      </svg>`;

    case 'aero-leaf':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="lGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#bef264"/>
            <stop offset="50%" stop-color="#22c55e"/>
            <stop offset="100%" stop-color="#0d9488"/>
          </linearGradient>
        </defs>
        <path d="M84 16 C40 16, 18 40, 18 76 C54 76, 84 54, 84 16 Z" fill="url(#lGrad)" stroke="#ffffff" stroke-width="3"/>
        <path d="M16 84 C32 68, 52 48, 76 24" fill="none" stroke="#ecfccb" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="42" cy="40" rx="12" ry="5" transform="rotate(-38 42 40)" fill="#ffffff" fill-opacity="0.45"/>
      </svg>`;

    case 'chrome-heart':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="cGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="42%" stop-color="#93c5fd"/>
            <stop offset="52%" stop-color="#1d4ed8"/>
            <stop offset="85%" stop-color="#bfdbfe"/>
            <stop offset="100%" stop-color="#ffffff"/>
          </linearGradient>
        </defs>
        <path d="M50 86 C20 66, 8 48, 10 31 C12 16, 28 12, 40 20 C45 23, 48 27, 50 32 C52 27, 55 23, 60 20 C72 12, 88 16, 90 31 C92 48, 80 66, 50 86 Z" fill="url(#cGrad)" stroke="#1e3a8a" stroke-width="3"/>
        <ellipse cx="32" cy="30" rx="10" ry="5" transform="rotate(-24 32 30)" fill="#ffffff" fill-opacity="0.8"/>
      </svg>`;

    case 'cd-disc':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="cdGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e2e8f0"/>
            <stop offset="30%" stop-color="#7dd3fc"/>
            <stop offset="55%" stop-color="#a7f3d0"/>
            <stop offset="78%" stop-color="#fbcfe8"/>
            <stop offset="100%" stop-color="#cbd5e1"/>
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="44" fill="url(#cdGrad)" stroke="#475569" stroke-width="2.5"/>
        <polygon points="50,50 18,16 38,8" fill="#ffffff" fill-opacity="0.55"/>
        <polygon points="50,50 82,84 62,92" fill="#ffffff" fill-opacity="0.45"/>
        <circle cx="50" cy="50" r="15" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
        <circle cx="50" cy="50" r="7" fill="#0f172a"/>
      </svg>`;

    case 'sparkle-burst':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <path d="M50 4 L58 40 L96 50 L58 60 L50 96 L42 60 L4 50 L42 40 Z" fill="#fef08a" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"/>
        <path d="M78 14 L81 24 L91 27 L81 30 L78 40 L75 30 L65 27 L75 24 Z" fill="#7dd3fc" stroke="#ffffff" stroke-width="2"/>
        <circle cx="22" cy="76" r="5" fill="#ffffff"/>
      </svg>`;

    case 'pixel-cam':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="10" y="28" width="80" height="54" rx="4" fill="#cbd5e1" stroke="#1e293b" stroke-width="4"/>
        <rect x="30" y="16" width="26" height="14" fill="#94a3b8" stroke="#1e293b" stroke-width="4"/>
        <rect x="16" y="34" width="68" height="12" fill="#2563eb"/>
        <circle cx="52" cy="57" r="17" fill="#0f172a" stroke="#ffffff" stroke-width="4"/>
        <circle cx="52" cy="57" r="9" fill="#38bdf8"/>
        <circle cx="48" cy="53" r="3" fill="#ffffff"/>
        <rect x="70" y="37" width="10" height="6" fill="#fef08a"/>
      </svg>`;

    case 'rainbow-arc':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <path d="M12 72 A38 38 0 0 1 88 72" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>
        <path d="M20 72 A30 30 0 0 1 80 72" fill="none" stroke="#34d399" stroke-width="8" stroke-linecap="round"/>
        <path d="M28 72 A22 22 0 0 1 72 72" fill="none" stroke="#fde047" stroke-width="8" stroke-linecap="round"/>
        <circle cx="18" cy="74" r="10" fill="#ffffff" stroke="#bae6fd" stroke-width="2"/>
        <circle cx="82" cy="74" r="10" fill="#ffffff" stroke="#bae6fd" stroke-width="2"/>
      </svg>`;

    case 'sunburst-orb':
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs>
          <radialGradient id="orbG" cx="38%" cy="32%" r="65%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="35%" stop-color="#38bdf8"/>
            <stop offset="78%" stop-color="#0284c7"/>
            <stop offset="100%" stop-color="#0369a1"/>
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="42" fill="url(#orbG)" stroke="#ffffff" stroke-width="3"/>
        <ellipse cx="50" cy="28" rx="26" ry="12" fill="#ffffff" fill-opacity="0.5"/>
        <path d="M22 64 Q50 82 78 64" fill="none" stroke="#a5f3fc" stroke-width="4" stroke-linecap="round"/>
      </svg>`;
  }
}

export const StickerSvg: React.FC<{
  id: StickerId;
  className?: string;
  decorative?: boolean;
}> = ({ id, className = 'w-10 h-10', decorative = false }) => {
  const svgUri = `data:image/svg+xml;utf8,${encodeURIComponent(getStickerMarkup(id))}`;
  return (
    <img
      src={svgUri}
      alt={decorative ? '' : id}
      className={className}
      draggable={false}
      referrerPolicy="no-referrer"
    />
  );
};
