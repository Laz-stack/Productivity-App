import type { CompanionId, Rarity } from '../game/types';

/*
 * Subjects are drawn in greyscale on white. The dot renderer reads darkness as
 * dot size, so these never ship as pictures, only as dot-matrix figures.
 */
const svg = (vb: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><rect width="100%" height="100%" fill="#fff"/>${body}</svg>`;

export const COMPANION_ART: Record<CompanionId, string> = {
  rin: svg('0 0 100 100', `
    <path d="M14 100 Q10 34 50 24 Q90 34 86 100Z" fill="#3a3a3a"/>
    <path d="M26 100 Q30 86 50 86 Q70 86 74 100Z" fill="#111"/>
    <ellipse cx="50" cy="56" rx="24" ry="27" fill="#e9e9e9"/>
    <ellipse cx="40" cy="58" rx="6" ry="8" fill="#000"/><ellipse cx="60" cy="58" rx="6" ry="8" fill="#000"/>
    <circle cx="42" cy="55" r="2.4" fill="#fff"/><circle cx="62" cy="55" r="2.4" fill="#fff"/>
    <path d="M44 71 Q50 77 56 71" stroke="#000" stroke-width="2.5" fill="none"/>
    <ellipse cx="33" cy="68" rx="5" ry="2.6" fill="#bbb"/><ellipse cx="67" cy="68" rx="5" ry="2.6" fill="#bbb"/>
    <path d="M24 54 Q24 26 50 24 Q76 26 76 54 Q70 40 61 42 Q56 32 50 41 Q43 32 38 42 Q30 40 24 54Z" fill="#2a2a2a"/>
    <path d="M70 24 l12 -8 l-2 14z M70 24 l14 4 l-12 8z" fill="#222"/>`),
  kael: svg('0 0 100 100', `
    <path d="M10 100 Q8 26 50 14 Q92 26 90 100Z" fill="#1c1c1c"/>
    <path d="M28 100 Q30 84 50 84 Q70 84 72 100Z" fill="#555"/>
    <ellipse cx="50" cy="54" rx="22" ry="26" fill="#e4e4e4"/>
    <path d="M34 50 l12 3 M66 50 l-12 3" stroke="#000" stroke-width="3"/>
    <ellipse cx="41" cy="57" rx="4" ry="3" fill="#000"/><ellipse cx="59" cy="57" rx="4" ry="3" fill="#000"/>
    <path d="M30 64 Q50 104 70 64 Q62 74 50 74 Q38 74 30 64Z" fill="#8a8a8a"/>
    <path d="M63 42 l4 22" stroke="#666" stroke-width="2.5"/>`),
  mochi: svg('0 0 100 100', `
    <path d="M20 46 L26 10 L44 36Z M80 46 L74 10 L56 36Z" fill="#2a2a2a"/>
    <ellipse cx="50" cy="60" rx="36" ry="30" fill="#cfcfcf"/><ellipse cx="50" cy="64" rx="26" ry="20" fill="#eee"/>
    <ellipse cx="37" cy="56" rx="6" ry="7" fill="#000"/><ellipse cx="63" cy="56" rx="6" ry="7" fill="#000"/>
    <circle cx="39" cy="53" r="2.2" fill="#fff"/><circle cx="65" cy="53" r="2.2" fill="#fff"/>
    <path d="M46 68 Q50 72 54 68" stroke="#000" stroke-width="2.5" fill="none"/>
    <ellipse cx="25" cy="66" rx="6" ry="3.5" fill="#bbb"/><ellipse cx="75" cy="66" rx="6" ry="3.5" fill="#bbb"/>`),
};

export const BOSS_ART = svg('0 0 160 100', `
  <path d="M6 44 Q40 -4 66 34 Q46 26 6 44Z M154 44 Q120 -4 94 34 Q114 26 154 44Z" fill="#3a3a3a"/>
  <ellipse cx="80" cy="74" rx="32" ry="26" fill="#1c1c1c"/><ellipse cx="80" cy="80" rx="18" ry="16" fill="#9a9a9a"/>
  <path d="M60 34 Q80 6 100 34 Q102 56 80 60 Q58 56 60 34Z" fill="#2a2a2a"/>
  <path d="M66 24 L56 0 L74 18Z M94 24 L104 0 L86 18Z" fill="#666"/>
  <path d="M66 36 L76 40 L66 44Z M94 36 L84 40 L94 44Z" fill="#fff"/>
  <path d="M70 50 l4 4 l4 -4 l4 4 l4 -4 l4 4" stroke="#fff" stroke-width="2" fill="none"/>`);

const GEM_TONE: Record<Rarity, string> = { R: '#b0b0b0', SR: '#555', SSR: '#111' };

export const gemArt = (r: Rarity) => svg('0 0 100 100', `
  <path d="M50 8 L84 38 L50 94 L16 38Z" fill="${GEM_TONE[r]}"/>
  <path d="M50 8 L64 38 L50 94 L36 38Z" fill="#fff" opacity=".45"/>
  <path d="M16 38 H84" stroke="#fff" stroke-width="3"/>`);
