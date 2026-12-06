// Présentation commerciale (#/decouvrir) : dix temps de vente répartis sur neuf écrans, indépendants de la maquette métier.
// Tout le contenu propre à l'établissement vient de src/commercial.ts. Les simulations ont leurs propres données (clés « funnel-* »).
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check, Minus, Plus, RotateCcw } from 'lucide-react'
import { cx, go, usePersistent } from '../kit'
import { commercial as C, type OffreId } from '../commercial'
import { Logo } from './brand'
import { track } from '../stats'

const TOTAL = 9
const IDS = Object.keys(C.offres) as OffreId[]
const eur = (n: number, d = 0) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: d, maximumFractionDigits: d }).format(n)
const nb = (n: number, d = 0) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d }).format(n)
const price = (n: number) => eur(n, Number.isInteger(n) ? 0 : 2)

const NEXT: Record<number, string> = {
  1: 'Découvrir ma nouvelle carte',
  2: 'Et si je pouvais aussi modifier ma carte moi-même ?',
  3: 'Une amélioration sans bouleverser mes habitudes',
  4: 'Découvrir une possibilité supplémentaire',
  5: 'Quel impact pour mon établissement ?',
  6: 'Découvrir mon investissement',
  8: 'Continuer',
}

export default function Funnel({ step: raw }: { step?: string }) {
  const step = Math.min(TOTAL, Math.max(1, Number(raw) || 1))
  const [offer, setOffer] = usePersistent<OffreId | null>('funnel-offre', null)
  const [saved, setSaved] = usePersistent<number>('funnel-etape', 1)
  const resume = useRef(saved).current
  useEffect(() => { window.scrollTo(0, 0); if (step > 1 || raw) setSaved(step); track('visite'); track(`etape-${step}`) }, [step]) // eslint-disable-line
  useEffect(() => { const b = document.body.style.background; document.body.style.background = step === 1 ? '#131f1a' : '#f6f1e7'; return () => { document.body.style.background = b } }, [step])
  const to = (n: number) => go(`decouvrir/${n}`)

  return (
    <div className={cx('funnel min-h-full', step === 1 && 'funnel-dark')}>
      <nav aria-label="Progression" className={cx('sticky top-0 z-30', step === 1 ? 'bg-transparent' : 'border-b border-line/70 bg-bg/95 backdrop-blur')}>
        <div className="mx-auto flex h-14 max-w-[720px] items-center gap-2 px-3">
          {step > 1 ? <button onClick={() => to(step - 1)} aria-label="Écran précédent" className="flex h-11 w-11 items-center justify-center rounded-full text-ink"><ArrowLeft size={22} /></button> : <span className="flex h-11 w-11 items-center justify-center text-ink"><Logo size={30} /></span>}
          <span className="flex-1 text-[15px] font-semibold tracking-wide">{C.restaurant} <span className="tnum ml-1 font-medium text-muted">{step} / {TOTAL}</span></span>
          {step !== 7 && <button data-offres onClick={() => to(7)} className="h-11 rounded-full px-3 text-[15px] font-semibold text-ink underline decoration-gold decoration-2 underline-offset-4">Voir les offres</button>}
        </div>
        <div className={cx('h-[3px]', step === 1 ? 'bg-white/15' : 'bg-line/60')}><div className="h-full bg-gold transition-[width] duration-500" style={{ width: `${(step / TOTAL) * 100}%` }} /></div>
      </nav>
      <main key={step} className="mx-auto max-w-[720px] animate-fade px-5 pt-7 pb-36">
        {step === 1 && <Hero resume={!raw && resume > 1 ? resume : 0} to={to} />}
        {step === 2 && <AvantApres />}
        {step === 3 && <Patron />}
        {step === 4 && <Engagements />}
        {step === 5 && <CommandeTable />}
        {step === 6 && <Simulateur />}
        {step === 7 && <Offres offer={offer} choose={(o) => { setOffer(o); track(`offre-${o}`); to(8) }} />}
        {step === 8 && <Garantie />}
        {step === 9 && <Conversion offer={offer} setOffer={setOffer} />}
      </main>
      {NEXT[step] && (
        <div className={cx('fixed inset-x-0 bottom-0 z-30 px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]', step === 1 ? 'bg-gradient-to-t from-[#131f1a] via-[#131f1a]/90 to-transparent pt-8' : 'border-t border-line/70 bg-bg/95 backdrop-blur')}>
          <button data-next onClick={() => to(step + 1)} className="mx-auto flex min-h-[58px] w-full max-w-[680px] items-center justify-center gap-3 rounded-full bg-accent px-6 py-3 text-center text-[17px] leading-snug font-bold text-accent-ink transition active:scale-[0.98]">
            <span>{NEXT[step]}</span><ArrowRight size={20} className="shrink-0" />
          </button>
          {step === 1 && <p className="mt-2.5 text-center text-[14px] text-muted">3 minutes · Démonstration personnalisée · Sans engagement</p>}
        </div>
      )}
    </div>
  )
}

/* ---------- Éléments communs ---------- */
const Kicker = ({ children }: { children: ReactNode }) => <p className="text-[12.5px] font-bold tracking-[0.22em] text-gold uppercase">{children}</p>
const H = ({ children }: { children: ReactNode }) => <h1 className="mt-3 font-display text-[36px] leading-[1.06] font-semibold sm:text-[48px]">{children}</h1>
const Lead = ({ children }: { children: ReactNode }) => <p className="mt-4 text-[17.5px] leading-relaxed text-muted">{children}</p>
const Photo = ({ src, alt, className }: { src: string; alt: string; className?: string }) => <img src={src} alt={alt} loading="lazy" className={cx('w-full rounded-[20px] object-cover', className)} />
const Credit = () => <p className="mt-8 text-[13px] text-faint">Photographies d’ambiance : elles n’ont pas été prises à {C.restaurant}.</p>

