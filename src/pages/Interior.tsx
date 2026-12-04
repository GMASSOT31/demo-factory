// Illustrations d'intérieurs dessinées en SVG (aucune image externe) : une scène + une ambiance de couleurs.
import type { ReactNode } from 'react'
import type { Ambiance, Scene } from '../data'

type P = { wall: string; floor: string; accent: string; dark: string; light: string; niche: string }
const PALETTES: Record<Ambiance, P> = {
  'Pierre et chêne': { wall: '#e9e0d3', floor: '#c7a57d', accent: '#8a6a4b', dark: '#3d2f24', light: '#f8f3ea', niche: '#d6c9b6' },
  'Vert sauge': { wall: '#e1e5d8', floor: '#bba486', accent: '#6f7f63', dark: '#2f382c', light: '#f6f5ec', niche: '#cbd2bf' },
  'Terracotta': { wall: '#f1dfcf', floor: '#b88a69', accent: '#b5603c', dark: '#4a2a1c', light: '#fcf5ec', niche: '#e3c7b0' },
  'Bleu nuit': { wall: '#dcdfe3', floor: '#a08d7a', accent: '#2f4257', dark: '#1c2733', light: '#f4f3ef', niche: '#c5cbd3' },
  'Noir et laiton': { wall: '#2b2724', floor: '#5c4b3c', accent: '#b08d57', dark: '#100e0d', light: '#eadfc8', niche: '#3a3531' },
  'Lin et ocre': { wall: '#f0e7d6', floor: '#d0b48b', accent: '#c2923a', dark: '#4c3a22', light: '#fcf8ee', niche: '#e0d3ba' },
}

const books = (x: number, base: number, w: number, a: string, b: string, seed = 0) =>
  Array.from({ length: Math.floor(w / 7) }, (_, i) => {
    const h = 14 + ((i * 7 + seed * 5) % 11)
    return <rect key={`${x}-${base}-${i}`} x={x + i * 7} y={base - h} width="5" height={h} fill={(i + seed) % 3 ? a : b} opacity={0.85} />
  })
const plant = (x: number, p: P) => (
  <g>
    <path d={`M${x + 8} 176 C${x + 6} 150 ${x - 4} 138 ${x - 10} 122 M${x + 8} 176 C${x + 12} 152 ${x + 22} 142 ${x + 26} 126 M${x + 8} 176 C${x + 8} 156 ${x + 8} 140 ${x + 10} 112`} fill="none" stroke={p.dark} strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
    <path d={`M${x} 212 c-10 -14 -8 -30 0 -36 h16 c8 6 10 22 0 36 Z`} fill={p.accent} />
  </g>
)

