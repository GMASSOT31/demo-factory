// Ākāzha : carte client (publique), espace patron (#/admin, gaby / gaby), page de présentation (#/demo).
import { ArrowRight, ChefHat, RotateCcw, Smartphone } from 'lucide-react'
import { AuthGate, resetDemo, useRoute } from './kit'
import Client from './pages/Client'
import Admin from './pages/Admin'
import Funnel from './pages/Funnel'
import Suivi from './pages/Suivi'
import { Logo } from './pages/brand'

export default function App() {
  const { page, param } = useRoute('')
  if (page.startsWith('admin')) return <AuthGate icon={ChefHat} points={['Une rupture ? Un geste, et le plat disparaît de la carte', 'Les prix se changent en touchant le prix', 'Les commandes des tables arrivent ici']}><Admin page={page} /></AuthGate>
  if (page === 'decouvrir') return <Funnel step={param} />
  if (page === 'suivi') return <Suivi />
  if (page === 'demo') return <Intro />
  return <Client />
}

function Intro() {
  const steps = ['Côté client : ouvrez une rubrique, touchez + sur deux ou trois choses, puis « Commander ».', 'Côté patron, onglet Service : votre commande est là. Faites-la avancer.', 'Onglet Carte : coupez le Mojito, changez un prix, puis retournez voir la carte client.', 'Onglet Réglages : forcez l’happy hour et regardez les prix changer côté client.']
  return (
    <div className="night min-h-full px-5 py-10">
      <div className="mx-auto max-w-[520px]">
        <Logo size={56} />
        <p className="mt-6 text-[11px] font-semibold tracking-[0.24em] text-muted uppercase">Maquette pour Ākāzha</p>
        <h1 className="mt-2 font-display text-[38px] leading-[1.06] font-medium">Votre carte, <em className="text-accent">en mieux.</em></h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">Votre vraie carte, vos vrais prix, dans une version pensée pour le téléphone : le client se laisse guider et commande depuis sa table, vous modifiez tout en un geste.</p>
        <div className="mt-8 space-y-3">
          <a href="#/" className="flex items-center gap-4 rounded-[22px] bg-accent p-5 text-accent-ink transition active:scale-[0.98]">
            <Smartphone size={26} /><span className="flex-1"><span className="block font-display text-xl font-medium">Tester comme un client</span><span className="block text-sm opacity-70">Ce que voit la table qui flashe le QR code</span></span><ArrowRight size={20} />
          </a>
          <a href="#/admin" className="flex items-center gap-4 rounded-[22px] border border-line bg-surface p-5 transition active:scale-[0.98]">
            <ChefHat size={26} className="text-accent" /><span className="flex-1"><span className="block font-display text-xl font-medium">Tester comme le patron</span><span className="block text-sm text-muted">Identifiant <b className="text-ink">gaby</b> · mot de passe <b className="text-ink">gaby</b></span></span><ArrowRight size={20} className="text-accent" />
          </a>
        </div>
        <h2 className="mt-10 text-[11px] font-semibold tracking-[0.24em] text-muted uppercase">À essayer, dans l’ordre</h2>
        <ol className="mt-3 space-y-3">
          {steps.map((s, i) => <li key={i} className="flex gap-3 text-[15px] leading-snug"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-xs font-semibold text-accent">{i + 1}</span><span className="pt-0.5">{s}</span></li>)}
        </ol>
        <p className="mt-8 rounded-2xl border border-line p-4 text-[13px] leading-relaxed text-muted">Dans cette maquette, tout est enregistré dans votre téléphone : les deux côtés se parlent sur le même appareil. En service réel, la commande d’une table arrive sur l’écran du bar.</p>
        <button onClick={resetDemo} className="mt-5 flex items-center gap-2 text-[13px] text-muted"><RotateCcw size={14} /> Remettre la maquette à zéro</button>
      </div>
    </div>
  )
}
