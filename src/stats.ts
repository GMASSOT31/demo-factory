// Mesure anonyme de la présentation commerciale : chaque événement est compté une fois par visite.
// Rien n'identifie le visiteur. Les appareils marqués « internes » (page de suivi ouverte) et les tests automatiques ne sont pas comptés.
const sent = 'funnel-stats-envoyes'
export const interne = () => { try { return !!localStorage.getItem('funnel-interne') || navigator.webdriver } catch { return true } }
export function track(e: string) {
  try {
    if (interne()) return
    const done: string[] = JSON.parse(sessionStorage.getItem(sent) || '[]')
    if (done.includes(e)) return
    sessionStorage.setItem(sent, JSON.stringify([...done, e]))
    fetch('/api/e', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ e }), keepalive: true }).catch(() => {})
  } catch { /* la mesure ne doit jamais gêner la visite */ }
}
