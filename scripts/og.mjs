// Génère public/og.jpg (aperçu WhatsApp 1200×630) et public/icon.png à partir de l'application construite.
import { mkdirSync } from 'node:fs'
import { cfg, playwright, serve } from './lib.mjs'

const { chromium } = playwright()
const srv = await serve()
const browser = await chromium.launch()
try {
  // 1. Capture de l'application sur téléphone, déjà connectée.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await ctx.addInitScript((slug) => { try { localStorage.setItem(`df:${slug}:auth`, 'true') } catch {} }, cfg.slug)
  const page = await ctx.newPage()
  await page.goto(`${srv.url}/${cfg.ogPath ?? '#/'}`)
  await page.waitForTimeout(1400)
  const shot = (await page.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')
  await ctx.close()

  // 2. Carte de partage.
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const card = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await card.setContent(`<!doctype html><meta charset="utf-8"><style>
    *{box-sizing:border-box;margin:0}
    body{width:1200px;height:630px;overflow:hidden;font-family:"Inter Variable",Inter,"Helvetica Neue",Arial,sans-serif;color:#fff;
      background:radial-gradient(900px 600px at 0% 0%,color-mix(in oklch,${cfg.color} 78%,#fff),transparent 60%),radial-gradient(900px 700px at 100% 100%,color-mix(in oklch,${cfg.color} 55%,#000),transparent 65%),${cfg.color};display:flex}
    .l{flex:1;padding:72px 0 72px 80px;display:flex;flex-direction:column;justify-content:space-between}
    .mark{width:76px;height:76px;border-radius:22px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:700}
    h1{font-size:${cfg.name.length > 14 ? 76 : 96}px;line-height:1;letter-spacing:-.035em;font-weight:700}
    p{font-size:35px;line-height:1.25;margin-top:22px;color:rgba(255,255,255,.84);max-width:600px;letter-spacing:-.01em}
    small{font-size:22px;color:rgba(255,255,255,.6);letter-spacing:.02em}
    .r{width:440px;position:relative}
    .phone{position:absolute;left:30px;top:64px;width:330px;height:680px;border-radius:50px;background:#0b0b0f;padding:11px;box-shadow:0 50px 100px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.14);transform:rotate(4deg)}
    .phone img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:40px;display:block}
  </style><body>
    <div class="l"><div class="mark">${esc(cfg.name[0].toUpperCase())}</div><div><h1>${esc(cfg.name)}</h1><p>${esc(cfg.tagline)}</p></div><small>${esc(cfg.ogNote ?? 'Découvrir la démonstration →')}</small></div>
    <div class="r"><div class="phone"><img src="data:image/jpeg;base64,${shot}"></div></div>
  </body>`)
  await card.waitForTimeout(200)
  mkdirSync('public', { recursive: true })
  await card.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 })

  // 3. Icône d'écran d'accueil.
  await card.setViewportSize({ width: 180, height: 180 })
  await card.setContent(`<body style="margin:0;width:180px;height:180px;display:flex;align-items:center;justify-content:center;background:radial-gradient(140px 140px at 20% 10%,color-mix(in oklch,${cfg.color} 75%,#fff),${cfg.color});color:#fff;font:700 104px Inter,Arial,sans-serif">${esc(cfg.name[0].toUpperCase())}</body>`)
  await card.screenshot({ path: 'public/icon.png' })
  console.log('✓ public/og.jpg et public/icon.png générés')
} finally { await browser.close(); srv.stop() }
