// Suivi de la présentation commerciale (#/suivi) : compteurs agrégés, sans donnée personnelle.
import { useEffect, useState } from 'react'

type V = { n: number; premier?: string; dernier?: string }
type Data = { totaux: Record<string, V>; jours: Record<string, Record<string, number>> }
const LABELS: [string, string][] = [
  ['visite', 'Ouvertures de la présentation'], ['etape-2', 'Écran 2 · avant / après'], ['essai-carte', 'A essayé la carte client'], ['etape-3', 'Écran 3 · démonstration patron'], ['demo-patron', 'A manipulé la démonstration patron'],
  ['etape-4', 'Écran 4 · engagements'], ['etape-5', 'Écran 5 · commande à table'], ['demo-commande', 'A activé la commande à table'], ['commande-simulee', 'A envoyé une commande simulée'],
  ['etape-6', 'Écran 6 · simulateur'], ['simulateur', 'A modifié le simulateur'], ['etape-7', 'Écran 7 · offres'], ['offre-autonomie', 'A choisi Autonomie'], ['offre-serenite', 'A choisi Sérénité'],
  ['etape-8', 'Écran 8 · garantie'], ['etape-9', 'Écran 9 · conversion'], ['devis', 'A touché « Recevoir ma proposition »'], ['echange', 'A touché « Échanger avec Gabriel »'], ['appel', 'A touché le numéro de téléphone'],
]
const quand = (s?: string) => (s ? new Date(s).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')

export default function Suivi() {
  const [d, setD] = useState<Data | null>(null)
  const [err, setErr] = useState('')
  const load = () => fetch('/api/stats').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() }).then((x) => { setD(x); setErr('') }).catch(() => setErr('Les statistiques ne sont pas joignables pour le moment.'))
  useEffect(() => { try { localStorage.setItem('funnel-interne', '1') } catch { /* rien */ } load(); const t = setInterval(load, 30000); return () => clearInterval(t) }, [])
  const jours = d ? Object.keys(d.jours).sort().reverse() : []
  return (
    <div className="funnel min-h-full px-5 py-8">
      <div className="mx-auto max-w-[680px]">
        <p className="text-[12.5px] font-bold tracking-[0.22em] text-gold uppercase">Suivi interne</p>
        <h1 className="mt-2 font-display text-[36px] leading-[1.06] font-semibold">Consultations de la présentation</h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-muted">Chaque ligne est comptée une fois par visite. Aucune donnée personnelle n’est enregistrée. Cet appareil n’est plus compté depuis l’ouverture de cette page.</p>
        {err && <p className="mt-5 rounded-[16px] border border-line bg-surface p-4 text-[16px]">{err}</p>}
        {d && (
          <>
            <table className="mt-6 w-full text-left text-[15.5px]">
              <thead><tr className="border-b border-line text-[12.5px] tracking-[0.12em] text-muted uppercase"><th className="py-2 font-bold">Événement</th><th className="py-2 text-right font-bold">Nombre</th><th className="py-2 pl-3 text-right font-bold">Dernière fois</th></tr></thead>
              <tbody>
                {LABELS.map(([k, label]) => { const v = d.totaux[k]; return (
                  <tr key={k} data-stat={k} className={v ? 'border-b border-line/70' : 'border-b border-line/70 text-faint'}>
                    <td className="py-2.5 pr-2 leading-snug">{label}</td><td className="tnum py-2.5 text-right text-[17px] font-bold">{v?.n ?? 0}</td><td className="tnum py-2.5 pl-3 text-right whitespace-nowrap">{quand(v?.dernier)}</td>
                  </tr>
                ) })}
              </tbody>
            </table>
            <p className="mt-3 text-[14px] text-muted">Première ouverture : {quand(d.totaux.visite?.premier)}.</p>
            {jours.length > 0 && <h2 className="mt-8 font-display text-[26px] font-semibold">Ouvertures par jour</h2>}
            <ul className="mt-2 text-[16px]">{jours.map((j) => <li key={j} className="flex justify-between border-b border-line/70 py-2.5"><span>{new Date(j).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span><b className="tnum">{d.jours[j].visite ?? 0}</b></li>)}</ul>
          </>
        )}
        <button onClick={load} className="mt-6 min-h-[52px] rounded-full bg-accent px-6 text-[16px] font-bold text-accent-ink">Actualiser</button>
      </div>
    </div>
  )
}
