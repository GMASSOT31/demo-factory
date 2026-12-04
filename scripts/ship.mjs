// Publie la démonstration : commit, push de la branche, attente du déploiement Cloudflare, vérification de l'URL.
// Usage : npm run ship -- "message de commit"
import { cfg, cf, factory, sh, sleep } from './lib.mjs'

const t0 = Date.now()
const branch = sh('git', ['rev-parse', '--abbrev-ref', 'HEAD'])
if (branch === 'main' && !process.argv.includes('--main')) { console.error('✗ Sur main : créer la branche de la démonstration (git switch -c <nom>)'); process.exit(1) }

sh('git', ['add', '-A'])
if (sh('git', ['status', '--porcelain'])) sh('git', ['commit', '-q', '-m', process.argv.slice(2).filter((a) => !a.startsWith('--'))[0] ?? `Démonstration ${cfg.name}`])
const commit = sh('git', ['rev-parse', 'HEAD'])
for (let i = 0, wait = 2000; ; i++, wait *= 2) {
  try { sh('git', ['push', '-u', 'origin', branch]); break } catch (e) { if (i >= 4) throw e; await sleep(wait) }
}
console.log(`✓ Branche ${branch} poussée (${commit.slice(0, 7)})`)

const alias = branch.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 28).replace(/-+$/, '')
let url = branch === 'main' ? `https://${factory.host}` : `https://${alias}.${factory.host}`
let dep, apiOk = true
for (let i = 0; i < 90; i++) {
  try {
    dep = cf(`/deployments?per_page=15${branch === 'main' ? '' : '&env=preview'}`).find((d) => d.deployment_trigger?.metadata?.commit_hash === commit)
  } catch (e) { apiOk = false; console.log('… API Cloudflare indisponible (' + e.message.slice(0, 80) + ')'); break }
  const st = dep?.latest_stage
  if (st?.name === 'deploy' && st.status === 'success') break
  if (st?.status === 'failure') { console.error(`✗ Construction Cloudflare en échec (étape ${st.name}). Journal : npm run demos -- logs ${dep.id}`); process.exit(1) }
  if (i % 5 === 0) console.log(`… déploiement ${st ? `${st.name} (${st.status})` : 'en attente'}`)
  await sleep(4000)
}
if (dep) {
  const a = dep.aliases?.find((x) => x.includes(factory.host)) ?? null
  if (a) url = a
  console.log(`✓ Déployé par Cloudflare en ${Math.round((Date.now() - t0) / 1000)} s`)
}

// Vérification en ligne (HTML initial + image de partage).
let verified = false
for (let i = 0; i < 12 && !verified; i++) {
  try {
    const html = sh('curl', ['-sS', '-L', '--max-time', '20', url + '/'])
    const img = html.match(/property="og:image" content="([^"]+)"/)?.[1]
    if (html.includes(`<title>${cfg.name.replace(/&/g, '&amp;')}`) && img) {
      const code = sh('curl', ['-sS', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '20', img])
      if (code === '200' && img.startsWith(url)) { verified = true; console.log(`✓ En ligne : titre, métadonnées et image de partage vérifiés`) }
      else console.log(`… image de partage ${img} → ${code}`)
    }
  } catch (e) {
    const msg = String(e.stderr || e.message).trim().split('\n').pop().slice(0, 140)
    if (i === 0) console.log('… ' + msg)
    if (/tunnel failed|403/.test(msg)) break // adresse non autorisée par le réseau de la session : inutile d'insister
  }
  if (!verified) await sleep(5000)
}
if (!verified) console.log(apiOk && dep ? '! Déploiement réussi côté Cloudflare, mais l’adresse n’a pas pu être ouverte depuis cette session (réseau).' : '! Vérification en ligne impossible depuis cette session.')

console.log(`\n${cfg.name}\n${url}\n${cfg.public ? 'Site public · administration : ' + url + '/#/admin · ' : ''}identifiant gaby · mot de passe gaby\nDurée de publication : ${Math.round((Date.now() - t0) / 1000)} s`)