const scenes: Record<Scene, (p: P) => ReactNode> = {
  Salon: (p) => (
    <>
      <path d="M40 212 V112 a42 42 0 0 1 84 0 V212 Z" fill={p.niche} />
      {plant(74, p)}
      <rect x="176" y="50" width="76" height="98" fill={p.light} />
      <circle cx="214" cy="90" r="20" fill={p.accent} opacity=".9" />
      <rect x="190" y="112" width="48" height="22" fill={p.dark} opacity=".75" />
      <ellipse cx="250" cy="262" rx="150" ry="16" fill={p.light} opacity=".45" />
      <rect x="160" y="156" width="190" height="56" rx="18" fill={p.accent} />
      <rect x="160" y="156" width="190" height="56" rx="18" fill="#000" opacity=".14" />
      <rect x="150" y="186" width="210" height="40" rx="12" fill={p.accent} />
      <rect x="178" y="166" width="46" height="30" rx="9" fill={p.light} />
      <rect x="296" y="168" width="38" height="28" rx="9" fill={p.dark} opacity=".55" />
      <rect x="164" y="226" width="5" height="10" fill={p.dark} /><rect x="341" y="226" width="5" height="10" fill={p.dark} />
      <ellipse cx="250" cy="250" rx="46" ry="7" fill={p.dark} /><rect x="247" y="250" width="6" height="16" fill={p.dark} /><ellipse cx="250" cy="267" rx="18" ry="3" fill={p.dark} />
      <line x1="376" y1="240" x2="376" y2="98" stroke={p.dark} strokeWidth="2.5" /><path d="M356 98 a20 20 0 0 1 40 0 Z" fill={p.light} /><ellipse cx="376" cy="241" rx="14" ry="3" fill={p.dark} />
    </>
  ),
  Cuisine: (p) => (
    <>
      <rect x="28" y="38" width="112" height="174" fill={p.accent} />
      <line x1="84" y1="38" x2="84" y2="212" stroke={p.dark} strokeOpacity=".3" /><line x1="28" y1="120" x2="140" y2="120" stroke={p.dark} strokeOpacity=".3" />
      <rect x="76" y="70" width="3" height="22" fill={p.light} /><rect x="89" y="70" width="3" height="22" fill={p.light} /><rect x="76" y="150" width="3" height="22" fill={p.light} /><rect x="89" y="150" width="3" height="22" fill={p.light} />
      <rect x="160" y="140" width="240" height="72" fill={p.light} opacity=".55" />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={160 + i * 24} y1="140" x2={160 + i * 24} y2="212" stroke={p.dark} strokeOpacity=".07" />)}
      <rect x="170" y="100" width="210" height="5" fill={p.dark} opacity=".7" />
      <rect x="184" y="78" width="14" height="22" rx="3" fill={p.accent} /><rect x="204" y="84" width="20" height="16" rx="2" fill={p.light} /><circle cx="330" cy="90" r="10" fill={p.niche} /><rect x="346" y="72" width="10" height="28" rx="4" fill={p.dark} opacity=".6" />
      {[222, 268, 314].map((x) => <g key={x}><line x1={x} y1="0" x2={x} y2="118" stroke={p.dark} strokeWidth="1.2" /><path d={`M${x - 13} 132 a13 14 0 0 1 26 0 Z`} fill={p.light} stroke={p.dark} strokeOpacity=".15" /></g>)}
      <rect x="150" y="196" width="230" height="66" fill={p.dark} /><line x1="226" y1="204" x2="226" y2="262" stroke={p.light} strokeOpacity=".18" /><line x1="304" y1="204" x2="304" y2="262" stroke={p.light} strokeOpacity=".18" />
      <rect x="142" y="188" width="246" height="10" fill={p.light} />
      <path d="M246 175 H282 Q280 188 264 188 Q248 188 246 175 Z" fill={p.accent} />
    </>
  ),
  Chambre: (p) => (
    <>
      <rect x="44" y="40" width="86" height="132" fill={p.light} /><line x1="87" y1="40" x2="87" y2="172" stroke={p.dark} strokeOpacity=".25" /><line x1="44" y1="100" x2="130" y2="100" stroke={p.dark} strokeOpacity=".25" />
      <rect x="26" y="30" width="26" height="182" fill={p.accent} opacity=".85" /><rect x="122" y="30" width="26" height="182" fill={p.accent} opacity=".85" /><rect x="20" y="28" width="134" height="4" fill={p.dark} />
      <ellipse cx="270" cy="266" rx="150" ry="16" fill={p.light} opacity=".45" />
      <path d="M176 212 V146 a34 34 0 0 1 34 -34 H330 a34 34 0 0 1 34 34 V212 Z" fill={p.accent} />
      <rect x="166" y="186" width="208" height="56" rx="8" fill={p.light} />
      <rect x="190" y="170" width="70" height="26" rx="10" fill="#fff" /><rect x="280" y="170" width="70" height="26" rx="10" fill="#fff" />
      <rect x="166" y="206" width="208" height="36" rx="6" fill={p.dark} opacity=".8" /><rect x="166" y="206" width="208" height="8" fill={p.light} opacity=".5" />
      <line x1="160" y1="0" x2="160" y2="96" stroke={p.dark} strokeWidth="1.2" /><circle cx="160" cy="108" r="12" fill={p.light} stroke={p.dark} strokeOpacity=".15" />
      <rect x="384" y="196" width="16" height="44" fill={p.dark} opacity=".5" />
    </>
  ),
  Bureau: (p) => (
    <>
      <rect x="28" y="28" width="184" height="184" fill={p.accent} />
      {[74, 120, 166].map((y) => <line key={y} x1="28" y1={y} x2="212" y2={y} stroke={p.light} strokeOpacity=".55" strokeWidth="2" />)}
      {[90, 152].map((x) => <line key={x} x1={x} y1="28" x2={x} y2="212" stroke={p.light} strokeOpacity=".55" strokeWidth="2" />)}
      {[73, 119, 165, 211].flatMap((y, r) => [36, 98, 160].map((x, c) => (r + c) % 4 === 3 ? <circle key={`${x}${y}`} cx={x + 22} cy={y - 12} r="10" fill={p.light} opacity=".8" /> : <g key={`${x}${y}`}>{books(x, y, 44, p.light, p.dark, r + c)}</g>))}
      <rect x="250" y="48" width="104" height="66" fill={p.light} /><path d="M262 100 L290 70 L310 88 L326 74 L342 100 Z" fill={p.accent} opacity=".8" />
      <rect x="284" y="138" width="44" height="46" rx="12" fill={p.accent} /><rect x="284" y="138" width="44" height="46" rx="12" fill="#000" opacity=".15" />
      <rect x="228" y="178" width="160" height="8" fill={p.dark} /><rect x="236" y="186" width="5" height="60" fill={p.dark} /><rect x="375" y="186" width="5" height="60" fill={p.dark} />
      <line x1="362" y1="178" x2="362" y2="146" stroke={p.dark} strokeWidth="2" /><path d="M348 148 a14 14 0 0 1 28 0 Z" fill={p.light} stroke={p.dark} strokeOpacity=".2" />
      <rect x="246" y="170" width="30" height="8" fill={p.light} />
      <ellipse cx="306" cy="262" rx="110" ry="13" fill={p.light} opacity=".4" />
    </>
  ),
  'Salle de bain': (p) => (
    <>
      <rect x="0" y="128" width="400" height="84" fill={p.light} opacity=".5" />
      {Array.from({ length: 10 }, (_, i) => <line key={i} x1={20 + i * 40} y1="128" x2={20 + i * 40} y2="212" stroke={p.dark} strokeOpacity=".08" />)}
      <line x1="0" y1="170" x2="400" y2="170" stroke={p.dark} strokeOpacity=".08" />
      {plant(44, p)}
      <path d="M160 152 V82 a40 40 0 0 1 80 0 V152 Z" fill={p.light} stroke={p.accent} strokeWidth="3" />
      <path d="M176 140 L214 62 L226 66 L190 146 Z" fill="#fff" opacity=".55" />
      <rect x="126" y="92" width="6" height="26" rx="3" fill={p.accent} /><circle cx="129" cy="88" r="9" fill="#fff" />
      <rect x="268" y="92" width="6" height="26" rx="3" fill={p.accent} /><circle cx="271" cy="88" r="9" fill="#fff" />
      <rect x="120" y="190" width="160" height="52" fill={p.accent} /><line x1="200" y1="196" x2="200" y2="242" stroke={p.dark} strokeOpacity=".3" />
      <rect x="112" y="182" width="176" height="9" fill={p.light} />
      <rect x="176" y="167" width="48" height="15" rx="7" fill="#fff" /><path d="M200 167 V156 h9" fill="none" stroke={p.dark} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M306 204 h88 v16 a24 24 0 0 1 -24 24 h-40 a24 24 0 0 1 -24 -24 Z" fill="#fff" /><rect x="300" y="200" width="100" height="6" rx="3" fill={p.light} />
    </>
  ),
  Boutique: (p) => (
    <>
      {[26, 150, 274].map((x, k) => (
        <g key={x}>
          <path d={`M${x} 212 V108 a50 50 0 0 1 100 0 V212 Z`} fill={p.niche} />
          {k !== 1 && [130, 160, 190].map((y, r) => <g key={y}><line x1={x + 6} y1={y} x2={x + 94} y2={y} stroke={p.accent} strokeWidth="2" />{books(x + 12, y - 1, 76, p.light, p.accent, r + k)}</g>)}
          {k !== 1 && books(x + 12, 211, 76, p.accent, p.light, k + 4)}
          <line x1={x + 50} y1="0" x2={x + 50} y2="72" stroke={p.accent} strokeWidth="1.2" /><circle cx={x + 50} cy="80" r="9" fill={p.light} />
        </g>
      ))}
      <ellipse cx="200" cy="262" rx="130" ry="14" fill={p.light} opacity=".18" />
      <rect x="150" y="186" width="100" height="56" fill={p.accent} /><rect x="144" y="179" width="112" height="8" fill={p.light} />
      {books(170, 179, 36, p.light, p.dark, 2)}
      <path d="M222 179 a10 10 0 0 1 20 0 Z" fill={p.dark} />
    </>
  ),
}

export function Interior({ scene, ambiance, className }: { scene: Scene; ambiance: Ambiance; className?: string }) {
  const p = PALETTES[ambiance] ?? PALETTES['Pierre et chêne']
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Illustration : ${scene.toLowerCase()}, ambiance ${ambiance.toLowerCase()}`} className={className} style={{ display: 'block', width: '100%', height: '100%' }}>
      <rect width="400" height="300" fill={p.wall} />
      <polygon points="262,0 352,0 278,212 188,212" fill="#fff" opacity=".1" />
      <rect y="212" width="400" height="88" fill={p.floor} />
      <rect y="208" width="400" height="4" fill={p.dark} opacity=".12" />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={200 + (i - 3) * 62} y1="212" x2={200 + (i - 3) * 150} y2="300" stroke={p.dark} strokeOpacity=".07" />)}
      {(scenes[scene] ?? scenes.Salon)(p)}
    </svg>
  )
}
