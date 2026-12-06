// Compteurs anonymes de la présentation commerciale : un nom d'événement, rien d'autre.
// Aucune adresse IP, aucun identifiant de visiteur, aucun cookie.
const OK = /^(visite|etape-[1-9]|essai-carte|demo-patron|demo-commande|commande-simulee|simulateur|offres|offre-autonomie|offre-serenite|devis|echange|appel)$/
export async function onRequestPost({ request, env }) {
  let e = ''
  try { e = String((await request.json()).e || '') } catch {}
  if (!OK.test(e) || !env.STATS) return new Response(null, { status: 204 })
  const now = new Date().toISOString()
  for (const key of [`t:${e}`, `j:${now.slice(0, 10)}:${e}`]) {
    const cur = JSON.parse((await env.STATS.get(key)) || '{"n":0}')
    await env.STATS.put(key, JSON.stringify({ n: cur.n + 1, premier: cur.premier || now, dernier: now }))
  }
  return new Response(null, { status: 204 })
}
