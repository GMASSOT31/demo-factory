// Présentation commerciale pour Ākāzha (#/decouvrir) : neuf écrans, indépendants de la maquette métier.
// Les simulations de cette page ont leurs propres données (clés « funnel-* »), isolées de la maquette.
import { useEffect, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, Minus, Plus, RotateCcw } from 'lucide-react'
import { cx, go, usePersistent } from '../kit'
import { Logo } from './brand'

const CONTACT = { mail: 'boostymarket@gmail.com', tel: '06 46 47 88 13', telHref: '+33646478813' }
const OFFERS = {
  autonomie: { name: 'Autonomie', price: 359, later: 629, cta: 'Je souhaite recevoir les sources' },
  serenite: { name: 'Sérénité', price: 799, later: 1299, cta: 'Je souhaite une solution clé en main' },
} as const
type OfferId = keyof typeof OFFERS
const TOTAL = 9
const eur = (n: number, d = 0) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: d, maximumFractionDigits: d }).format(n)
const nb = (n: number, d = 0) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d }).format(n)
const price = (n: number) => eur(n, Number.isInteger(n) ? 0 : 2)

export default function Funnel({ step: raw }: { step?: string }) {
  const step = Math.min(TOTAL, Math.max(1, Number(raw) || 1))
  const [offer, setOffer] = usePersistent<OfferId | null>('funnel-offre', null)
  useEffect(() => { window.scrollTo(0, 0) }, [step])
  useEffect(() => { const b = document.body.style.background; document.body.style.background = step === 1 ? '#16291f' : '#f6f1e7'; return () => { document.body.style.background = b } }, [step])
  const to = (n: number) => go(`decouvrir/${n}`)
  const choose = (o: OfferId) => { setOffer(o); to(8) }

  return (
    <div className={cx('funnel min-h-full', step === 1 && 'funnel-dark')}>
      <nav aria-label="Progression" className="sticky top-0 z-30 border-b border-line/70 bg-bg/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[680px] items-center gap-2 px-3">
          {step > 1 ? <button onClick={() => to(step - 1)} aria-label="Écran précédent" className="flex h-11 w-11 items-center justify-center rounded-full text-ink"><ArrowLeft size={22} /></button> : <span className="flex h-11 w-11 items-center justify-center text-ink"><Logo size={30} /></span>}
          <span className="flex-1 text-[15px] font-medium">Ākāzha <span className="tnum ml-1 text-muted">{step} / {TOTAL}</span></span>
          {step !== 7 && <button data-offres onClick={() => to(7)} className="h-11 rounded-full px-4 text-[15px] font-medium text-ink underline decoration-gold underline-offset-4">Voir les offres</button>}
        </div>
        <div className="h-[3px] bg-line/60"><div className="h-full bg-gold transition-[width] duration-500" style={{ width: `${(step / TOTAL) * 100}%` }} /></div>
      </nav>
      <main key={step} className="mx-auto max-w-[680px] animate-fade px-5 pt-8 pb-32">
        {step === 1 && <Hero />}
        {step === 2 && <AvantApres />}
        {step === 3 && <Patron />}
        {step === 4 && <Engagements />}
        {step === 5 && <CommandeTable />}
        {step === 6 && <Simulateur />}
        {step === 7 && <Offres offer={offer} choose={choose} />}
        {step === 8 && <Garantie />}
        {step === 9 && <Conversion offer={offer} setOffer={setOffer} />}
      </main>
      {NEXT[step] && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line/70 bg-bg/95 px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))] backdrop-blur">
          <button data-next onClick={() => to(step + 1)} className="mx-auto flex min-h-[58px] w-full max-w-[640px] items-center justify-center gap-3 rounded-full bg-accent px-6 py-3 text-center text-[17px] leading-snug font-semibold text-accent-ink transition active:scale-[0.98]">
            <span>{NEXT[step]}</span><ArrowRight size={20} className="shrink-0" />
          </button>
        </div>
      )}
    </div>
  )
}

const NEXT: Record<number, string> = {
  1: 'Découvrir ma nouvelle carte',
  2: 'Et si je pouvais aussi modifier ma carte moi-même ?',
  3: 'Découvrir comment cela s’intègre à mon fonctionnement actuel',
  4: 'Et si ma carte pouvait aller encore plus loin ?',
  5: 'Calculer ce que cela pourrait représenter pour Ākāzha',
  6: 'Découvrir combien coûte cette solution',
  8: 'Continuer',
}

