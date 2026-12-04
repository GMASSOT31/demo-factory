// Gestion des démonstrations publiées.
//   npm run demos                 liste (branche, adresse, date)
//   npm run demos -- delete <branche>   supprime les déploiements Cloudflare et la branche GitHub
//   npm run demos -- logs <id>    journal de construction d'un déploiement
import { cf, factory, sh } from './lib.mjs'

const [cmd, arg] = process.argv.slice(2)
const all = () => { const out = []; for (let p = 1; p < 20; p++) { const r = cf(`/deployments?env=preview&per_page=25&page=${p}`); out.push(...r); if (r.length < 25) break } return out }
const branchOf = (d) => d.deployment_trigger?.metadata?.branch

if (!cmd || cmd === 'list') {
  const seen = new Map()
  for (const d of all()) if (!seen.has(branchOf(d))) seen.set(branchOf(d), d)
  console.log(`Modèle : https://${factory.host}`)
  for (const [b, d] of seen) console.log(`${b.padEnd(30)} ${(d.aliases?.[0] ?? d.url).padEnd(58)} ${d.created_on.slice(0, 16).replace('T', ' ')}  ${d.latest_stage?.status}`)
  if (!seen.size) console.log('Aucune démonstration publiée.')
} else if (cmd === 'delete' && arg) {
  if (arg === 'main') { console.error('✗ main est le modèle : suppression refusée'); process.exit(1) }
  const list = all().filter((d) => branchOf(d) === arg)
  for (const d of list) cf(`/deployments/${d.id}?force=true`, 'DELETE')
  console.log(`✓ ${list.length} déploiement(s) supprimé(s) pour ${arg}`)
  try { sh('git', ['push', 'origin', '--delete', arg]); console.log('✓ Branche GitHub supprimée') }
  catch { console.log(`! Branche GitHub non supprimée depuis cette session : la supprimer sur https://github.com/${factory.repo}/branches`) }
} else if (cmd === 'logs' && arg) {
  const r = cf(`/deployments/${arg}/history/logs`)
  console.log(r.data.slice(-60).map((l) => l.line).join('\n'))
} else { console.log('Usage : npm run demos [-- delete <branche> | -- logs <id>]') }