function Switch({ on, set, label, sub, id }: { on: boolean; set: (v: boolean) => void; label: string; sub?: string; id: string }) {
  return (
    <button data-switch={id} role="switch" aria-checked={on} onClick={() => set(!on)} className="flex min-h-[54px] w-full items-center gap-4 py-1.5 text-left">
      <span className="flex-1"><span className="block text-[16.5px] leading-snug font-semibold">{label}</span>{sub && <span className="block text-[13.5px] leading-snug text-muted">{sub}</span>}</span>
      <span className={cx('relative h-8 w-14 shrink-0 rounded-full transition-colors', on ? 'bg-accent' : 'bg-line')}><span className={cx('absolute top-1 left-1 h-6 w-6 rounded-full bg-white shadow transition-transform', on && 'translate-x-6')} /></span>
    </button>
  )
}
/** Cadre de téléphone ou de tablette en CSS : il ne contient que la vraie interface ou de vraies captures. */
function Device({ kind = 'phone', label, children, className }: { kind?: 'phone' | 'tablet'; label?: string; children: ReactNode; className?: string }) {
  return (
    <figure className={className}>
      {label && <figcaption className="mb-2 text-center text-[13px] font-bold tracking-[0.16em] text-muted uppercase">{label}</figcaption>}
      <div className={cx('overflow-hidden border-[#0d1512] bg-[#0d1512] shadow-[0_24px_50px_-22px_rgba(0,0,0,.55)]', kind === 'phone' ? 'rounded-[30px] border-[7px]' : 'rounded-[22px] border-[9px]')}>{children}</div>
    </figure>
  )
}
function Row({ name, note, off, flash, children }: { name: string; note?: string; off?: boolean; flash?: number; children?: ReactNode }) {
  return (
    <div className={cx('relative flex min-h-[48px] items-center gap-3 border-b border-line/60 py-1 last:border-0', off && 'opacity-45')}>
      <div className="min-w-0 flex-1"><p className="text-[16.5px] leading-snug font-medium">{name}</p>{(off || note) && <p className="text-[13.5px] text-muted">{off ? 'Épuisé ce soir' : note}</p>}</div>
      {children}
      {!!flash && <span key={flash} aria-hidden className="funnel-ok absolute top-1/2 right-0 flex h-7 -translate-y-1/2 items-center gap-1 rounded-full bg-[#e6d3a3] px-2.5 text-[12.5px] font-bold text-[#1b140d]"><Check size={13} strokeWidth={3} /> À jour</span>}
    </div>
  )
}

/* ---------- 1. Accroche ---------- */
function Hero({ resume, to }: { resume: number; to: (n: number) => void }) {
  return (
    <>
      <div aria-hidden className="fixed inset-0 -z-10 bg-[#131f1a]"><img src={C.photos.ambiance} alt="" className="h-full w-full object-cover opacity-55" /><div className="absolute inset-0 bg-gradient-to-b from-[#131f1a]/80 via-[#131f1a]/55 to-[#131f1a]" /></div>
      <div className="lg:flex lg:items-center lg:gap-12">
        <div className="lg:flex-1">
          <Kicker>Imaginée exclusivement pour {C.restaurant}</Kicker>
          <h1 className="mt-4 font-display text-[42px] leading-[1.02] font-semibold sm:text-[60px]">Votre établissement mérite une carte <em className="font-medium text-gold">à la hauteur de son ambiance.</em></h1>
          <p className="mt-5 text-[18px] leading-relaxed text-ink/85">Découvrez une carte plus élégante, plus simple et plus évolutive, imaginée exclusivement pour {C.restaurant}.</p>
          <p className="mt-3 text-[16.5px] font-semibold text-gold">Sans changer votre site ni vos habitudes.</p>
          {resume > 0 && <button data-reprendre onClick={() => to(resume)} className="mt-4 min-h-[44px] text-[15px] font-semibold underline underline-offset-4">Reprendre où vous en étiez (écran {resume})</button>}
        </div>
        <Device className="mx-auto mt-8 w-[220px] shrink-0 lg:mt-0 lg:w-[260px]">
          <img src={C.captures.apres} alt={`La nouvelle carte de ${C.restaurant} sur un téléphone`} className="block h-[400px] w-full object-cover object-top lg:h-[500px]" />
        </Device>
      </div>
      <p className="mt-6 text-[13px] text-faint">Photographie d’ambiance : elle n’a pas été prise à {C.restaurant}.</p>
    </>
  )
}

