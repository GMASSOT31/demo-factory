import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'

const cfg = JSON.parse(readFileSync('./demo.config.json', 'utf8'))
const factory = JSON.parse(readFileSync('./factory.json', 'utf8'))

// Adresse publique : calculée à partir de la branche pendant la construction Cloudflare Pages.
function siteUrl(): string {
  const branch = process.env.CF_PAGES_BRANCH
  if (!branch) return process.env.SITE_URL || ''
  if (branch === 'main') return `https://${factory.host}`
  const alias = branch.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28).replace(/-+$/, '')
  return `https://${alias}.${factory.host}`
}

const esc = (s: string) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Métadonnées de partage écrites dans le HTML initial (aperçu WhatsApp sans JavaScript).
function meta(): Plugin {
  return {
    name: 'demo-meta',
    transformIndexHtml(html) {
      const url = siteUrl()
      const initial = esc(cfg.name.trim()[0].toUpperCase())
      const icon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="${cfg.color}"/><text x="32" y="44" font-family="system-ui,sans-serif" font-size="36" font-weight="700" text-anchor="middle" fill="#fff">${initial}</text></svg>`)}`
      const map: Record<string, string> = {
        NAME: esc(cfg.name), TAGLINE: esc(cfg.tagline), DESCRIPTION: esc(cfg.description),
        COLOR: esc(cfg.color), URL: url, ICON: icon,
      }
      return html.replace(/%([A-Z]+)%/g, (m, k) => (k in map ? map[k] : m))
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwind(), meta()],
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
})