/* ---------- Éléments communs ---------- */
const Kicker = ({ children }: { children: ReactNode }) => <p className="text-[13px] font-semibold tracking-[0.2em] text-gold uppercase">{children}</p>
const H = ({ children }: { children: ReactNode }) => <h1 className="mt-3 font-display text-[32px] leading-[1.12] font-medium sm:text-[40px]">{children}</h1>
const Lead = ({ children }: { children: ReactNode }) => <p className="mt-4 text-[18px] leading-relaxed text-muted">{children}</p>

function Switch({ on, set, label, id }: { on: boolean; set: (v: boolean) => void; label: string; id: string }) {
  return (
    <button data-switch={id} role="switch" aria-checked={on} onClick={() => set(!on)} className="flex min-h-[56px] w-full items-center gap-4 text-left">
      <span className="flex-1 text-[17px] leading-snug font-medium">{label}</span>
      <span className={cx('relative h-8 w-14 shrink-0 rounded-full transition-colors', on ? 'bg-accent' : 'bg-line')}><span className={cx('absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow transition-transform', on && 'translate-x-6')} /></span>
    </button>
  )
}

/** Aperçu « ce que voit le client » : reprend l'ambiance de la vraie carte. */
function ClientView({ title = 'Ce que voit le client', children }: { title?: string; children: ReactNode }) {
  return (
    <div className="night overflow-hidden rounded-[22px] border border-line">
      <p className="border-b border-line px-4 py-2.5 text-[12px] font-semibold tracking-[0.18em] text-muted uppercase">{title}</p>
      <div className="px-4">{children}</div>
    </div>
  )
}
function Row({ name, desc, off, children }: { name: string; desc?: string; off?: boolean; children?: ReactNode }) {
  return (
    <div className={cx('flex min-h-[64px] items-center gap-3 border-b border-line/60 py-2.5 last:border-0', off && 'opacity-45')}>
      <div className="min-w-0 flex-1"><p className="text-[17px] leading-snug font-medium">{name}</p><p className="text-[14px] text-muted">{off ? 'Épuisé ce soir' : desc}</p></div>
      {children}
    </div>
  )
}

/* ---------- 1. Ouverture ---------- */
function Hero() {
  return (
    <div className="lg:flex lg:items-center lg:gap-10">
      <div className="lg:flex-1">
        <Kicker>Pour Ākāzha · Plaisance-du-Touch</Kicker>
        <h1 className="mt-4 font-display text-[36px] leading-[1.08] font-medium sm:text-[46px]">Votre établissement mérite une carte <em className="text-gold">à la hauteur de son ambiance.</em></h1>
        <p className="mt-5 text-[18px] leading-relaxed text-muted">Découvrez une carte plus élégante, plus simple et plus évolutive, conçue spécialement pour Ākāzha. Sans changer votre site ni vos habitudes.</p>
        <p className="mt-5 text-[15px] text-muted">Démonstration personnalisée · 3 minutes · Sans engagement</p>
      </div>
      <div className="mx-auto mt-9 w-[230px] shrink-0 lg:mt-0 lg:w-[250px]">
        <div className="overflow-hidden rounded-[34px] border-[7px] border-[#0c1711] shadow-[0_30px_60px_-20px_rgba(0,0,0,.7)]">
          <img src="./funnel/apres.jpg" alt="La nouvelle carte d’Ākāzha affichée sur un téléphone" width={390} height={800} className="block w-full" />
        </div>
      </div>
    </div>
  )
}