/* ---------- 2. Avant / après ---------- */
function AvantApres() {
  const phones: [string, string, string, string][] = [
    ['avant', 'Aujourd’hui', C.captures.avant, `Votre carte actuelle, capture du ${C.captures.dateAvant}`],
    ['apres', 'Proposition', C.captures.apres, 'La nouvelle carte proposée, avec vos produits et vos prix'],
  ]
  return (
    <>
      <Kicker>L’expérience de vos clients</Kicker>
      <H>La première impression commence aussi par votre carte.</H>
      <Lead>Les deux écrans ci-dessous sont de véritables captures, non retouchées. Faites-les défiler comme le ferait un client.</Lead>
      <div className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:justify-center sm:px-0">
        {phones.map(([id, label, src, alt]) => (
          <Device key={id} label={label} className="w-[66%] max-w-[270px] shrink-0 snap-center">
            <div data-phone={id} tabIndex={0} aria-label={alt} className="h-[440px] overflow-y-auto overscroll-contain"><img src={src} alt={alt} className="block w-full" /></div>
          </Device>
        ))}
      </div>
      <p className="mt-2 text-center text-[14px] text-muted sm:hidden">Glissez vers la gauche pour voir la proposition.</p>
      <ul className="mt-7 grid gap-x-6 gap-y-3 text-[17px] font-medium sm:grid-cols-2">
        {['Lecture immédiate', 'Rubriques facilement accessibles', 'Prix clairement visibles', 'Aucune application à installer'].map((t) => <li key={t} className="flex items-center gap-3"><Check size={18} className="shrink-0 text-gold" strokeWidth={3} />{t}</li>)}
      </ul>
      <a data-essai href="#/" onClick={() => { sessionStorage.setItem('akazha-retour', '2'); sessionStorage.setItem('akazha-carte-seule', '1'); track('essai-carte') }} className="mt-7 flex min-h-[58px] items-center justify-center rounded-full border-2 border-accent px-6 text-center text-[17px] font-bold text-accent">Essayer la carte comme un client</a>
      <p className="mt-2 text-center text-[14px] text-muted">La carte s’ouvre en mode consultation. Un bouton en haut vous ramène ici.</p>
      <Photo src={C.photos.cocktail} alt="Un cocktail posé sur un comptoir" className="mt-8 h-44 sm:h-60" />
      <Credit />
    </>
  )
}

