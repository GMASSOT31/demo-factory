// Outils communs aux scripts : configuration, serveur local, navigateur, API Cloudflare.
import { execFileSync, spawn } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'

export const cfg = JSON.parse(readFileSync('demo.config.json', 'utf8'))
export const factory = JSON.parse(readFileSync('factory.json', 'utf8'))
export const sh = (cmd, args, opt = {}) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opt }).trim()

/** Playwright préinstallé dans les sessions cloud (sinon celui du projet). */
export function playwright() {
  const require = createRequire(import.meta.url)
  for (const p of ['playwright', '/opt/node-tools/node_modules/playwright']) { try { return require(p) } catch {} }
  throw new Error('Playwright introuvable')
}

/** Sert dist/ en local et renvoie { url, stop }. */
export async function serve(port = 4173 + Math.floor(Math.random() * 500)) {
  if (!existsSync('dist/index.html')) throw new Error('dist/ absent : lancer « npm run build » avant.')
  const p = spawn('node_modules/.bin/vite', ['preview', '--port', String(port), '--strictPort'], { stdio: 'ignore' })
  const url = `http://127.0.0.1:${port}`
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch(url); if (r.ok) return { url, stop: () => p.kill() } } catch {}
    await new Promise((r) => setTimeout(r, 150))
  }
  p.kill(); throw new Error('Le serveur local ne démarre pas')
}

/** Appel à l'API Cloudflare (authentification fournie par l'environnement de la session). */
export function cf(path, method = 'GET') {
  const args = ['-sS', '--max-time', '30', '-X', method, `https://api.cloudflare.com/client/v4/accounts/${factory.account}/pages/projects/${factory.project}${path}`]
  if (process.env.CLOUDFLARE_API_TOKEN) args.push('-H', `Authorization: Bearer ${process.env.CLOUDFLARE_API_TOKEN}`)
  const out = JSON.parse(sh('curl', args))
  if (!out.success) throw new Error('Cloudflare : ' + JSON.stringify(out.errors))
  return out.result
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