/* ---------- 2. Avant / après ---------- */
function AvantApres() {
  const [x, setX] = useState(50)
  return (
    <>
      <Kicker>L’expérience de vos clients</Kicker>
      <H>Vos clients viennent passer un bon moment, pas déchiffrer leur téléphone.</H>
      <Lead>À gauche, votre carte telle qu’elle s’affiche aujourd’hui sur un téléphone. À droite, la même carte, avec vos produits et vos prix. Faites glisser pour comparer.</Lead>
      <div className="relative mx-auto mt-7 w-full max-w-[300px] overflow-hidden rounded-[26px] border border-line select-none" style={{ aspectRatio: '390 / 800' }}>
        <img src="./funnel/apres.jpg" alt="Nouvelle carte proposée" className="absolute inset-0 h-full w-full" draggable={false} />
        <img src="./funnel/avant.jpg" alt="Carte actuelle, capture du 6 décembre 2026" className="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }} draggable={false} />
        <div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(0,0,0,.25)]" style={{ left: `${x}%` }}>
          <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#1f2421] shadow-lg"><ArrowLeft size={14} /><ArrowRight size={14} /></span>
        </div>
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/65 px-3 py-1 text-[13px] font-medium text-white">Aujourd’hui</span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full bg-black/65 px-3 py-1 text-[13px] font-medium text-white">Proposition</span>
        <input data-compare type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label="Comparer la carte actuelle et la nouvelle carte" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
      </div>
      <ul className="mt-7 grid gap-x-6 gap-y-2.5 text-[17px] sm:grid-cols-2">
        {['Lecture immédiate', 'Rubriques claires', 'Prix visibles', 'Aucune inscription', 'Aucune application à installer'].map((t) => <li key={t} className="flex items-center gap-3"><Check size={18} className="shrink-0 text-gold" strokeWidth={2.6} />{t}</li>)}
      </ul>
      <a data-essai href="#/" onClick={() => sessionStorage.setItem('akazha-retour', '2')} className="mt-7 flex min-h-[56px] items-center justify-center rounded-full border-2 border-accent px-6 text-[17px] font-semibold text-accent">Essayer la carte comme un client</a>
      <p className="mt-2 text-center text-[14px] text-muted">Un bouton en haut de la carte vous ramène ici.</p>
    </>
  )
}

