// Contrôle essentiel avant publication : métadonnées, connexion gaby/gaby, toutes les pages sur téléphone et ordinateur,
// aucune erreur, aucun débordement horizontal, données conservées après rechargement.
// Options : --shots (captures dans .shots/ pour relecture visuelle).
import { readFileSync, mkdirSync, existsSync } from 'node:fs'
import { cfg, playwright, serve } from './lib.mjs'

const shots = process.argv.includes('--shots')
const fails = []
const ok = (cond, label) => { console.log(`${cond ? '✓' : '✗'} ${label}`); if (!cond) fails.push(label) }

const html = readFileSync('dist/index.html', 'utf8')
for (const tag of ['og:title', 'og:description', 'og:image', 'og:url']) ok(new RegExp(`property="${tag}" content="[^"%]+"`).test(html), `métadonnée ${tag} dans le HTML initial`)
ok(existsSync('public/og.jpg'), 'image de partage public/og.jpg')

const { chromium } = playwright()
const srv = await serve()
const browser = await chromium.launch()
try {
  for (const [name, viewport, mobile] of [['téléphone', { width: 390, height: 844 }, true], ['ordinateur', { width: 1366, height: 850 }, false]]) {
    const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    const overflow = async (where) => {
      const w = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      ok(w <= 1, `${name} · ${where} : pas de débordement horizontal`)
    }
    const snap = async (id) => { if (shots) {
      if (id === 'site') { // fait défiler tout le site pour déclencher les apparitions, puis capture la page entière
        const h = await page.evaluate(() => document.documentElement.scrollHeight)
        for (let y = 0; y < h; y += 600) { await page.evaluate((v) => scrollTo(0, v), y); await page.waitForTimeout(90) }
        await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(250)
        mkdirSync('.shots', { recursive: true }); await page.screenshot({ path: `.shots/${mobile ? 'm' : 'd'}-site.png`, fullPage: true }); return
      } mkdirSync('.shots', { recursive: true }); await page.screenshot({ path: `.shots/${mobile ? 'm' : 'd'}-${id}.png`, fullPage: !mobile }) } }

    await page.goto(srv.url)
    await page.waitForTimeout(500)
    if (cfg.public) {
      await overflow('site public'); await snap('site')
      await page.goto(srv.url + '/#/admin'); await page.waitForTimeout(400)
    }
    const login = page.locator('input[name="login"]')
    ok(await login.count() === 1, `${name} · écran de connexion affiché`)
    await snap('connexion')
    await login.fill('gaby'); await page.fill('input[name="password"]', 'mauvais'); await page.keyboard.press('Enter')
    await page.waitForTimeout(250)
    ok(await login.count() === 1, `${name} · mauvais mot de passe refusé`)
    await page.fill('input[name="login"]', 'gaby'); await page.fill('input[name="password"]', 'gaby'); await page.keyboard.press('Enter')
    await page.waitForTimeout(600)
    ok(await page.locator('input[name="login"]').count() === 0, `${name} · connexion gaby/gaby`)

    const ids = [...new Set(await page.locator('[data-nav]').evaluateAll((els) => els.map((e) => e.dataset.nav)))].filter((i) => i !== '_plus')
    const more = [...ids, ...(cfg.checkPaths ?? [])] // checkPaths : sous-pages à contrôler aussi (ex. "chantiers/ch1")
    for (const id of more.length ? more : ['']) {
      if (id) { await page.evaluate((i) => { location.hash = '#/' + i }, id); await page.waitForTimeout(450) }
      const text = (await page.locator('main').first().innerText().catch(() => '')).trim()
      ok(text.length > 20, `${name} · page « ${id || 'accueil'} » affichée`)
      await overflow(`page « ${id || 'accueil'} »`)
      await snap((id || 'accueil').replace(/\//g, '-'))
    }
    await page.reload(); await page.waitForTimeout(400)
    ok(await page.locator('input[name="login"]').count() === 0, `${name} · session conservée après rechargement`)
    ok(errors.length === 0, `${name} · aucune erreur JavaScript${errors.length ? ' → ' + errors.slice(0, 3).join(' | ') : ''}`)
    await ctx.close()
  }
} finally { await browser.close(); srv.stop() }

console.log(fails.length ? `\n${fails.length} contrôle(s) en échec` : '\nTous les contrôles passent')
process.exit(fails.length ? 1 : 0)
