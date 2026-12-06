// Côté client : la carte comme un sommaire. On touche une rubrique, on touche +, on envoie.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { ArrowLeft, Bell, Check, ChevronDown, Clock, Minus, Plus, Receipt, X } from 'lucide-react'
import { cx, useCollection, usePersistent } from '../kit'
import { categories, defaultSettings, euro, happyNow, hhEligible, items as seedItems, priceOf, seedCalls, seedOrders, type Call, type Item, type Line, type Order, type Settings } from '../data'
import { Logo } from './brand'

const STEPS: [Order['status'], string, string][] = [['nouvelle', 'Reçue au bar', 'Votre commande est bien arrivée'], ['preparation', 'En préparation', 'L’équipe s’en occupe'], ['servie', 'Servie', 'Bonne dégustation']]

export default function Client() {
  const menu = useCollection<Item>('items', seedItems)
  const [stored] = usePersistent<Settings>('settings', defaultSettings)
  // Ouverte depuis la présentation commerciale : carte simple, sans commande.
  const settings = useMemo(() => (sessionStorage.getItem('akazha-carte-seule') ? { ...stored, ordering: false } : stored), [stored])
  const orders = useCollection<Order>('orders', seedOrders)
  const calls = useCollection<Call>('calls', seedCalls)
  const [cart, setCart] = usePersistent<Line[]>('cart', [])
  const [who, setWho] = usePersistent<string>('prenom', '')
  const table = useMemo(() => new URLSearchParams(location.search).get('table') ?? '12', [])
  const hh = happyNow(settings)
  const [openCat, setOpenCat] = useState<string | null>(null)
  const [sheet, setSheet] = useState<null | 'cart' | 'suivi'>(null)
  const [flash, setFlash] = useState('')
  const back = useMemo(() => sessionStorage.getItem('akazha-retour'), [])

  useEffect(() => { const b = document.body.style.background; document.body.style.background = '#15110d'; return () => { document.body.style.background = b } }, [])

  // Démonstration : la commande du client avance toute seule tant qu'il regarde son écran.
  const mine = orders.items.filter((o) => o.mine).sort((a, b) => b.at - a.at)
  useEffect(() => {
    const t = setInterval(() => {
      for (const o of orders.items) {
        if (!o.mine) continue
        const age = (Date.now() - o.at) / 1000
        if (o.status === 'nouvelle' && age > 8) orders.update(o.id, { status: 'preparation' })
        else if (o.status === 'preparation' && age > 24) orders.update(o.id, { status: 'servie' })
      }
    }, 1000)
    return () => clearInterval(t)
  }, [orders])

  const count = cart.reduce((s, l) => s + l.qty, 0)
  const total = cart.reduce((s, l) => s + l.qty * l.unit, 0)
  const say = (t: string, ms = 1600) => { setFlash(t); setTimeout(() => setFlash(''), ms) }
  const qtyOf = (it: Item, v: number) => cart.filter((l) => l.itemId === it.id && l.variant === it.variants?.[v]?.label).reduce((s, l) => s + l.qty, 0)
  const add = (it: Item, v: number) => {
    const variant = it.variants?.[v]?.label, unit = priceOf(it, v, settings, hh)
    setCart((c) => {
      const k = c.findIndex((l) => l.itemId === it.id && l.variant === variant)
      return k >= 0 ? c.map((l, i) => (i === k ? { ...l, qty: l.qty + 1 } : l)) : [...c, { itemId: it.id, name: it.name, variant, unit, qty: 1 }]
    })
    say(`${it.name} ajouté`); navigator.vibrate?.(10)
  }
  const send = () => {
    if (!cart.length) return
    orders.add({ num: Math.max(0, ...orders.items.map((o) => o.num)) + 1, table, lines: cart, total, status: 'nouvelle', at: Date.now(), mine: true, who: who.trim() || undefined })
    setCart([]); setSheet('suivi')
  }
  const call = (kind: Call['kind']) => { calls.add({ table, kind, at: Date.now(), done: false }); say(kind === 'serveur' ? 'Un serveur arrive' : 'L’addition arrive', 2200) }
  const toggle = (id: string) => {
    const next = openCat === id ? null : id
    setOpenCat(next)
    if (next) setTimeout(() => { const el = document.getElementById('cat-' + next); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 8, behavior: 'smooth' }) }, 40)
  }

  return (
    <div className="night min-h-full pb-32">
      {back && <a data-retour href={`#/decouvrir/${back}`} onClick={() => { sessionStorage.removeItem('akazha-retour'); sessionStorage.removeItem('akazha-carte-seule') }} className="sticky top-0 z-30 flex min-h-[52px] items-center justify-center gap-2 bg-accent px-4 text-[16px] font-semibold text-accent-ink"><ArrowLeft size={18} /> Revenir à la présentation</a>}
      <div className="mx-auto max-w-[560px]">
        <header className="relative overflow-hidden px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-5">
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(90% 90% at 85% -20%, rgba(227,207,164,.18), transparent 60%)' }} />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Logo size={44} />
              <div>
                <p className="font-display text-[22px] leading-none font-semibold tracking-wide">Ākāzha</p>
                <p className="mt-1 text-[10px] tracking-[0.28em] text-muted uppercase">Tapas & drinks</p>
              </div>
            </div>
            <span className="rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs font-medium">Table {table}</span>
          </div>
          <h1 className="relative mt-7 font-display text-[32px] leading-none font-medium">La carte</h1>
          <p className="relative mt-2 text-[15px] text-muted">{settings.ordering ? <>Touchez une rubrique, puis <b className="font-semibold text-accent">+</b> pour commander.</> : 'Touchez une rubrique pour l’ouvrir.'}</p>
          {(hh || settings.announce) && (
            <div className="relative mt-4 flex flex-wrap gap-2">
              {hh && <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink"><Clock size={13} /> Happy hour : −{settings.hhPct} % en ce moment</span>}
              {settings.announce && <span className="rounded-full border border-line px-3 py-1.5 text-xs text-muted">{settings.announce}</span>}
            </div>
          )}
        </header>

        <main className="px-4">
          {(['boire', 'manger'] as const).map((g) => (
            <section key={g} className="mb-6">
              <h2 className="mb-2 px-1 text-[11px] font-semibold tracking-[0.22em] text-muted uppercase">{g === 'boire' ? 'À boire' : 'À manger'}</h2>
              <div className="overflow-hidden rounded-[22px] border border-line bg-surface">
                {categories.filter((c) => c.group === g && menu.items.some((i) => i.cat === c.id)).map((c) => {
                  const on = openCat === c.id, list = menu.items.filter((i) => i.cat === c.id)
                  const picked = cart.filter((l) => list.some((i) => i.id === l.itemId)).reduce((s, l) => s + l.qty, 0)
                  return (
                    <div key={c.id} id={'cat-' + c.id} className="border-b border-line/70 last:border-0">
                      <button data-cat={c.id} aria-expanded={on} onClick={() => toggle(c.id)} className="flex min-h-[60px] w-full items-center gap-3 px-4 text-left">
                        <span className={cx('flex-1 font-display text-[21px] font-medium', on && 'text-accent')}>{c.name}</span>
                        {picked > 0 && <span className="tnum flex h-6 min-w-6 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-accent-ink">{picked}</span>}
                        <ChevronDown size={20} className={cx('text-faint transition-transform duration-200', on && 'rotate-180 text-accent')} />
                      </button>
                      {on && (
                        <div className="animate-fade bg-bg/60 px-4 pb-2">
                          {c.note && <p className="pt-3 text-[13px] text-muted">{c.note}</p>}
                          {list.map((it) => <ItemRow key={it.id} it={it} hh={hh} settings={settings} qtyOf={(v) => qtyOf(it, v)} onAdd={(v) => add(it, v)} />)}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </main>

        <footer className="mt-10 px-5 text-center text-xs leading-relaxed text-faint">
          <p>Prix nets en euros, service compris. L’abus d’alcool est dangereux pour la santé.</p>
          <a href="#/demo" className="mt-4 inline-block rounded-full border border-line px-4 py-2 text-muted">Maquette de démonstration · voir le côté patron</a>
        </footer>
      </div>

      {/* Barre du bas */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-[528px] flex-col items-center gap-2">
          {flash && <span className="animate-in max-w-full truncate rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-bg shadow-pop"><Check size={14} className="mr-1.5 inline" strokeWidth={3} />{flash}</span>}
          {mine.some((o) => o.status !== 'servie') && !sheet && (
            <button onClick={() => setSheet('suivi')} className="pointer-events-auto flex w-full items-center gap-3 rounded-full border border-line bg-surface px-4 py-3 text-left text-sm shadow-pop">
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" /></span>
              <span className="flex-1 font-medium">Commande {STEPS.find((s) => s[0] === mine.find((o) => o.status !== 'servie')!.status)![1].toLowerCase()}</span>
              <span className="text-muted">Suivre</span>
            </button>
          )}
          {settings.ordering && count > 0 && (
            <button data-cart onClick={() => setSheet('cart')} className="pointer-events-auto flex h-14 w-full animate-in items-center gap-3 rounded-full bg-accent px-5 text-accent-ink shadow-pop transition active:scale-[0.98]">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-accent-ink/15 px-2 text-sm font-bold">{count}</span>
              <span className="flex-1 text-left text-[15px] font-semibold">Commander</span>
              <span className="tnum text-[15px] font-semibold">{euro(total)}</span>
            </button>
          )}
        </div>
      </div>

      {sheet === 'cart' && (
        <Sheet title="Ma commande" sub={`Table ${table}`} onClose={() => setSheet(null)}
          footer={<>
            <input data-who value={who} onChange={(e) => setWho(e.target.value.slice(0, 20))} autoComplete="given-name" placeholder="Votre prénom (facultatif)" className="mb-3 h-12 w-full rounded-full border border-line bg-bg px-5 text-[15px] outline-none placeholder:text-faint focus:border-accent" />
            <div className="mb-3 flex items-baseline justify-between"><span className="text-muted">Total</span><span className="tnum font-display text-[28px] font-medium">{euro(total)}</span></div>
            <button data-send onClick={send} disabled={!cart.length} className="h-14 w-full rounded-full bg-accent text-base font-semibold text-accent-ink transition active:scale-[0.98] disabled:opacity-40">Envoyer au bar</button>
            <p className="mt-2.5 text-center text-xs text-faint">Vous réglez à la fin, comme d’habitude.</p>
          </>}>
          {cart.length === 0 && <p className="py-10 text-center text-muted">Votre commande est vide.</p>}
          <ul className="divide-y divide-line">
            {cart.map((l, i) => (
              <li key={i} className="flex items-center gap-3 py-3.5">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{l.name}</p>
                  <p className="text-[13px] text-muted">{l.variant ?? euro(l.unit)}</p>
                </div>
                <Qty value={l.qty} onChange={(n) => setCart((c) => (n <= 0 ? c.filter((_, k) => k !== i) : c.map((x, k) => (k === i ? { ...x, qty: n } : x))))} />
                <span className="tnum w-16 text-right font-medium">{euro(l.qty * l.unit)}</span>
              </li>
            ))}
          </ul>
        </Sheet>
      )}

      {sheet === 'suivi' && (
        <Sheet title="C’est parti !" sub={`On vous l’apporte à la table ${table}`} onClose={() => setSheet(null)}
          footer={<div className="grid grid-cols-2 gap-2">
            <button data-call="serveur" onClick={() => call('serveur')} className="flex h-12 items-center justify-center gap-2 rounded-full border border-line text-sm font-medium active:scale-[0.97]"><Bell size={16} /> Appeler un serveur</button>
            <button data-call="addition" onClick={() => call('addition')} className="flex h-12 items-center justify-center gap-2 rounded-full border border-line text-sm font-medium active:scale-[0.97]"><Receipt size={16} /> L’addition</button>
          </div>}>
          {mine[0] && <Track order={mine[0]} />}
          <button onClick={() => setSheet(null)} className="mt-5 h-12 w-full rounded-full bg-accent-soft text-sm font-semibold text-accent">Revenir à la carte</button>
        </Sheet>
      )}
    </div>
  )
}

function ItemRow({ it, hh, settings, qtyOf, onAdd }: { it: Item; hh: boolean; settings: Settings; qtyOf: (v: number) => number; onAdd: (v: number) => void }) {
  const can = settings.ordering && it.available
  const n = qtyOf(0)
  return (
    <div data-item={it.id} className={cx('border-b border-line/60 py-3.5 last:border-0', !it.available && 'opacity-45')}>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[16.5px] leading-snug font-medium">{it.name}</p>
          {!it.available ? <p className="mt-0.5 text-[13px] text-muted">Épuisé ce soir</p> : it.desc && <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{it.desc}</p>}
        </div>
        {!it.variants && <>
          <span className="tnum shrink-0 text-right text-[16px] font-semibold">
            {hh && hhEligible(it, 0) ? <><span className="text-accent">{euro(priceOf(it, 0, settings, hh))}</span><s className="block text-xs font-normal text-faint">{euro(it.price ?? 0)}</s></> : euro(it.price ?? 0)}
          </span>
          {can && <button data-plus aria-label={`Ajouter ${it.name}`} onClick={() => onAdd(0)} className={cx('tnum flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition active:scale-90', n ? 'border-accent bg-accent text-accent-ink' : 'border-accent/50 text-accent')}>{n || <Plus size={20} />}</button>}
        </>}
      </div>
      {it.variants && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {it.variants.map((v, i) => { const k = qtyOf(i); const inner = <><span className={k ? '' : 'text-muted'}>{v.label}</span><b className="tnum font-semibold">{euro(priceOf(it, i, settings, hh))}</b></>; return can
            ? <button key={v.label} data-plus aria-label={`Ajouter ${it.name}, ${v.label}`} onClick={() => onAdd(i)} className={cx('flex h-11 items-center gap-2 rounded-full border pr-1.5 pl-4 text-[14px] transition active:scale-95', k ? 'border-accent bg-accent text-accent-ink' : 'border-line')}>{inner}<span className={cx('tnum flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold', k ? 'bg-accent-ink/15' : 'text-accent')}>{k || <Plus size={18} />}</span></button>
            : <span key={v.label} className="flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-[14px]">{inner}</span> })}
        </div>
      )}
    </div>
  )
}

function Qty({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line">
      <button aria-label="Moins" onClick={() => onChange(value - 1)} className="flex h-9 w-9 items-center justify-center active:scale-90"><Minus size={15} /></button>
      <span className="tnum w-6 text-center text-sm font-semibold">{value}</span>
      <button aria-label="Plus" onClick={() => onChange(value + 1)} className="flex h-9 w-9 items-center justify-center active:scale-90"><Plus size={15} /></button>
    </span>
  )
}

function Sheet({ title, sub, onClose, children, footer }: { title: ReactNode; sub?: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  useEffect(() => { const p = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = p } }, [])
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <div className="absolute inset-0 animate-fade bg-black/60 backdrop-blur-[3px]" onClick={onClose} />
      <div className="relative flex max-h-[90dvh] w-full max-w-[560px] animate-sheet flex-col rounded-t-[28px] border-t border-line bg-surface">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-line" />
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-2">
          <div className="min-w-0"><h2 className="font-display text-[26px] leading-tight font-medium">{title}</h2>{sub && <p className="mt-0.5 text-[13px] text-muted">{sub}</p>}</div>
          <button aria-label="Fermer" onClick={onClose} className="-mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-bg text-muted"><X size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4">{children}</div>
        {footer && <div className="border-t border-line px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>
  )
}

function Track({ order }: { order: Order }) {
  const idx = STEPS.findIndex((s) => s[0] === order.status)
  return (
    <div>
      <ol className="mt-2 space-y-1">
        {STEPS.map(([id, label, sub], i) => (
          <li key={id} data-step={id} data-on={i <= idx} className="flex gap-4">
            <span className="flex flex-col items-center">
              <span className={cx('flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-500', i <= idx ? 'border-accent bg-accent text-accent-ink' : 'border-line text-faint', i === idx && idx < 2 && 'ring-4 ring-accent/20')}>{i <= idx ? <Check size={16} strokeWidth={3} /> : i + 1}</span>
              {i < 2 && <span className={cx('my-1 h-7 w-0.5 rounded transition-colors duration-500', i < idx ? 'bg-accent' : 'bg-line')} />}
            </span>
            <span className="pt-1.5"><span className={cx('block font-medium', i > idx && 'text-faint')}>{label}</span>{i === idx && <span className="block text-[13px] text-muted">{sub}</span>}</span>
          </li>
        ))}
      </ol>
      <ul className="mt-5 rounded-2xl bg-bg p-4 text-sm">
        {order.lines.map((l, i) => <li key={i} className="flex justify-between gap-3 py-1"><span><b className="tnum mr-2 font-semibold">{l.qty}×</b>{l.name}{l.variant && <span className="text-muted"> · {l.variant}</span>}</span><span className="tnum text-muted">{euro(l.qty * l.unit)}</span></li>)}
        <li className="mt-2 flex justify-between border-t border-line pt-2.5 font-semibold"><span>Total</span><span className="tnum">{euro(order.total)}</span></li>
      </ul>
      <p className="mt-3 text-center text-xs text-faint">Démonstration : le suivi avance tout seul pour montrer le parcours.</p>
    </div>
  )
}