/* ---------- 3. Le prospect devient acteur ---------- */
const P0 = { prix: C.demo.prix.prix as number, off: false, hh: false }
function Patron() {
  const [s, setS] = usePersistent('funnel-patron', P0)
  const [flash, setFlash] = useState<{ id: string; n: number }>({ id: '', n: 0 })
  const MSG: Record<string, string> = { '': 'À vous : touchez, la carte du client change aussitôt.', prix: 'Plus besoin de refaire votre carte pour modifier un tarif.', rupture: 'Évitez les commandes impossibles à servir.', hh: 'Vos offres s’activent automatiquement aux horaires que vous choisissez.' }
  const act = (id: string, next: typeof P0) => { track('demo-patron'); setS(next); setFlash((f) => ({ id, n: f.n + 1 })) }
  const changed = s.prix !== P0.prix || s.off || s.hh
  const step = (d: number) => act('prix', { ...s, prix: Math.min(30, Math.max(1, Math.round((s.prix + d) * 2) / 2)) })
  const remise = C.demo.happy.prix * (1 - C.demo.happy.remise / 100)
  return (
    <>
      <h1 className="-mt-4 font-display text-[30px] leading-[1.04] font-semibold sm:text-[48px]">Votre carte évolue au rythme de vos soirées.</h1>
      <section aria-label="Votre interface" className="mt-3 rounded-[20px] border border-line bg-surface px-4">
        <div className="flex min-h-[54px] items-center gap-2 border-b border-line py-1">
          <span className="flex-1 text-[16.5px] leading-snug font-semibold">Prix du {C.demo.prix.nom}</span>
          <button data-prix="moins" aria-label="Baisser le prix" onClick={() => step(-0.5)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line active:scale-90"><Minus size={18} /></button>
          <span data-prix="valeur" className="tnum w-[62px] text-center text-[17px] font-bold">{price(s.prix)}</span>
          <button data-prix="plus" aria-label="Augmenter le prix" onClick={() => step(0.5)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line active:scale-90"><Plus size={18} /></button>
        </div>
        <div className="border-b border-line"><Switch id="rupture" on={s.off} set={(off) => act('rupture', { ...s, off })} label={`${C.demo.rupture.nom} en rupture`} /></div>
        <Switch id="hh" on={s.hh} set={(hh) => act('hh', { ...s, hh })} label={`Happy hour −${C.demo.happy.remise} %`} />
      </section>
      <p data-msg aria-live="polite" className="mt-2 flex min-h-[40px] items-center text-[14.5px] leading-snug font-semibold text-terracotta">{MSG[flash.id]}</p>
      <div className="night mt-1 overflow-hidden rounded-[20px] border border-line">
        <p className="border-b border-line px-4 py-2 text-[12px] font-semibold tracking-[0.18em] text-muted uppercase">Ce que voit le client</p>
        <div className="px-4">
          <Row name={C.demo.prix.nom} flash={flash.id === 'prix' ? flash.n : 0}><b data-vue="prix" className="tnum text-[17px] font-semibold">{price(s.prix)}</b></Row>
          <Row name={C.demo.rupture.nom} off={s.off} flash={flash.id === 'rupture' ? flash.n : 0}><b className="tnum text-[17px] font-semibold">{price(C.demo.rupture.prix)}</b></Row>
          <Row name={C.demo.happy.nom} flash={flash.id === 'hh' ? flash.n : 0}>
            <span data-vue="hh" className="tnum text-right text-[17px] font-semibold">{s.hh ? <><span className="text-accent">{price(remise)}</span><s className="ml-2 text-[14px] font-normal text-faint">{price(C.demo.happy.prix)}</s></> : price(C.demo.happy.prix)}</span>
          </Row>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 text-[14px] text-muted">
        <span>Simulation : votre carte réelle n’est pas modifiée.</span>
        {changed && <button data-reset onClick={() => setS(P0)} className="inline-flex h-11 items-center gap-1.5 underline underline-offset-4"><RotateCcw size={14} /> Réinitialiser</button>}
      </div>
      <p className="mt-4 text-[15.5px] leading-relaxed text-muted">La remise reprend la règle indiquée sur votre carte actuelle : −{C.demo.happy.remise} % sur les {C.demo.happy.famille}, les virgin cocktails et les pintes, du mardi au vendredi de 17 h à 19 h. Le {C.demo.prix.nom}, un classique, garde donc son prix.</p>
      <a data-admin href="#/admin" target="_blank" rel="noreferrer" onClick={() => localStorage.setItem('df:akazha:auth', 'true')} className="mt-2 flex min-h-[48px] items-center text-[16px] font-semibold underline decoration-gold decoration-2 underline-offset-4">Explorer l’espace patron complet (nouvel onglet)</a>
    </>
  )
}

/* ---------- 4. Réassurance ---------- */
function Engagements() {
  const list: [string, string][] = [
    ['Votre site', 'Aucune refonte de votre site Internet n’est nécessaire. La carte est une page à part.'],
    ['Votre prestataire', 'Votre prestataire actuel peut continuer à gérer votre site et intégrer la solution.'],
    ['Vos QR codes', 'Vos QR codes existants peuvent être conservés si leur adresse de destination peut être réutilisée. Nous le vérifierons ensemble avant toute décision.'],
    ['Votre organisation', 'Vos clients continuent de consulter la carte et de commander auprès de vos serveurs, comme aujourd’hui.'],
    ['Votre tranquillité', 'Une mise en service progressive, une solution réversible et une carte de secours.'],
  ]
  return (
    <>
      <Kicker>Cinq engagements</Kicker>
      <H>Vous modernisez votre carte. Pas votre manière de travailler.</H>
      <dl className="mt-7">
        {list.map(([t, d]) => (
          <div key={t} className="border-t border-line py-5">
            <dt className="text-[12.5px] font-bold tracking-[0.2em] text-terracotta uppercase">{t}</dt>
            <dd className="mt-1.5 text-[18px] leading-relaxed">{d}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-2 rounded-[20px] bg-accent p-5 text-accent-ink">
        <h2 className="font-display text-[26px] leading-tight font-semibold">Et en cas d’imprévu ?</h2>
        <p className="mt-2 text-[16px] leading-relaxed opacity-85">Aucun service en ligne n’est à l’abri d’une interruption. Voici ce qui est prévu pour que votre service, lui, continue.</p>
        <ul className="mt-4 space-y-2.5 text-[16.5px] leading-snug">
          {['Votre carte actuelle reste en place pendant la transition.', 'Une carte statique de secours prend le relais si besoin.', 'Le module de commande peut être désactivé à tout moment.', 'Essai sur quelques tables d’abord.', 'Votre validation avant toute généralisation.'].map((t) => <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-gold" strokeWidth={3} />{t}</li>)}
        </ul>
      </section>
    </>
  )
}

/* ---------- 5. Commande à table, facultative ---------- */
type Ticket = { id: number; text: string; total?: number; kind: 'commande' | 'appel'; etat: 0 | 1 | 2 }
const ETATS = ['Reçue au bar', 'En préparation', 'Servie']
function CommandeTable() {
  const [on, setOn] = useState(false)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [bar, setBar] = useState<Ticket[]>([])
  const M = C.demo.commande
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const total = M.reduce((s, m) => s + (cart[m.id] ?? 0) * m.prix, 0)
  const push = (t: Omit<Ticket, 'id' | 'etat'>) => setBar((b) => [{ ...t, id: Date.now(), etat: 0 }, ...b])
  const send = () => { track('commande-simulee'); push({ text: M.filter((m) => cart[m.id]).map((m) => `${cart[m.id]} × ${m.nom}`).join(', '), total, kind: 'commande' }); setCart({}) }
  const last = bar.find((t) => t.kind === 'commande')
  const advance = (id: number) => setBar((b) => b.map((t) => (t.id === id ? { ...t, etat: Math.min(2, t.etat + 1) as Ticket['etat'] } : t)))
  return (
    <>
      <Kicker>Entièrement facultatif</Kicker>
      <H>Et si votre carte pouvait aussi faciliter le service ?</H>
      <Lead>Une possibilité à activer uniquement le jour où vous le souhaitez.</Lead>
      <Photo src={C.photos.bar} alt="Un cocktail sur un comptoir de bar" className="mt-6 h-36 sm:h-52" />
      <div className="mt-5 rounded-[20px] border border-line bg-surface px-4"><Switch id="commande" on={on} set={(v) => { setOn(v); if (v) track('demo-commande'); else { setCart({}); setBar([]) } }} label="Autoriser la commande directement depuis la table" sub={on ? 'Activée pour cette démonstration.' : 'Désactivée : vos clients voient une simple carte.'} /></div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Device label={`Téléphone du client · table ${C.table}`}>
          <div className="night px-4">
            {M.map((m) => (
              <Row key={m.id} name={m.nom}>
                <b className="tnum text-[17px] font-semibold">{eur(m.prix)}</b>
                {on && <button data-plus5={m.id} aria-label={`Ajouter ${m.nom}`} onClick={() => setCart({ ...cart, [m.id]: (cart[m.id] ?? 0) + 1 })} className={cx('tnum flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-[15px] font-bold active:scale-90', cart[m.id] ? 'border-accent bg-accent text-accent-ink' : 'border-accent/50 text-accent')}>{cart[m.id] || <Plus size={20} />}</button>}
              </Row>
            ))}
            {on && (
              <div className="space-y-2 py-3">
                <button data-envoyer disabled={!count} onClick={send} className="flex min-h-[52px] w-full items-center justify-between rounded-full bg-accent px-5 text-[16px] font-semibold text-accent-ink disabled:opacity-40">{count ? <><span>Envoyer au bar · {count} article{count > 1 ? 's' : ''}</span><span className="tnum">{eur(total)}</span></> : <span className="mx-auto">Touchez + pour commander</span>}</button>
                {last && <p data-suivi className="rounded-2xl bg-bg px-4 py-2.5 text-center text-[15px]">Votre commande : <b className="font-semibold text-accent">{ETATS[last.etat].toLowerCase()}</b></p>}
                <div className="grid grid-cols-2 gap-2 text-[15px] font-medium">
                  <button data-appel="serveur" onClick={() => push({ text: 'appelle un serveur', kind: 'appel' })} className="min-h-[48px] rounded-full border border-line">Appeler un serveur</button>
                  <button data-appel="addition" onClick={() => push({ text: 'demande l’addition', kind: 'appel' })} className="min-h-[48px] rounded-full border border-line">L’addition</button>
                </div>
                <p className="text-center text-[13px] text-muted">Le règlement se fait à la fin, comme aujourd’hui.</p>
              </div>
            )}
          </div>
        </Device>
        {on && (
          <Device kind="tablet" label="Tablette du bar">
            <div data-bar className="min-h-[200px] bg-surface text-ink">
              {bar.length === 0 && <p className="px-4 py-6 text-[16px] text-muted">En attente. Composez une commande sur le téléphone du client.</p>}
              {bar.map((t) => (
                <div key={t.id} className="border-b border-line px-4 py-3.5 last:border-0">
                  <p className="text-[17px] leading-snug"><b className="font-bold">Table {C.table}</b>{t.kind === 'appel' ? ` ${t.text}` : <> · {t.text} · <span className="tnum font-semibold">{eur(t.total ?? 0)}</span></>}</p>
                  {t.kind === 'commande' && (t.etat < 2
                    ? <button data-avancer onClick={() => advance(t.id)} className="mt-2.5 min-h-[46px] w-full rounded-full bg-accent px-4 text-[15.5px] font-bold text-accent-ink">{t.etat === 0 ? 'Lancer la préparation' : 'Marquer comme servie'}</button>
                    : <p className="mt-1.5 flex items-center gap-1.5 text-[15px] font-semibold text-muted"><Check size={16} strokeWidth={3} /> Servie</p>)}
                </div>
              ))}
            </div>
          </Device>
        )}
      </div>
      <p className="mt-6 text-[19px] leading-snug font-semibold">Vos clients peuvent commander plus facilement, sans attendre qu’un serveur soit disponible.</p>
      <ul className="mt-4 space-y-2.5 text-[16.5px] leading-snug">
        {['Moins d’allers-retours.', 'Moins d’erreurs de transmission.', 'Davantage de disponibilité pour accueillir et conseiller.', 'Une nouvelle tournée se recommande en quelques secondes.', 'Une organisation qui conserve le contact humain.'].map((t) => <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-gold" strokeWidth={3} />{t}</li>)}
      </ul>
      <p className="mt-6 text-[14.5px] leading-relaxed text-muted">Démonstration du futur module de commande : ici, les deux appareils sont simulés sur votre écran et aucune commande réelle n’est envoyée. La liaison entre les téléphones des clients et la tablette du bar reste à finaliser et à tester en conditions réelles avant toute mise en service. Aucun paiement en ligne.</p>
      <Credit />
    </>
  )
}

/* ---------- 6. Simulateur ---------- */
type Sim = { -readonly [K in keyof typeof C.simulateur]: number }
const S0: Sim = { ...C.simulateur }
const pos = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0)
export function simulate(s: Sim, hausse = s.hausse) {
  const soireesAn = pos(s.soirees) * pos(s.semaines)
  const commandesAn = pos(s.commandes) * soireesAn
  const ca = commandesAn * pos(s.panier)
  const caSupp = ca * (pos(hausse) / 100)
  const margeSupp = caSupp * (Math.min(100, pos(s.marge)) / 100)
  const heures = (commandesAn * (Math.min(100, pos(s.adoption)) / 100) * pos(s.minutes)) / 60
  const margeSoir = soireesAn > 0 ? margeSupp / soireesAn : 0
  const adminMois = (pos(s.modifs) * Math.max(0, pos(s.avant) - pos(s.apres))) / 60
  return { ca, caSupp, margeSupp, heures, margeSoir, adminMois, adminAn: adminMois * 12, amort: (prix: number) => (margeSoir > 0 ? prix / margeSoir : null) }
}
function Slider({ id, label, value, set, min, max, step = 1, unit }: { id: string; label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; unit: string }) {
  return (
    <label className="block py-2.5">
      <span className="flex items-baseline justify-between gap-3"><span className="text-[16px] leading-snug">{label}</span><b className="tnum shrink-0 text-[18px] font-bold">{nb(value, 1)}{unit && ` ${unit}`}</b></span>
      <input data-sim={id} aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="funnel-range mt-1 w-full" />
    </label>
  )
}
const Res = ({ id, label, value, big }: { id: string; label: string; value: string; big?: boolean }) => big
  ? <div className="py-4"><dt className="text-[15.5px] text-muted">{label}</dt><dd data-res={id} className="tnum mt-1 font-display text-[46px] leading-none font-semibold text-accent">{value}</dd></div>
  : <div className="flex items-baseline justify-between gap-3 py-3.5"><dt className="text-[15.5px] text-muted">{label}</dt><dd data-res={id} className="tnum text-[18px] font-bold whitespace-nowrap">{value}</dd></div>

function Simulateur() {
  const [s, setS] = usePersistent<Sim>('funnel-sim2', S0)
  const up = (k: keyof Sim) => (n: number) => { track('simulateur'); setS({ ...s, [k]: Number.isFinite(n) ? n : S0[k] }) }
  const r = simulate(s)
  const scen = [1, 3, 5].map((h) => ({ h, ...simulate(s, h) }))
  const top = Math.max(1, ...scen.map((x) => x.caSupp))
  const amort = (id: OffreId) => { const a = r.amort(C.offres[id].prix); return a == null ? 'non calculable' : a < 1 ? 'moins d’une soirée' : `environ ${nb(Math.ceil(a))} soirée${Math.ceil(a) > 1 ? 's' : ''}` }
  const card = 'rounded-[20px] border border-line bg-surface px-4'
  return (
    <>
      <Kicker>Projection</Kicker>
      <H>Et si cette amélioration devenait un investissement rentable ?</H>
      <Lead>Je ne connais pas vos chiffres : les valeurs proposées sont de simples exemples. Remplacez-les par les vôtres, tout se recalcule aussitôt.</Lead>

      <h2 className="mt-8 font-display text-[28px] leading-tight font-semibold">Avec la carte seule : du temps retrouvé</h2>
      <div className={cx(card, 'mt-3 py-1')}>
        <Slider id="modifs" label="Modifications de la carte par mois" value={s.modifs} set={up('modifs')} min={0} max={30} unit="" />
        <Slider id="avant" label="Temps par modification aujourd’hui" value={s.avant} set={up('avant')} min={0} max={120} step={5} unit="min" />
        <Slider id="apres" label="Temps avec la nouvelle carte" value={s.apres} set={up('apres')} min={0} max={15} unit="min" />
      </div>
      <dl className={cx(card, 'mt-3 divide-y divide-line')}>
        <Res id="admin-mois" label="Temps administratif retrouvé par mois" value={`${nb(r.adminMois, 1)} h`} />
        <Res id="admin-an" label="Soit, sur une année" value={`${nb(r.adminAn)} h`} />
      </dl>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">Aucun gain de ventes n’est attribué à la carte seule : son intérêt tient à l’image, au confort de vos clients et à votre autonomie.</p>

      <h2 className="mt-9 font-display text-[28px] leading-tight font-semibold">Avec la commande à table : un potentiel à vérifier</h2>
      <div className={cx(card, 'mt-3 py-1')}>
        <Slider id="commandes" label="Commandes par soirée" value={s.commandes} set={up('commandes')} min={0} max={300} step={5} unit="" />
        <Slider id="panier" label="Panier moyen hors taxes" value={s.panier} set={up('panier')} min={0} max={80} unit="€" />
        <Slider id="soirees" label="Soirées ouvertes par semaine" value={s.soirees} set={up('soirees')} min={0} max={7} unit="" />
        <Slider id="hausse" label="Hausse hypothétique des ventes" value={s.hausse} set={up('hausse')} min={0} max={10} step={0.5} unit="%" />
        <details className="border-t border-line">
          <summary className="flex min-h-[52px] cursor-pointer items-center text-[16px] font-semibold underline decoration-gold decoration-2 underline-offset-4">Afficher les hypothèses détaillées</summary>
          <Slider id="semaines" label="Semaines ouvertes par an" value={s.semaines} set={up('semaines')} min={0} max={52} unit="" />
          <Slider id="marge" label="Marge sur les ventes supplémentaires" value={s.marge} set={up('marge')} min={0} max={100} step={5} unit="%" />
          <Slider id="adoption" label="Part des commandes passées depuis la table" value={s.adoption} set={up('adoption')} min={0} max={100} step={5} unit="%" />
          <Slider id="minutes" label="Minutes gagnées par commande numérique" value={s.minutes} set={up('minutes')} min={0} max={6} step={0.5} unit="min" />
        </details>
      </div>
      <dl className={cx(card, 'mt-3 divide-y divide-line')}>
        <Res id="ca" label="Chiffre d’affaires annuel de référence" value={eur(r.ca)} />
        <Res id="supp" label="Chiffre d’affaires supplémentaire potentiel" value={eur(r.caSupp)} />
        <Res id="marge" label="Marge supplémentaire potentielle par an" value={eur(r.margeSupp)} big />
        <Res id="temps" label="Temps de service libéré par an" value={`${nb(r.heures)} h`} />
      </dl>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">Le temps libéré n’est pas une économie de salaire : c’est du temps rendu à l’accueil et au conseil.</p>

      <h3 className="mt-7 text-[17px] font-bold">Trois scénarios de hausse des ventes</h3>
      <div className="mt-3 space-y-3">
        {scen.map(({ h, caSupp, margeSupp }) => (
          <div key={h} data-scen={h}>
            <div className="flex items-baseline justify-between gap-3 text-[16px]"><span className="tnum font-bold">+{h} %</span><span className="tnum"><b className="font-bold">{eur(caSupp)}</b> <span className="text-muted">de ventes · {eur(margeSupp)} de marge</span></span></div>
            <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-line/60"><div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${caSupp > 0 ? Math.max(3, (caSupp / top) * 100) : 0}%` }} /></div>
          </div>
        ))}
      </div>

      <h3 className="mt-7 text-[17px] font-bold">Amortissement estimé</h3>
      {r.margeSoir > 0 ? (
        <>
          <p className="mt-1 text-[15px] text-muted">Avec votre hypothèse de +{nb(s.hausse, 1)} %, soit {eur(r.margeSoir, 2)} de marge supplémentaire par soirée.</p>
          <dl className={cx(card, 'mt-3 divide-y divide-line text-[17px]')}>
            {IDS.map((id) => <div key={id} className="flex items-baseline justify-between gap-3 py-3.5"><dt>Offre {C.offres[id].nom} · {eur(C.offres[id].prix)}</dt><dd data-amort={id} className="text-right font-bold">{amort(id)}</dd></div>)}
          </dl>
        </>
      ) : <p data-amort="aucun" className={cx(card, 'mt-3 py-4 text-[16.5px] leading-relaxed')}>Avec ces hypothèses, aucun gain de ventes n’est simulé : l’amortissement n’est pas calculable. La carte se justifie alors par l’image et par le temps retrouvé.</p>}

      <p className="mt-6 rounded-[16px] border border-gold/50 px-4 py-3 text-[15px] leading-relaxed font-semibold">Simulation indicative, à vérifier en conditions réelles. Aucun gain n’est garanti.</p>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">Base de calcul : ventes et marge hors taxes. Le prix des offres est pris toutes taxes comprises, sans tenir compte d’une éventuelle récupération de TVA de votre côté. Le coût d’une maintenance facultative n’est pas inclus.</p>
      <button data-sim-reset onClick={() => setS(S0)} className="mt-1 inline-flex h-11 items-center gap-1.5 text-[14px] text-muted underline underline-offset-4"><RotateCcw size={14} /> Revenir aux valeurs d’exemple</button>
    </>
  )
}

/* ---------- 7. Offres ---------- */
function Offres({ offer, choose }: { offer: OffreId | null; choose: (o: OffreId) => void }) {
  return (
    <>
      <Kicker>Votre investissement</Kicker>
      <H>Deux façons de moderniser votre carte.</H>
      <Lead>Un paiement unique. Tarifs de lancement jusqu’au {C.finLancement}.</Lead>
      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {IDS.map((id) => { const o = C.offres[id], star = id === 'serenite'; return (
          <section key={id} data-offre={id} className={cx('relative flex flex-col rounded-[22px] border p-5', star ? 'border-accent bg-accent text-accent-ink md:order-first' : 'border-line bg-surface', offer === id && 'ring-4 ring-gold/50')}>
            {star && <p className="mb-3 self-start rounded-full bg-gold px-3 py-1 text-[12px] font-bold tracking-[0.14em] text-[#1e3029] uppercase">Clé en main</p>}
            <h2 className="font-display text-[34px] leading-none font-semibold">{o.nom}</h2>
            <p className={cx('mt-2 text-[17px] font-semibold', star ? 'text-gold' : 'text-terracotta')}>{o.accroche}</p>
            <p className="tnum mt-5 font-display text-[56px] leading-none font-semibold">{eur(o.prix)} <span className="font-sans text-[16px] font-semibold opacity-70">TTC</span></p>
            <p className="mt-2 text-[14.5px] opacity-75">Tarif prévu à partir du {C.dateTarifFutur} : {eur(o.prixFutur)} TTC</p>
            <ul className="mt-5 flex-1 space-y-2.5 text-[16px] leading-snug">{o.inclus.map((t) => <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-gold" strokeWidth={3} />{t}</li>)}</ul>
            <button data-choisir={id} onClick={() => choose(id)} className={cx('mt-6 min-h-[58px] rounded-full px-5 py-3 text-[17px] leading-snug font-bold active:scale-[0.98]', star ? 'bg-[#f6f1e7] text-[#1e3029]' : 'bg-accent text-accent-ink')}>{o.cta}</button>
          </section>
        ) })}
      </div>
      <section data-maintenance className="mt-6 rounded-[22px] border border-line p-5">
        <p className="text-[12.5px] font-bold tracking-[0.2em] text-terracotta uppercase">Facultatif · après les 30 premiers jours</p>
        <h2 className="mt-2 font-display text-[28px] leading-tight font-semibold">{C.maintenance.nom} · {eur(C.maintenance.prixMois)} TTC par mois</h2>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">{C.maintenance.inclus.join(' · ')}.</p>
        <p className="mt-3 text-[16px] leading-relaxed">Cet abonnement n’est pas obligatoire : vous pouvez confier l’hébergement et la maintenance à votre prestataire actuel, et votre carte reste exploitable sans nous.</p>
      </section>
      <p className="mt-5 text-[14.5px] leading-relaxed text-muted">Le périmètre définitif, le coût d’éventuels services tiers, les limites d’utilisation et les modalités de maintenance sont détaillés dans le devis. Les évolutions importantes font l’objet d’un devis distinct ; l’assistance n’est pas illimitée. Le module de commande nécessite encore une mise au point et des essais en conditions réelles avant sa mise en service.</p>
    </>
  )
}

/* ---------- 8. Renversement du risque ---------- */
function Garantie() {
  return (
    <>
      <Kicker>Sans risque pour vous</Kicker>
      <H>Le meilleur moyen de vous convaincre reste de vous laisser essayer.</H>
      <section className="mt-7 rounded-[22px] bg-accent p-6 text-accent-ink">
        <h2 className="font-display text-[34px] leading-[1.05] font-semibold">30 jours satisfait ou remboursé.</h2>
        <p className="mt-3 text-[17px] leading-relaxed opacity-90">Vous disposez de 30 jours d’utilisation réelle, à compter de la mise en service. Si vous n’êtes pas satisfait, vous pouvez demander le remboursement.</p>
        <p className="mt-3 text-[14.5px] leading-relaxed opacity-70">Selon les conditions convenues au contrat, qui précisent notamment la désinstallation et la restitution des droits d’utilisation.</p>
      </section>
      <section className="mt-5 rounded-[22px] border border-line bg-surface p-6">
        <h2 className="font-display text-[32px] leading-[1.08] font-semibold">Et si votre carte ne vous coûtait finalement rien ?</h2>
        <p className="mt-3 text-[17px] leading-relaxed">Si deux établissements que vous recommandez deviennent à leur tour clients, votre prix d’achat initial vous est remboursé.</p>
        <p className="mt-3 text-[14.5px] leading-relaxed text-muted">Remboursement limité au montant réellement payé, versé une fois les périodes de garantie de ces deux établissements écoulées. Ce n’est pas une promesse de revenu. Conditions détaillées dans l’offre contractuelle.</p>
      </section>
    </>
  )
}

/* ---------- 9. Conversion ---------- */
function Conversion({ offer, setOffer }: { offer: OffreId | null; setOffer: (o: OffreId) => void }) {
  const [f, setF] = useState({ nom: '', mail: '', tel: '' })
  const o = offer ? C.offres[offer] : null
  const link = (subject: string, body: string) => `mailto:${C.contact.mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const sign = `\n\nNom : ${f.nom}\nAdresse mail : ${f.mail}\nTéléphone (facultatif) : ${f.tel}`
  const devis = link(`${C.restaurant} · proposition personnalisée${o ? ` · offre ${o.nom}` : ''}`, `Bonjour ${C.contact.prenom},\n\nJe souhaite recevoir une proposition personnalisée${o ? ` pour l’offre ${o.nom} (${eur(o.prix)} TTC, tarif de lancement)` : ''} pour ${C.restaurant}.\n\nCette demande ne constitue pas un engagement d’achat.${sign}`)
  const echange = link(`${C.restaurant} · échanger avant de décider`, `Bonjour ${C.contact.prenom},\n\nJ’ai découvert la présentation de la nouvelle carte et je souhaite en parler avec vous.\n\nMes disponibilités : ${sign}`)
  const field = 'mt-1.5 h-[54px] w-full rounded-[14px] border border-line bg-surface px-4 text-[17px] outline-none focus:border-accent'
  return (
    <>
      <Photo src={C.photos.experience} alt="Un cocktail servi sur une table éclairée par une lampe" className="h-40 sm:h-60" />
      <h1 className="mt-6 font-display text-[36px] leading-[1.06] font-semibold sm:text-[48px]">Et si votre prochaine soirée commençait avec une nouvelle carte ?</h1>
      <ul className="mt-5 space-y-2.5 text-[17px] leading-snug">
        {['Une carte simple, que vos clients lisent sans rien apprendre.', 'Votre site et votre prestataire sont conservés.', 'Vous modifiez votre carte vous-même, depuis votre téléphone.', 'La commande à table reste facultative.', '30 jours satisfait ou remboursé.'].map((t) => <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-gold" strokeWidth={3} />{t}</li>)}
      </ul>
      <fieldset className="mt-7">
        <legend className="text-[15px] font-bold">Offre choisie</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {IDS.map((id) => (
            <button key={id} type="button" data-offre-finale={id} aria-pressed={offer === id} onClick={() => setOffer(id)} className={cx('min-h-[84px] rounded-[18px] border px-4 py-3 text-left', offer === id ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface')}>
              <span className="block text-[17px] font-bold">{C.offres[id].nom}</span><span className={cx('tnum block text-[16px]', offer === id ? 'opacity-85' : 'text-muted')}>{eur(C.offres[id].prix)} TTC</span>
            </button>
          ))}
        </div>
      </fieldset>
      <p data-rappel className="mt-3 text-[16px] text-muted">{o ? `Offre ${o.nom} : ${eur(o.prix)} TTC, tarif de lancement jusqu’au ${C.finLancement}.` : 'Vous pouvez aussi m’écrire sans choisir d’offre.'}</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        <label className="block text-[15px] font-bold">Nom<input data-champ="nom" name="name" autoComplete="name" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} className={field} /></label>
        <label className="block text-[15px] font-bold">Adresse mail<input data-champ="mail" type="email" name="email" autoComplete="email" inputMode="email" value={f.mail} onChange={(e) => setF({ ...f, mail: e.target.value })} className={field} /></label>
        <label className="block text-[15px] font-bold">Téléphone <span className="font-medium text-muted">(facultatif)</span><input data-champ="tel" type="tel" name="tel" autoComplete="tel" inputMode="tel" value={f.tel} onChange={(e) => setF({ ...f, tel: e.target.value })} className={field} /></label>
      </div>
      <a data-devis href={devis} onClick={() => track('devis')} className="mt-6 flex min-h-[60px] items-center justify-center rounded-full bg-accent px-6 py-3 text-center text-[17px] leading-snug font-bold text-accent-ink">Recevoir ma proposition personnalisée</a>
      <a data-echange href={echange} onClick={() => track('echange')} className="mt-3 flex min-h-[60px] items-center justify-center rounded-full border-2 border-accent px-6 py-3 text-center text-[17px] leading-snug font-bold text-accent">Échanger avec {C.contact.prenom}</a>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">Ces boutons ouvrent votre messagerie avec un message déjà rédigé, que vous envoyez vous-même. Rien n’est transmis ni enregistré par cette page. Votre demande ne constitue pas un engagement d’achat, et aucun paiement n’est demandé en ligne.</p>
      <p className="mt-6 border-t border-line pt-5 text-[17px]">Vous préférez écrire ou appeler directement ?</p>
      <a href={`mailto:${C.contact.mail}`} className="flex min-h-[48px] items-center text-[17px] font-bold underline underline-offset-4">{C.contact.mail}</a>
      <a data-tel href={`tel:${C.contact.telHref}`} onClick={() => track('appel')} className="flex min-h-[48px] items-center text-[17px] font-bold underline underline-offset-4">{C.contact.tel} · {C.contact.prenom}</a>
      <Credit />
    </>
  )
}