/* ---------- 3. Démonstration patron ---------- */
const P0 = { prix: 12, off: false, hh: false }
function Patron() {
  const [s, setS] = usePersistent('funnel-patron', P0)
  const changed = s.prix !== P0.prix || s.off || s.hh
  const step = (d: number) => setS({ ...s, prix: Math.min(30, Math.max(1, Math.round((s.prix + d) * 2) / 2)) })
  return (
    <>
      <Kicker>Votre autonomie</Kicker>
      <H>Votre carte évolue au rythme de votre établissement.</H>
      <Lead>Essayez : trois gestes, depuis votre téléphone. Le résultat s’affiche aussitôt sur la carte de vos clients, juste en dessous.</Lead>
      <div className="mt-6 rounded-[22px] border border-line bg-surface px-4">
        <div className="flex min-h-[60px] items-center gap-3 border-b border-line">
          <span className="flex-1 text-[17px] leading-snug font-medium">Prix du Mojito</span>
          <button data-prix="moins" aria-label="Baisser le prix" onClick={() => step(-0.5)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line active:scale-90"><Minus size={18} /></button>
          <span data-prix="valeur" className="tnum w-[68px] text-center text-[18px] font-semibold">{price(s.prix)}</span>
          <button data-prix="plus" aria-label="Augmenter le prix" onClick={() => step(0.5)} className="flex h-11 w-11 items-center justify-center rounded-full border border-line active:scale-90"><Plus size={18} /></button>
        </div>
        <div className="border-b border-line"><Switch id="rupture" on={s.off} set={(off) => setS({ ...s, off })} label="Expresso martini : en rupture ce soir" /></div>
        <Switch id="hh" on={s.hh} set={(hh) => setS({ ...s, hh })} label="Happy hour : −20 % sur les créations" />
      </div>
      <div className="sticky bottom-[100px] z-20 mt-3 rounded-[22px] shadow-[0_-10px_30px_-12px_rgba(0,0,0,.35)]">
        <ClientView>
          <Row name="Mojito" desc="Rhum Havana 3 ans, citron vert, menthe"><b data-vue="mojito" className="tnum text-[17px] font-semibold">{price(s.prix)}</b></Row>
          <Row name="Expresso martini" desc="Vodka, Kahlúa, café" off={s.off}><b className="tnum text-[17px] font-semibold">10 €</b></Row>
          <Row name="Mango chill" desc={s.hh ? 'Happy hour en ce moment' : 'Rhum Bacardi, mangue, coco, gingembre'}>
            <span data-vue="mango" className="tnum text-right text-[17px] font-semibold">{s.hh ? <><span className="text-accent">9,60 €</span><s className="ml-2 text-[14px] font-normal text-faint">12 €</s></> : '12 €'}</span>
          </Row>
        </ClientView>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[14px] text-muted">
        <span>Simulation : rien n’est modifié sur votre carte réelle.</span>
        {changed && <button data-reset onClick={() => setS(P0)} className="inline-flex h-10 items-center gap-1.5 underline underline-offset-4"><RotateCcw size={14} /> Réinitialiser</button>}
      </div>
      <p className="mt-6 text-[16px] leading-relaxed text-muted">Dans l’espace complet, vous ajoutez, retirez ou renommez un article, changez une rubrique et rédigez l’annonce du soir de la même façon.</p>
      <a href="#/admin" target="_blank" rel="noreferrer" className="mt-1 flex min-h-[48px] items-center text-[16px] font-medium underline underline-offset-4">Ouvrir l’espace patron complet (nouvel onglet)</a>
      <p className="text-[14px] text-muted">Identifiant « gaby », mot de passe « gaby ».</p>
    </>
  )
}

/* ---------- 4. Engagements ---------- */
function Engagements() {
  const list: [string, string][] = [
    ['Votre site Internet reste tel qu’il est.', 'La carte est une page à part. Rien n’est modifié sur akazha.fr.'],
    ['Votre prestataire actuel reste votre interlocuteur.', 'Il peut placer le lien lui-même, ou installer la solution à partir des sources fournies.'],
    ['Vos QR codes actuels peuvent être conservés.', 'À une condition : pouvoir modifier la page vers laquelle ils pointent. Si cette adresse est entre vos mains ou celles de votre prestataire, rien n’est à réimprimer. Sinon, de nouveaux QR codes seront nécessaires. Nous le vérifierons ensemble avant toute décision.'],
    ['Aucun changement imposé dans le service.', 'Vos équipes prennent les commandes comme aujourd’hui. La commande depuis la table est facultative et reste désactivée par défaut.'],
    ['Une installation réversible, avec une carte de secours.', 'Aucun service en ligne n’est à l’abri d’une panne, et je ne vous promettrai pas le contraire. C’est pourquoi une version simple de la carte, hébergée séparément, prend le relais si le service principal ne répond plus. Et un retour à votre carte actuelle reste possible à tout moment.'],
  ]
  return (
    <>
      <Kicker>Cinq engagements</Kicker>
      <H>Vous modernisez votre carte, pas votre manière de travailler.</H>
      <ol className="mt-7">
        {list.map(([t, d], i) => (
          <li key={i} className="flex gap-4 border-t border-line py-5 last:border-b">
            <span className="tnum font-display text-[28px] leading-none text-gold">{i + 1}</span>
            <span><span className="block text-[19px] leading-snug font-semibold">{t}</span><span className="mt-1.5 block text-[16.5px] leading-relaxed text-muted">{d}</span></span>
          </li>
        ))}
      </ol>
    </>
  )
}

/* ---------- 5. Commande à table (facultative) ---------- */
const MENU5 = [{ id: 'mojito', name: 'Mojito', price: 12 }, { id: 'mango', name: 'Mango chill', price: 12 }, { id: 'croquetas', name: 'Croquetas de jambon ×6', price: 12 }, { id: 'bravas', name: 'Patatas bravas', price: 7 }]
type Ticket = { id: number; text: string; kind: 'commande' | 'appel' }
function CommandeTable() {
  const [on, setOn] = useState(false)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [bar, setBar] = useState<Ticket[]>([])
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const total = MENU5.reduce((s, m) => s + (cart[m.id] ?? 0) * m.price, 0)
  const push = (text: string, kind: Ticket['kind']) => setBar((b) => [{ id: Date.now(), text, kind }, ...b])
  const send = () => { push(MENU5.filter((m) => cart[m.id]).map((m) => `${cart[m.id]} × ${m.name}`).join(', ') + ` · ${eur(total)}`, 'commande'); setCart({}) }
  return (
    <>
      <Kicker>Facultatif · pour plus tard si vous le souhaitez</Kicker>
      <H>Et si vos clients pouvaient commander depuis leur table ?</H>
      <Lead>Vous pouvez commencer par la carte seule, et activer la commande plus tard, après sa mise en service. Activez l’interrupteur pour voir ce que cela change.</Lead>
      <div className="mt-6 rounded-[22px] border border-line bg-surface px-4"><Switch id="commande" on={on} set={(v) => { setOn(v); if (!v) setCart({}) }} label="Autoriser la commande directement depuis la table" /></div>
      <div className="mt-3">
        <ClientView title="Le téléphone du client · table 12">
          {MENU5.map((m) => (
            <Row key={m.id} name={m.name}>
              <b className="tnum text-[17px] font-semibold">{eur(m.price)}</b>
              {on && <button data-plus5={m.id} aria-label={`Ajouter ${m.name}`} onClick={() => setCart({ ...cart, [m.id]: (cart[m.id] ?? 0) + 1 })} className={cx('tnum flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-[15px] font-bold active:scale-90', cart[m.id] ? 'border-accent bg-accent text-accent-ink' : 'border-accent/50 text-accent')}>{cart[m.id] || <Plus size={20} />}</button>}
            </Row>
          ))}
          {on && (
            <div className="space-y-2 py-3">
              <button data-envoyer disabled={!count} onClick={send} className="flex min-h-[52px] w-full items-center justify-between rounded-full bg-accent px-5 text-[16px] font-semibold text-accent-ink disabled:opacity-40">{count ? <><span>Envoyer au bar · {count} article{count > 1 ? 's' : ''}</span><span className="tnum">{eur(total)}</span></> : <span className="mx-auto">Touchez + pour composer une commande</span>}</button>
              <div className="grid grid-cols-2 gap-2 text-[15px] font-medium">
                <button data-appel="serveur" onClick={() => push('Appelle un serveur', 'appel')} className="min-h-[48px] rounded-full border border-line">Appeler un serveur</button>
                <button data-appel="addition" onClick={() => push('Demande l’addition', 'appel')} className="min-h-[48px] rounded-full border border-line">L’addition</button>
              </div>
              <p className="text-center text-[13px] text-muted">Le règlement se fait à la fin, comme aujourd’hui.</p>
            </div>
          )}
        </ClientView>
      </div>
      {on && (
        <div data-bar className="mt-3 rounded-[22px] border border-line bg-surface">
          <p className="border-b border-line px-4 py-2.5 text-[12px] font-semibold tracking-[0.18em] text-muted uppercase">L’écran du bar · simulation</p>
          {bar.length === 0 && <p className="px-4 py-5 text-[16px] text-muted">Rien pour l’instant. Envoyez une commande depuis le téléphone ci-dessus.</p>}
          {bar.map((t) => (
            <div key={t.id} className="flex items-start gap-3 border-b border-line px-4 py-3.5 last:border-0">
              <span className={cx('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full', t.kind === 'commande' ? 'bg-accent' : 'bg-gold')} />
              <p className="text-[17px] leading-snug"><b className="font-semibold">Table 12</b> — {t.text}</p>
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 text-[14.5px] leading-relaxed text-muted">Démonstration du futur module de commande. Ici, tout se passe sur votre écran. La liaison entre les téléphones des clients et l’écran du bar reste à développer et à tester en conditions réelles avant toute mise en service.</p>
    </>
  )
}

/* ---------- 6. Simulateur ---------- */
const S0 = { commandes: 60, panier: 25, soirees: 5, semaines: 46, hausse: 1, marge: 65, minutes: 3, adoption: 50 }
type Sim = typeof S0
const TVA = 0.2
export function simulate(s: Sim, hausse = s.hausse) {
  const soireesAn = Math.max(0, s.soirees) * Math.max(0, s.semaines)
  const commandesAn = Math.max(0, s.commandes) * soireesAn
  const caTTC = commandesAn * Math.max(0, s.panier)
  const caHT = caTTC / (1 + TVA)
  const caSupp = caHT * (Math.max(0, hausse) / 100)
  const margeSupp = caSupp * (Math.min(100, Math.max(0, s.marge)) / 100)
  const heures = (commandesAn * (Math.min(100, Math.max(0, s.adoption)) / 100) * Math.max(0, s.minutes)) / 60
  const margeSoir = soireesAn > 0 ? margeSupp / soireesAn : 0
  return { caTTC, caHT, caSupp, margeSupp, heures, margeSoir, amort: (prix: number) => (margeSoir > 0 ? prix / margeSoir : null) }
}
function Slider({ id, label, value, set, min, max, step = 1, unit }: { id: string; label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; unit: string }) {
  return (
    <label className="block py-3">
      <span className="flex items-baseline justify-between gap-3"><span className="text-[16.5px] leading-snug">{label}</span><b className="tnum shrink-0 text-[18px] font-semibold">{nb(value, 1)} {unit}</b></span>
      <input data-sim={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="funnel-range mt-2 w-full" />
    </label>
  )
}
function Simulateur() {
  const [s, setS] = usePersistent<Sim>('funnel-sim', S0)
  const up = (k: keyof Sim) => (n: number) => setS({ ...s, [k]: Number.isFinite(n) ? n : S0[k] })
  const r = simulate(s)
  const scen = [1, 3, 5].map((h) => ({ h, m: simulate(s, h).margeSupp }))
  const top = Math.max(1, ...scen.map((x) => x.m))
  const amort = (id: OfferId) => { const a = r.amort(OFFERS[id].price); return a == null ? 'non calculable' : a < 1 ? 'moins d’une soirée' : `environ ${nb(Math.ceil(a))} soirée${Math.ceil(a) > 1 ? 's' : ''}` }
  return (
    <>
      <Kicker>Projection</Kicker>
      <H>Ce que cela pourrait représenter pour Ākāzha.</H>
      <Lead>Je ne connais pas vos chiffres : les valeurs ci-dessous sont des exemples. Remplacez-les par les vôtres, le calcul se met à jour aussitôt.</Lead>
      <div className="mt-6 rounded-[22px] border border-line bg-surface px-4 py-1">
        <Slider id="commandes" label="Commandes par soirée" value={s.commandes} set={up('commandes')} min={10} max={300} step={5} unit="" />
        <Slider id="panier" label="Panier moyen (TTC)" value={s.panier} set={up('panier')} min={5} max={80} unit="€" />
        <Slider id="soirees" label="Soirées ouvertes par semaine" value={s.soirees} set={up('soirees')} min={1} max={7} unit="" />
        <Slider id="hausse" label="Hausse hypothétique des ventes" value={s.hausse} set={up('hausse')} min={0} max={10} step={0.5} unit="%" />
        <details className="border-t border-line">
          <summary className="flex min-h-[52px] cursor-pointer items-center text-[16px] font-medium underline decoration-gold underline-offset-4">Affiner les autres hypothèses</summary>
          <Slider id="semaines" label="Semaines ouvertes par an" value={s.semaines} set={up('semaines')} min={20} max={52} unit="" />
          <Slider id="marge" label="Marge sur les ventes supplémentaires" value={s.marge} set={up('marge')} min={30} max={90} step={5} unit="%" />
          <Slider id="adoption" label="Part des commandes passées depuis la table" value={s.adoption} set={up('adoption')} min={0} max={100} step={5} unit="%" />
          <Slider id="minutes" label="Minutes gagnées par commande numérique" value={s.minutes} set={up('minutes')} min={0} max={6} step={0.5} unit="min" />
        </details>
      </div>

      <dl className="mt-5 divide-y divide-line rounded-[22px] border border-line bg-surface px-4">
        <div className="flex items-baseline justify-between gap-3 py-3.5"><dt className="text-[16px] text-muted">Chiffre d’affaires annuel de référence (HT)</dt><dd data-res="ca" className="tnum text-[18px] font-semibold whitespace-nowrap">{eur(r.caHT)}</dd></div>
        <div className="flex items-baseline justify-between gap-3 py-3.5"><dt className="text-[16px] text-muted">Chiffre d’affaires supplémentaire potentiel (HT)</dt><dd data-res="supp" className="tnum text-[18px] font-semibold whitespace-nowrap">{eur(r.caSupp)}</dd></div>
        <div className="py-4"><dt className="text-[16px] text-muted">Marge supplémentaire potentielle par an</dt><dd data-res="marge" className="tnum mt-1 font-display text-[40px] leading-none font-medium text-accent">{eur(r.margeSupp)}</dd></div>
        <div className="flex items-baseline justify-between gap-3 py-3.5"><dt className="text-[16px] text-muted">Temps libéré pour vos équipes</dt><dd data-res="temps" className="tnum text-[18px] font-semibold whitespace-nowrap">{nb(r.heures)} h par an</dd></div>
      </dl>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">Le temps libéré n’est pas une économie de salaire : c’est du temps rendu au service, à l’accueil et au conseil. Il ne concerne que la commande depuis la table.</p>

      <h2 className="mt-8 font-display text-[24px] font-medium">Trois scénarios</h2>
      <p className="mt-1 text-[15px] text-muted">Marge supplémentaire annuelle selon la hausse des ventes.</p>
      <div className="mt-4 space-y-3">
        {scen.map(({ h, m }) => (
          <div key={h} data-scen={h} className="flex items-center gap-3">
            <span className="tnum w-12 text-[17px] font-semibold">+{h} %</span>
            <span className="h-9 flex-1 overflow-hidden rounded-full bg-line/60"><span className="block h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${Math.max(m > 0 ? 3 : 0, (m / top) * 100)}%` }} /></span>
            <span className="tnum w-[92px] text-right text-[17px] font-semibold">{eur(m)}</span>
          </div>
        ))}
      </div>

      <h2 className="mt-8 font-display text-[24px] font-medium">Amortissement</h2>
      {r.margeSoir > 0 ? (
        <>
          <p className="mt-1 text-[15px] text-muted">Avec votre hypothèse de +{nb(s.hausse, 1)} %, soit {eur(r.margeSoir, 2)} de marge supplémentaire par soirée.</p>
          <dl className="mt-3 divide-y divide-line rounded-[22px] border border-line bg-surface px-4 text-[17px]">
            {(Object.keys(OFFERS) as OfferId[]).map((id) => <div key={id} className="flex items-baseline justify-between gap-3 py-3.5"><dt>Offre {OFFERS[id].name}</dt><dd data-amort={id} className="font-semibold">{amort(id)}</dd></div>)}
          </dl>
        </>
      ) : <p data-amort="aucun" className="mt-2 rounded-[22px] border border-line bg-surface px-4 py-4 text-[16.5px] leading-relaxed">Avec ces hypothèses, aucun gain n’est simulé : l’amortissement n’est pas calculable. La carte seule se justifie alors par l’image et le confort de gestion, pas par un calcul.</p>}

      <p className="mt-6 text-[14px] leading-relaxed text-muted">Hypothèses : le panier moyen est saisi TTC, puis ramené hors taxes avec une TVA de 20 % (hypothèse prudente : une partie de vos ventes relève du taux de 10 %). La marge s’applique au chiffre d’affaires hors taxes. Le prix des offres est comparé tel qu’il est affiché à l’écran suivant. Ces résultats sont des simulations, pas des promesses : aucun gain n’est garanti.</p>
      <button data-sim-reset onClick={() => setS(S0)} className="mt-2 inline-flex h-11 items-center gap-1.5 text-[14px] text-muted underline underline-offset-4"><RotateCcw size={14} /> Revenir aux valeurs d’exemple</button>
    </>
  )
}

/* ---------- 7. Offres ---------- */
function Offres({ offer, choose }: { offer: OfferId | null; choose: (o: OfferId) => void }) {
  const cards: [OfferId, string, string[]][] = [
    ['autonomie', 'Vous recevez la solution, votre prestataire l’installe.', ['Carte personnalisée aux couleurs d’Ākāzha', 'Espace de gestion patron', 'Sources du logiciel', 'Documentation d’installation', 'Intégration possible par votre prestataire actuel', 'Module de commande facultatif, selon le périmètre validé au devis']],
    ['serenite', 'Je m’occupe de tout, jusqu’à la mise en service.', ['Solution personnalisée', 'Installation et configuration', 'Mise en service des fonctionnalités convenues', 'Tests avant ouverture au public', 'Prise en main avec vous', 'Accompagnement pendant la période d’essai']],
  ]
  return (
    <>
      <Kicker>Deux offres</Kicker>
      <H>Choisissez votre niveau d’accompagnement.</H>
      <Lead>Tarifs de lancement valables jusqu’au 31 décembre 2026.</Lead>
      <div className="mt-7 grid gap-4 md:grid-cols-2">
        {cards.map(([id, pitch, items]) => { const o = OFFERS[id]; return (
          <section key={id} data-offre={id} className={cx('flex flex-col rounded-[24px] border bg-surface p-5', offer === id ? 'border-accent ring-2 ring-accent/20' : 'border-line')}>
            <h2 className="font-display text-[28px] leading-none font-medium">{o.name}</h2>
            <p className="mt-2 text-[16.5px] leading-snug text-muted">{pitch}</p>
            <p className="tnum mt-5 font-display text-[46px] leading-none font-medium text-accent">{eur(o.price)} <span className="font-sans text-[16px] font-medium text-muted">TTC</span></p>
            <p className="mt-2 text-[15px] text-muted">Tarif prévu à partir du 1ᵉʳ janvier 2027 : {eur(o.later)} TTC</p>
            <ul className="mt-5 flex-1 space-y-2.5 text-[16.5px] leading-snug">{items.map((t) => <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-gold" strokeWidth={2.6} />{t}</li>)}</ul>
            <button data-choisir={id} onClick={() => choose(id)} className="mt-6 min-h-[58px] rounded-full bg-accent px-5 py-3 text-[17px] leading-snug font-semibold text-accent-ink active:scale-[0.98]">{o.cta}</button>
          </section>
        ) })}
      </div>
      <p className="mt-5 text-[14.5px] leading-relaxed text-muted">Le périmètre exact, les éventuels frais d’hébergement et les conditions de maintenance seront confirmés dans le devis. La commande depuis la table nécessite encore un développement et des tests en conditions réelles : elle n’est pas livrée « prête à l’emploi » le premier jour.</p>
    </>
  )
}

/* ---------- 8. Garantie et parrainage ---------- */
function Garantie() {
  return (
    <>
      <Kicker>Deux avantages</Kicker>
      <H>30 jours pour vous convaincre.</H>
      <Lead>Vous utilisez la solution pendant 30 jours à compter de sa mise en service effective. Si elle ne vous convient pas, vous êtes remboursé.</Lead>
      <div className="mt-8 border-t border-line pt-8">
        <h2 className="font-display text-[30px] leading-[1.12] font-medium">Et si votre carte ne vous coûtait finalement rien ?</h2>
        <p className="mt-4 text-[18px] leading-relaxed text-muted">Si deux établissements que vous recommandez deviennent à leur tour clients, de façon définitive, votre prix d’achat vous est remboursé.</p>
      </div>
      <p className="mt-8 text-[14.5px] leading-relaxed text-muted">Les conditions détaillées de la garantie et du parrainage figurent dans l’offre contractuelle qui vous sera remise avant tout engagement.</p>
    </>
  )
}

/* ---------- 9. Conversion ---------- */
function Conversion({ offer, setOffer }: { offer: OfferId | null; setOffer: (o: OfferId) => void }) {
  const o = offer ? OFFERS[offer] : null
  const link = (subject: string, body: string) => `mailto:${CONTACT.mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const sign = '\n\nNom : \nTéléphone (facultatif) : '
  const devis = link(`Ākāzha · proposition détaillée${o ? ` · offre ${o.name}` : ''}`, `Bonjour Gabriel,\n\nJe souhaite recevoir une proposition détaillée${o ? ` pour l’offre ${o.name} (${eur(o.price)} TTC, tarif de lancement)` : ''} pour Ākāzha.${sign}`)
  const echange = link('Ākāzha · échanger avant de décider', `Bonjour Gabriel,\n\nJ’ai découvert la présentation de la nouvelle carte et je souhaite en parler avec vous avant de décider.\n\nMes disponibilités : ${sign}`)
  return (
    <>
      <Kicker>Pour continuer</Kicker>
      <H>Prêt à offrir une nouvelle expérience à vos clients ?</H>
      <div className="mt-7 grid grid-cols-2 gap-3">
        {(Object.keys(OFFERS) as OfferId[]).map((id) => (
          <button key={id} data-offre-finale={id} aria-pressed={offer === id} onClick={() => setOffer(id)} className={cx('min-h-[84px] rounded-[20px] border px-4 py-3 text-left', offer === id ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface')}>
            <span className="block text-[17px] font-semibold">{OFFERS[id].name}</span><span className={cx('tnum block text-[16px]', offer === id ? 'opacity-85' : 'text-muted')}>{eur(OFFERS[id].price)} TTC</span>
          </button>
        ))}
      </div>
      <p data-rappel className="mt-3 text-[16px] text-muted">{o ? `Offre retenue : ${o.name}, ${eur(o.price)} TTC jusqu’au 31 décembre 2026.` : 'Choisissez une offre, ou écrivez-moi sans choisir.'}</p>
      <a data-devis href={devis} className="mt-6 flex min-h-[60px] items-center justify-center rounded-full bg-accent px-6 py-3 text-center text-[17px] leading-snug font-semibold text-accent-ink">Recevoir une proposition détaillée</a>
      <a data-echange href={echange} className="mt-3 flex min-h-[60px] items-center justify-center rounded-full border-2 border-accent px-6 py-3 text-center text-[17px] leading-snug font-semibold text-accent">Échanger avec Gabriel avant de décider</a>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">Ces boutons ouvrent votre messagerie avec un message déjà rédigé : il ne part que lorsque vous appuyez sur « Envoyer ». Aucun engagement, aucun paiement en ligne.</p>
      <p className="mt-6 border-t border-line pt-6 text-[17px] leading-relaxed">Vous préférez écrire ou appeler directement ?</p>
      <a href={`mailto:${CONTACT.mail}`} className="flex min-h-[48px] items-center text-[17px] font-semibold underline underline-offset-4">{CONTACT.mail}</a>
      <a data-tel href={`tel:${CONTACT.telHref}`} className="flex min-h-[48px] items-center text-[17px] font-semibold underline underline-offset-4">{CONTACT.tel} · Gabriel</a>
    </>
  )
}
