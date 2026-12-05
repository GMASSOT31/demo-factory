// Côté client : la carte dans le téléphone, guidée, avec commande à table.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, Bell, Check, ChevronRight, Clock, Minus, Plus, Receipt, Search, ShoppingBag, Sparkles, Star, X } from 'lucide-react'
import { cx, normalize, uid, useCollection, usePersistent } from '../kit'
import { categories, defaultSettings, euro, fromPrice, guide, happyNow, hhEligible, items as seedItems, priceOf, seedCalls, seedOrders, type Call, type Item, type Line, type Order, type Settings } from '../data'
import { Logo } from './brand'

const STEPS: [Order['status'], string, string][] = [['nouvelle', 'Reçue au bar', 'Votre commande est bien arrivée'], ['preparation', 'En préparation', 'L’équipe s’en occupe'], ['servie', 'Servie', 'Bonne dégustation']]

export default function Client() {
  const menu = useCollection<Item>('items', seedItems)
  const [settings] = usePersistent<Settings>('settings', defaultSettings)
  const orders = useCollection<Order>('orders', seedOrders)
  const calls = useCollection<Call>('calls', seedCalls)
  const [cart, setCart] = usePersistent<Line[]>('cart', [])
  const table = useMemo(() => new URLSearchParams(location.search).get('table') ?? '12', [])
  const hh = happyNow(settings)
  const [group, setGroup] = useState<'boire' | 'manger'>('boire')
  const [open, setOpen] = useState<Item | null>(null)
  const [sheet, setSheet] = useState<null | 'cart' | 'guide' | 'suivi'>(null)
  const [q, setQ] = useState('')
  const [active, setActive] = useState('cocktails')
  const [flash, setFlash] = useState('')
  const chips = useRef<HTMLDivElement>(null)

  useEffect(() => { const b = document.body.style.background; document.body.style.background = '#15110d'; return () => { document.body.style.background = b } }, [])

  // Démonstration : la commande du client avance toute seule tant qu'il regarde son écran.
  const mine = orders.items.filter((o) => o.mine)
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

  const cats = categories.filter((c) => c.group === group && menu.items.some((i) => i.cat === c.id))
  const byCat = (id: string) => menu.items.filter((i) => i.cat === id)
  const results = useMemo(() => { const n = normalize(q.trim()); return n ? menu.items.filter((i) => normalize(i.name + ' ' + (i.desc ?? '')).includes(n)) : [] }, [q, menu.items])
  const stars = menu.items.filter((i) => i.star && i.available)
  const count = cart.reduce((s, l) => s + l.qty, 0)
  const total = cart.reduce((s, l) => s + l.qty * l.unit, 0)

  // Catégorie active selon le défilement.
  useEffect(() => {
    let raf = 0
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {
      let cur = cats[0]?.id
      for (const c of cats) { const el = document.getElementById('cat-' + c.id); if (el && el.getBoundingClientRect().top < 170) cur = c.id }
      if (cur) setActive(cur)
    }) }
    addEventListener('scroll', f, { passive: true }); f()
    return () => { removeEventListener('scroll', f); cancelAnimationFrame(raf) }
  }, [group, menu.items]) // eslint-disable-line
  useEffect(() => { chips.current?.querySelector(`[data-chip="${active}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }, [active])
  const jump = (id: string) => { const el = document.getElementById('cat-' + id); if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - 128, behavior: 'smooth' }) }

  const addLine = (it: Item, v: number, qty: number, note?: string) => {
    const variant = it.variants?.[v]?.label, unit = priceOf(it, v, settings, hh)
    setCart((c) => {
      const k = c.findIndex((l) => l.itemId === it.id && l.variant === variant && (l.note ?? '') === (note ?? ''))
      return k >= 0 ? c.map((l, i) => (i === k ? { ...l, qty: l.qty + qty } : l)) : [...c, { itemId: it.id, name: it.name, variant, unit, qty, note: note || undefined }]
    })
    setFlash(it.name); setTimeout(() => setFlash(''), 1600)
    navigator.vibrate?.(10)
  }
  const quickAdd = (it: Item) => (it.variants || !settings.ordering ? setOpen(it) : addLine(it, 0, 1))
  const send = () => {
    if (!cart.length) return
    orders.add({ num: Math.max(0, ...orders.items.map((o) => o.num)) + 1, table, lines: cart, total, status: 'nouvelle', at: Date.now(), mine: true })
    setCart([]); setSheet('suivi')
  }
  const call = (kind: Call['kind']) => { calls.add({ table, kind, at: Date.now(), done: false }); setFlash(kind === 'serveur' ? 'Un serveur arrive' : 'L’addition arrive'); setTimeout(() => setFlash(''), 2200) }

  const row = (it: Item) => <ItemRow key={it.id} it={it} hh={hh} settings={settings} onOpen={() => setOpen(it)} onAdd={() => quickAdd(it)} inCart={cart.filter((l) => l.itemId === it.id).reduce((s, l) => s + l.qty, 0)} />

  return (
    <div className="night min-h-full pb-32">
      <div className="mx-auto max-w-[560px]">
        {/* En-tête */}
        <header className="relative overflow-hidden px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-6">
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(90% 70% at 85% -10%, rgba(227,207,164,.20), transparent 60%), radial-gradient(70% 60% at -10% 20%, rgba(190,110,70,.14), transparent 60%)' }} />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Logo size={44} />
              <div>
                <p className="font-display text-[22px] leading-none font-semibold tracking-wide">Ākāzha</p>
                <p className="mt-1 text-[10px] tracking-[0.28em] text-muted uppercase">Tapas & drinks</p>
              </div>
            </div>
            <span className="rounded-full border border-line bg-surface/70 px-3 py-1.5 text-xs font-medium backdrop-blur">Table {table}</span>
          </div>
          <h1 className="relative mt-8 font-display text-[34px] leading-[1.08] font-medium">
            {new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir'}, <em className="text-accent">installez-vous.</em>
          </h1>
          <p className="relative mt-2 text-[15px] text-muted">{settings.ordering ? 'Choisissez, commandez depuis votre table, on vous l’apporte.' : 'Toute la carte, dans votre main.'}</p>
          <div className="relative mt-5 flex flex-wrap gap-2">
            {hh && <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink"><Clock size={13} /> Happy hour : −{settings.hhPct} % en ce moment</span>}
            {!hh && settings.hhOn && <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted"><Clock size={13} /> Happy hour du mardi au vendredi, {settings.hhFrom} h – {settings.hhTo} h</span>}
            {settings.announce && <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted"><Sparkles size={13} className="text-accent" /> {settings.announce}</span>}
          </div>
          <button data-guide onClick={() => setSheet('guide')} className="relative mt-6 flex w-full items-center gap-4 rounded-[20px] border border-accent/30 bg-accent-soft p-4 text-left transition active:scale-[0.98]">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink"><Sparkles size={20} /></span>
            <span className="flex-1">
              <span className="block font-display text-[19px] leading-tight font-medium">Vous hésitez ?</span>
              <span className="block text-[13px] text-muted">Trois questions, et on vous trouve le verre idéal</span>
            </span>
            <ChevronRight size={20} className="text-accent" />
          </button>
        </header>

        {/* Incontournables */}
        {stars.length > 0 && !q && (
          <section className="mb-2">
            <h2 className="px-5 text-[11px] font-semibold tracking-[0.2em] text-muted uppercase">Les incontournables</h2>
            <div className="no-scrollbar mt-3 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
              {stars.map((it, i) => (
                <button key={it.id} onClick={() => setOpen(it)} className="relative flex h-[176px] w-[148px] shrink-0 snap-start flex-col justify-end overflow-hidden rounded-[20px] p-3.5 text-left transition active:scale-[0.97]" style={{ background: tile(i) }}>
                  <svg aria-hidden viewBox="0 0 100 100" className="absolute -top-3 -right-5 h-28 w-28 opacity-25">{[18, 30, 42, 54].map((r) => <circle key={r} cx="60" cy="40" r={r} fill="none" stroke="#fff" strokeWidth="0.8" />)}</svg>
                  <Star size={14} className="absolute top-3.5 left-3.5 text-white/80" fill="currentColor" strokeWidth={0} />
                  <span className="font-display text-[17px] leading-tight font-medium text-white">{it.name}</span>
                  <span className="mt-1.5 text-[13px] font-medium text-white/75">{it.variants ? 'dès ' : ''}{euro(fromPrice(it))}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Barre collante : recherche, boire / manger, catégories */}
        <div className="sticky top-0 z-20 border-b border-line bg-bg/92 pt-3 backdrop-blur-xl">
          <div className="flex gap-2 px-5">
            <label className="relative flex-1">
              <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-faint" />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher un cocktail, un plat…" className="h-11 w-full rounded-full border border-line bg-surface pr-4 pl-10 text-[15px] text-ink outline-none placeholder:text-faint focus:border-accent" />
            </label>
            {!q && (
              <div className="flex rounded-full border border-line bg-surface p-1 text-[13px] font-medium">
                {(['boire', 'manger'] as const).map((g) => (
                  <button key={g} data-group={g} onClick={() => { setGroup(g); setTimeout(() => jump(categories.find((c) => c.group === g)!.id), 30) }} className={cx('rounded-full px-3.5 transition', group === g ? 'bg-accent text-accent-ink' : 'text-muted')}>{g === 'boire' ? 'Boire' : 'Manger'}</button>
                ))}
              </div>
            )}
          </div>
          {!q ? (
            <div ref={chips} className="no-scrollbar mt-2.5 flex gap-1 overflow-x-auto px-4 pb-2.5">
              {cats.map((c) => (
                <button key={c.id} data-chip={c.id} onClick={() => jump(c.id)} className={cx('rounded-full px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition', active === c.id ? 'bg-ink text-bg' : 'text-muted')}>{c.name}</button>
              ))}
            </div>
          ) : <div className="h-3" />}
        </div>

        {/* Carte */}
        <main className="px-5">
          {q ? (
            <section className="pt-5">
              <p className="mb-1 text-[13px] text-muted">{results.length} résultat{results.length > 1 ? 's' : ''}</p>
              {results.map(row)}
              {results.length === 0 && <p className="py-14 text-center text-muted">Rien trouvé pour « {q} ». Essayez un autre mot.</p>}
            </section>
          ) : cats.map((c) => (
            <section key={c.id} id={'cat-' + c.id} className="pt-8">
              <h2 className="font-display text-[28px] leading-none font-medium">{c.name}</h2>
              {c.note && <p className="mt-1.5 text-[13px] text-muted">{c.note}</p>}
              <div className="mt-2">{byCat(c.id).map(row)}</div>
            </section>
          ))}
        </main>

        <footer className="mt-14 px-5 text-center text-xs leading-relaxed text-faint">
          <Logo size={34} className="mx-auto mb-3 opacity-60" />
          <p>1 rue Antoine de Lavoisier, Plaisance-du-Touch</p>
          <p>Mardi et mercredi 17 h – 00 h · jeudi 17 h – 1 h · vendredi 17 h – 2 h · samedi 18 h – 2 h</p>
          <p className="mt-2">Prix nets en euros, service compris. L’abus d’alcool est dangereux pour la santé.</p>
          <a href="#/demo" className="mt-5 inline-block rounded-full border border-line px-4 py-2 text-muted">Maquette de démonstration · voir le côté patron</a>
        </footer>
      </div>

      {/* Barre du bas */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-[528px] flex-col items-center gap-2">
          {flash && <span className="animate-in rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-bg shadow-pop"><Check size={14} className="mr-1.5 inline" strokeWidth={3} />{flash.length > 34 ? flash.slice(0, 32) + '…' : flash}{flash.includes('arrive') ? '' : ' ajouté'}</span>}
          {mine.some((o) => o.status !== 'servie') && sheet !== 'suivi' && (
            <button onClick={() => setSheet('suivi')} className="pointer-events-auto flex w-full items-center gap-3 rounded-full border border-line bg-surface px-4 py-3 text-left text-sm shadow-pop">
              <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" /></span>
              <span className="flex-1 font-medium">Commande {STEPS.find((s) => s[0] === mine.find((o) => o.status !== 'servie')!.status)![1].toLowerCase()}</span>
              <span className="text-muted">Suivre</span>
            </button>
          )}
          {settings.ordering && count > 0 && (
            <button data-cart onClick={() => setSheet('cart')} className="pointer-events-auto flex h-14 w-full animate-in items-center gap-3 rounded-full bg-accent px-5 text-accent-ink shadow-pop transition active:scale-[0.98]">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-accent-ink/15 px-2 text-sm font-bold">{count}</span>
              <span className="flex-1 text-left text-[15px] font-semibold">Voir ma commande</span>
              <span className="tnum text-[15px] font-semibold">{euro(total)}</span>
            </button>
          )}
        </div>
      </div>

      {open && <ItemSheet it={open} hh={hh} settings={settings} onClose={() => setOpen(null)} onAdd={(v, qty, note) => { addLine(open, v, qty, note); setOpen(null) }} />}

      {sheet === 'cart' && (
        <Sheet title="Ma commande" sub={`Table ${table}`} onClose={() => setSheet(null)}
          footer={<>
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
                  <p className="text-[13px] text-muted">{[l.variant, l.note].filter(Boolean).join(' · ') || euro(l.unit)}</p>
                </div>
                <Qty value={l.qty} onChange={(n) => setCart((c) => (n <= 0 ? c.filter((_, k) => k !== i) : c.map((x, k) => (k === i ? { ...x, qty: n } : x))))} />
                <span className="tnum w-16 text-right font-medium">{euro(l.qty * l.unit)}</span>
              </li>
            ))}
          </ul>
        </Sheet>
      )}

      {sheet === 'suivi' && (
        <Sheet title={mine.length ? `Commande n° ${mine[0].num}` : 'Suivi'} sub={`Table ${table}`} onClose={() => setSheet(null)}
          footer={<div className="grid grid-cols-2 gap-2">
            <button data-call="serveur" onClick={() => call('serveur')} className="flex h-12 items-center justify-center gap-2 rounded-full border border-line text-sm font-medium active:scale-[0.97]"><Bell size={16} /> Appeler un serveur</button>
            <button data-call="addition" onClick={() => call('addition')} className="flex h-12 items-center justify-center gap-2 rounded-full border border-line text-sm font-medium active:scale-[0.97]"><Receipt size={16} /> Demander l’addition</button>
          </div>}>
          {mine[0] && <Track order={mine[0]} />}
          <button onClick={() => setSheet(null)} className="mt-6 h-12 w-full rounded-full bg-accent-soft text-sm font-semibold text-accent">Commander autre chose</button>
        </Sheet>
      )}

      {sheet === 'guide' && <Guide menu={menu.items} hh={hh} settings={settings} onClose={() => setSheet(null)} onPick={(it) => { setSheet(null); setOpen(it) }} />}
    </div>
  )
}

const tile = (i: number) => { const h = [45, 20, 350, 150, 75, 300][i % 6]; return `linear-gradient(165deg, oklch(0.46 0.1 ${h}), oklch(0.24 0.06 ${h}))` }

function ItemRow({ it, hh, settings, onOpen, onAdd, inCart }: { it: Item; hh: boolean; settings: Settings; onOpen: () => void; onAdd: () => void; inCart: number }) {
  const promo = hh && (it.hh === 'all' || it.hh === 'pinte')
  return (
    <div data-item={it.id} className={cx('flex items-start gap-3 border-b border-line/70 py-4 last:border-0', !it.available && 'opacity-45')}>
      <button onClick={onOpen} disabled={!it.available} className="min-w-0 flex-1 text-left">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[16.5px] leading-snug font-medium">{it.name}</span>
          {it.star && it.available && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-semibold tracking-wide text-accent uppercase">Coup de cœur</span>}
          {!it.available && <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase">Victime de son succès</span>}
        </span>
        {it.desc && <span className="mt-1 block text-[13.5px] leading-snug text-muted">{it.desc}</span>}
        <span className="tnum mt-1.5 block text-[14px]">
          {it.variants ? it.variants.map((v, i) => <span key={v.label} className="mr-3 whitespace-nowrap"><span className="text-faint">{v.label}</span> <b className="font-semibold">{euro(priceOf(it, i, settings, hh))}</b></span>)
            : promo ? <><b className="font-semibold text-accent">{euro(priceOf(it, 0, settings, hh))}</b> <s className="ml-1 text-faint">{euro(it.price ?? 0)}</s></> : <b className="font-semibold">{euro(it.price ?? 0)}</b>}
        </span>
      </button>
      {settings.ordering && it.available && (
        <button aria-label={`Ajouter ${it.name}`} onClick={onAdd} className={cx('mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition active:scale-90', inCart ? 'border-accent bg-accent font-bold text-accent-ink' : 'border-line text-accent')}>
          {inCart ? <span className="tnum text-sm">{inCart}</span> : <Plus size={18} />}
        </button>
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

function ItemSheet({ it, hh, settings, onClose, onAdd }: { it: Item; hh: boolean; settings: Settings; onClose: () => void; onAdd: (v: number, qty: number, note?: string) => void }) {
  const [v, setV] = useState(0)
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const unit = priceOf(it, v, settings, hh)
  const cat = categories.find((c) => c.id === it.cat)
  return (
    <Sheet title={it.name} sub={cat?.name} onClose={onClose}
      footer={settings.ordering ? (
        <div className="flex items-center gap-3">
          <Qty value={qty} onChange={(n) => setQty(Math.max(1, n))} />
          <button data-add onClick={() => onAdd(v, qty, note.trim())} className="tnum h-14 flex-1 rounded-full bg-accent text-base font-semibold text-accent-ink transition active:scale-[0.98]">Ajouter · {euro(unit * qty)}</button>
        </div>
      ) : undefined}>
      {it.desc && <p className="text-[15px] leading-relaxed text-muted">{it.desc}</p>}
      {hh && hhEligible(it, v) && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-ink"><Clock size={12} /> Happy hour : −{settings.hhPct} %</p>}
      {it.variants ? (
        <div className="mt-4 space-y-2">
          {it.variants.map((x, i) => (
            <button key={x.label} data-variant={i} onClick={() => setV(i)} className={cx('flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition', v === i ? 'border-accent bg-accent-soft' : 'border-line')}>
              <span className="flex items-center gap-3"><span className={cx('flex h-5 w-5 items-center justify-center rounded-full border', v === i ? 'border-accent bg-accent text-accent-ink' : 'border-faint')}>{v === i && <Check size={12} strokeWidth={3} />}</span>{x.label}</span>
              <span className="tnum font-semibold">{euro(priceOf(it, i, settings, hh))}{hh && hhEligible(it, i) && <s className="ml-2 font-normal text-faint">{euro(x.price)}</s>}</span>
            </button>
          ))}
        </div>
      ) : <p className="tnum mt-4 font-display text-[30px] font-medium">{euro(unit)}{unit !== (it.price ?? 0) && <s className="ml-2 text-lg text-faint">{euro(it.price ?? 0)}</s>}</p>}
      {settings.ordering && <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Une précision ? (sans glaçons, allergie…)" className="mt-4 h-12 w-full rounded-2xl border border-line bg-bg px-4 text-[15px] outline-none placeholder:text-faint focus:border-accent" />}
    </Sheet>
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

function Guide({ menu, hh, settings, onClose, onPick }: { menu: Item[]; hh: boolean; settings: Settings; onClose: () => void; onPick: (it: Item) => void }) {
  const [a, setA] = useState<string[]>([])
  const step = a.length
  const pick = (v: string) => setA([...a, v])
  const find = (ids: string[]) => ids.map((id) => menu.find((i) => i.id === id)).filter((i): i is Item => !!i && i.available)
  const Choice = ({ id, label, sub }: { id: string; label: string; sub?: string }) => (
    <button data-choice={id} onClick={() => pick(id)} className="flex w-full items-center justify-between rounded-2xl border border-line px-4 py-4 text-left transition active:scale-[0.98] active:border-accent">
      <span><span className="block text-[16px] font-medium">{label}</span>{sub && <span className="block text-[13px] text-muted">{sub}</span>}</span><ChevronRight size={18} className="text-faint" />
    </button>
  )
  const drinks = step === 3 ? find(guide.drinks[a[0]][a[1]]) : []
  const food = step === 3 ? find(guide.food[a[2]]) : []
  const Result = ({ it }: { it: Item }) => (
    <button data-result={it.id} onClick={() => onPick(it)} className="flex w-full items-center gap-3 rounded-2xl border border-line p-4 text-left transition active:scale-[0.98]">
      <span className="min-w-0 flex-1"><span className="block font-medium">{it.name}</span>{it.desc && <span className="line-clamp-2 text-[13px] text-muted">{it.desc}</span>}</span>
      <span className="tnum shrink-0 font-semibold text-accent">{it.variants ? 'dès ' : ''}{euro(priceOf(it, 0, settings, hh && !it.variants))}</span>
    </button>
  )
  return (
    <Sheet onClose={onClose} sub={step < 3 ? `Question ${step + 1} sur 3` : 'Notre sélection pour vous'}
      title={step === 0 ? 'Envie de quoi ?' : step === 1 ? 'Plutôt…' : step === 2 ? 'Un petit creux ?' : 'On vous conseille'}>
      {step > 0 && <button onClick={() => setA(a.slice(0, -1))} className="mb-3 flex items-center gap-1.5 text-[13px] text-muted"><ArrowLeft size={14} /> Revenir</button>}
      <div className="mb-4 flex gap-1.5">{[0, 1, 2].map((i) => <span key={i} className={cx('h-1 flex-1 rounded-full transition-colors', i < step ? 'bg-accent' : 'bg-line')} />)}</div>
      <div key={step} className="animate-in space-y-2">
        {step === 0 && guide.q1.map((c) => <Choice key={c.id} {...c} />)}
        {step === 1 && guide.q2[a[0]].map(([id, label]) => <Choice key={id} id={id} label={label} />)}
        {step === 2 && guide.q3.map(([id, label]) => <Choice key={id} id={id} label={label} />)}
        {step === 3 && <>
          <p className="pt-1 text-[11px] font-semibold tracking-[0.2em] text-muted uppercase">À boire</p>
          {drinks.map((it) => <Result key={it.id} it={it} />)}
          {drinks.length === 0 && <p className="py-4 text-sm text-muted">Plus rien de disponible dans cette famille ce soir, demandez conseil à l’équipe.</p>}
          {food.length > 0 && <p className="pt-4 text-[11px] font-semibold tracking-[0.2em] text-muted uppercase">Et pour accompagner</p>}
          {food.map((it) => <Result key={it.id} it={it} />)}
          <button onClick={() => setA([])} className="mt-3 h-12 w-full rounded-full border border-line text-sm font-medium text-muted">Recommencer</button>
        </>}
      </div>
    </Sheet>
  )
}
void uid
