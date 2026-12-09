/**
 * Curated offline-safe vector avatars for CampusFix AKGEC user profiles.
 * Rendered as self-contained SVG data URIs so they never break without internet.
 */
const makeSvgDataUri = (svgBody) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${svgBody}</svg>`
  )}`;

export const PRESET_AVATARS = [
  {
    id: 'avatar-crimson-engineer',
    label: 'Crimson Engineer',
    src: makeSvgDataUri(`
      <defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#9E1B32"/><stop offset="100%" stop-color="#E11D48"/></linearGradient></defs>
      <rect width="120" height="120" rx="28" fill="url(#g1)"/>
      <circle cx="60" cy="45" r="20" fill="#FDE68A"/>
      <path d="M36 42c0-14 11-24 24-24s24 10 24 24H36z" fill="#FFFFFF" opacity="0.92"/>
      <path d="M24 108c4-22 18-32 36-32s32 10 36 32" fill="#0F172A" opacity="0.88"/>
    `),
  },
  {
    id: 'avatar-amber-scholar',
    label: 'Amber Scholar',
    src: makeSvgDataUri(`
      <defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#D97706"/><stop offset="100%" stop-color="#F59E0B"/></linearGradient></defs>
      <rect width="120" height="120" rx="28" fill="url(#g2)"/>
      <circle cx="60" cy="47" r="19" fill="#FEF3C7"/>
      <polygon points="60,18 90,30 60,40 30,30" fill="#1E293B"/>
      <path d="M25 108c4-21 17-31 35-31s31 10 35 31" fill="#1E293B" opacity="0.9"/>
    `),
  },
  {
    id: 'avatar-cyber-sky',
    label: 'Tech Coder',
    src: makeSvgDataUri(`
      <defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0284C7"/><stop offset="100%" stop-color="#38BDF8"/></linearGradient></defs>
      <rect width="120" height="120" rx="28" fill="url(#g3)"/>
      <circle cx="60" cy="46" r="20" fill="#F8FAFC"/>
      <rect x="43" y="40" width="14" height="9" rx="3" fill="#0F172A"/>
      <rect x="63" y="40" width="14" height="9" rx="3" fill="#0F172A"/>
      <line x1="57" y1="44" x2="63" y2="44" stroke="#0F172A" stroke-width="2.5"/>
      <path d="M26 108c4-21 17-31 34-31s30 10 34 31" fill="#0F172A" opacity="0.88"/>
    `),
  },
  {
    id: 'avatar-emerald-spark',
    label: 'Campus Lead',
    src: makeSvgDataUri(`
      <defs><linearGradient id="g4" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#059669"/><stop offset="100%" stop-color="#10B981"/></linearGradient></defs>
      <rect width="120" height="120" rx="28" fill="url(#g4)"/>
      <circle cx="60" cy="46" r="20" fill="#ECFDF5"/>
      <circle cx="53" cy="45" r="2.8" fill="#064E3B"/>
      <circle cx="67" cy="45" r="2.8" fill="#064E3B"/>
      <path d="M52 54c4 4 12 4 16 0" stroke="#064E3B" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M26 108c4-21 17-31 34-31s30 10 34 31" fill="#064E3B" opacity="0.88"/>
    `),
  },
  {
    id: 'avatar-indigo-bot',
    label: 'Robo Fixer',
    src: makeSvgDataUri(`
      <defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4F46E5"/><stop offset="100%" stop-color="#8B5CF6"/></linearGradient></defs>
      <rect width="120" height="120" rx="28" fill="url(#g5)"/>
      <line x1="60" y1="18" x2="60" y2="30" stroke="#E0E7FF" stroke-width="4" stroke-linecap="round"/>
      <circle cx="60" cy="16" r="5" fill="#FDE047"/>
      <rect x="34" y="30" width="52" height="40" rx="14" fill="#EEF2FF"/>
      <circle cx="48" cy="49" r="5" fill="#4F46E5"/>
      <circle cx="72" cy="49" r="5" fill="#4F46E5"/>
      <rect x="48" y="59" width="24" height="4" rx="2" fill="#4F46E5"/>
      <path d="M30 108c4-19 15-28 30-28s26 9 30 28" fill="#312E81"/>
    `),
  },
  {
    id: 'avatar-slate-pro',
    label: 'Minimal Pro',
    src: makeSvgDataUri(`
      <defs><linearGradient id="g6" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1E293B"/><stop offset="100%" stop-color="#475569"/></linearGradient></defs>
      <rect width="120" height="120" rx="28" fill="url(#g6)"/>
      <circle cx="60" cy="45" r="20" fill="#E2E8F0"/>
      <path d="M24 108c5-22 18-32 36-32s31 10 36 32" fill="#94A3B8"/>
      <circle cx="88" cy="88" r="14" fill="#E11D48"/>
      <path d="M83 88l3.5 3.5 7-7" stroke="#FFF" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    `),
  },
];
