// Lecture des compteurs agrégés (totaux et par jour).
export async function onRequestGet({ env }) {
  const out = { totaux: {}, jours: {} }
  if (env.STATS) {
    let cursor
    do {
      const page = await env.STATS.list({ cursor })
      for (const { name } of page.keys) {
        const v = JSON.parse((await env.STATS.get(name)) || 'null'); if (!v) continue
        const [kind, a, b] = name.split(':')
        if (kind === 't') out.totaux[a] = v
        else if (kind === 'j') (out.jours[a] ??= {})[b] = v.n
      }
      cursor = page.list_complete ? undefined : page.cursor
    } while (cursor)
  }
  return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
}
