// Côté patron : service en direct, carte modifiable en un geste, chiffres, réglages.
import { useEffect, useMemo, useState } from 'react'
import { Bell, BellRing, ChefHat, Check, Clock, Euro, Eye, Plus, Receipt, Settings as Cog, ShoppingBag, Star, TrendingUp, Trash2, UtensilsCrossed, X } from 'lucide-react'
import { AppShell, BarList, Badge, Button, Card, CardTitle, confirm, cx, Field, Input, Kpi, KpiGrid, Modal, normalize, PageHeader, SearchInput, Segmented, Select, Textarea, toast, Toggle, useCollection, usePersistent, type NavItem } from '../kit'
import { categories, defaultSettings, euro, fromPrice, happyNow, items as seedItems, seedCalls, seedOrders, type Call, type Item, type Order, type Settings, type Variant } from '../data'
import { Qr } from './brand'

const seeClient = <Button icon={Eye} onClick={() => { location.hash = '#/' }}>Voir la carte client</Button>
const minutes = (at: number) => { const m = Math.max(0, Math.round((Date.now() - at) / 60000)); return m < 1 ? 'à l’instant' : `il y a ${m} min` }

export default function Admin({ page }: { page: string }) {
  const orders = useCollection<Order>('orders', seedOrders)
  const calls = useCollection<Call>('calls', seedCalls)
  const waiting = orders.items.filter((o) => o.status === 'nouvelle').length + calls.items.filter((c) => !c.done).length
  const nav: NavItem[] = [
    { id: 'admin', label: 'Service', icon: BellRing, badge: waiting },
    { id: 'admin-carte', label: 'Carte', icon: UtensilsCrossed },
    { id: 'admin-chiffres', label: 'Chiffres', icon: TrendingUp },
    { id: 'admin-reglages', label: 'Réglages', icon: Cog },
  ]
  return (
    <AppShell nav={nav} current={page} icon={ChefHat} userRole="Patron · démonstration">
      {page === 'admin' && <Service />}
      {page === 'admin-carte' && <Carte />}
      {page === 'admin-chiffres' && <Chiffres />}
      {page === 'admin-reglages' && <Reglages />}
    </AppShell>
  )
}

/* ---------- Service ---------- */
const NEXT: Record<Order['status'], [Order['status'] | null, string]> = { nouvelle: ['preparation', 'Lancer la préparation'], preparation: ['servie', 'Marquer comme servie'], servie: [null, ''] }
function Service() {
  const orders = useCollection<Order>('orders', seedOrders)
  const calls = useCollection<Call>('calls', seedCalls)
  const [tab, setTab] = useState<Order['status']>('nouvelle')
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 15000); return () => clearInterval(t) }, [])
  const n = (s: Order['status']) => orders.items.filter((o) => o.status === s).length
  const list = orders.items.filter((o) => o.status === tab).sort((a, b) => (tab === 'servie' ? b.at - a.at : a.at - b.at))
  const open = calls.items.filter((c) => !c.done)
  return (
    <>
      <PageHeader title="Service" sub="Les commandes des tables arrivent ici, la plus ancienne en premier" actions={seeClient} />
      {open.length > 0 && (
        <div className="mb-4 space-y-2">
          {open.map((c) => (
            <div key={c.id} data-call className="flex items-center gap-3 rounded-card border border-warn/30 bg-warn-soft p-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-warn text-white">{c.kind === 'addition' ? <Receipt size={18} /> : <Bell size={18} />}</span>
              <span className="min-w-0 flex-1"><span className="block font-semibold">Table {c.table} — {c.kind === 'addition' ? 'demande l’addition' : 'appelle un serveur'}</span><span className="block text-[13px] text-muted">{minutes(c.at)}</span></span>
              <Button size="sm" icon={Check} onClick={() => { calls.update(c.id, { done: true }); toast(`Table ${c.table} : c’est fait`) }}>Fait</Button>
            </div>
          ))}
        </div>
      )}
      <Segmented value={tab} onChange={setTab} className="mb-4" options={[
        { value: 'nouvelle', label: `Nouvelles · ${n('nouvelle')}` }, { value: 'preparation', label: `En préparation · ${n('preparation')}` }, { value: 'servie', label: `Servies · ${n('servie')}` },
      ]} />
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((o) => (
          <Card key={o.id} className={cx(o.status === 'nouvelle' && 'border-accent/40 ring-4 ring-accent/[0.06]')}>
            <div data-order={o.num} className="flex items-start justify-between gap-3">
              <div><p className="font-display text-[22px] leading-none font-semibold">Table {o.table}{o.who && <span className="text-accent"> · {o.who}</span>}</p><p className="mt-1.5 text-[13px] text-muted">Commande n° {o.num} · {minutes(o.at)}</p></div>
              <span className="tnum text-lg font-semibold">{euro(o.total)}</span>
            </div>
            <ul className="mt-4 space-y-1.5 text-[15px]">
              {o.lines.map((l, i) => <li key={i} className="flex gap-2.5"><b className="tnum w-7 shrink-0 font-semibold text-accent">{l.qty}×</b><span>{l.name}{l.variant && <span className="text-muted"> · {l.variant}</span>}{l.note && <span className="mt-0.5 block text-[13px] font-medium text-warn">« {l.note} »</span>}</span></li>)}
            </ul>
            {NEXT[o.status][0] && <Button variant="primary" block className="mt-4 h-11" onClick={() => { orders.update(o.id, { status: NEXT[o.status][0]! }); toast(`Table ${o.table} : ${NEXT[o.status][0] === 'servie' ? 'servie' : 'en préparation'}`) }}>{NEXT[o.status][1]}</Button>}
          </Card>
        ))}
        {list.length === 0 && <Card className="py-12 text-center text-muted md:col-span-2 xl:col-span-3">{tab === 'nouvelle' ? 'Aucune nouvelle commande. Passez-en une depuis la carte client pour la voir arriver ici.' : 'Rien ici pour le moment.'}</Card>}
      </div>
    </>
  )
}

/* ---------- Carte ---------- */
function Carte() {
  const menu = useCollection<Item>('items', seedItems)
  const [group, setGroup] = useState<'boire' | 'manger'>('boire')
  const [cat, setCat] = useState('cocktails')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<Item | null>(null)
  const cats = categories.filter((c) => c.group === group)
  const off = menu.items.filter((i) => !i.available).length
  const list = useMemo(() => { const n = normalize(q.trim()); return n ? menu.items.filter((i) => normalize(i.name).includes(n)) : menu.items.filter((i) => i.cat === cat) }, [q, cat, menu.items])
  const blank = (): Item => ({ id: '', cat, name: '', desc: '', price: 10, available: true })
  return (
    <>
      <PageHeader title="Carte" sub={`${menu.items.length} articles · ${off} en rupture · chaque changement est visible aussitôt par les clients`}
        actions={<>{seeClient}<Button variant="primary" icon={Plus} onClick={() => setEdit(blank())}>Ajouter</Button></>} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchInput value={q} onChange={setQ} placeholder="Chercher un article…" className="min-w-[180px] flex-1 sm:max-w-xs" />
        {!q && <Segmented value={group} onChange={(g) => { setGroup(g); setCat(categories.find((c) => c.group === g)!.id) }} options={[{ value: 'boire', label: 'À boire' }, { value: 'manger', label: 'À manger' }]} />}
      </div>
      {!q && (
        <div className="no-scrollbar -mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {cats.map((c) => { const k = menu.items.filter((i) => i.cat === c.id && !i.available).length; return (
            <button key={c.id} onClick={() => setCat(c.id)} className={cx('rounded-full border px-3.5 py-1.5 text-[13px] font-medium whitespace-nowrap transition', cat === c.id ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface text-muted')}>{c.name}{k > 0 && <span className="ml-1.5 opacity-70">· {k} coupé{k > 1 ? 's' : ''}</span>}</button>
          ) })}
        </div>
      )}
      <Card pad={false} className="divide-y divide-line/70 overflow-hidden">
        {list.map((it) => (
          <div key={it.id} data-row={it.id} className="flex items-center gap-3 px-4 py-3">
            <button onClick={() => setEdit(it)} className="min-w-0 flex-1 text-left">
              <span className={cx('flex items-center gap-1.5 font-medium', !it.available && 'text-faint line-through')}>{it.star && <Star size={13} className="shrink-0 text-warn" fill="currentColor" strokeWidth={0} />}<span className="truncate">{it.name}</span></span>
              <span className="block truncate text-[13px] text-muted">{it.variants ? it.variants.map((v) => `${v.label} ${euro(v.price)}`).join(' · ') : it.desc || 'Toucher pour modifier'}</span>
            </button>
            {!it.variants && <PriceCell value={it.price ?? 0} onChange={(price) => { menu.update(it.id, { price }); toast(`${it.name} : ${euro(price)}`) }} />}
            <Toggle checked={it.available} onChange={(available) => { menu.update(it.id, { available }); toast(available ? `${it.name} de retour à la carte` : `${it.name} retiré de la carte`, available ? 'ok' : 'warn') }} />
          </div>
        ))}
        {list.length === 0 && <p className="py-10 text-center text-muted">Aucun article ici.</p>}
      </Card>
      <p className="mt-3 text-[13px] text-muted">Touchez un prix pour le changer. L’interrupteur retire ou remet l’article à la carte. Touchez un nom pour tout modifier.</p>
      {edit && <Editor item={edit} onClose={() => setEdit(null)}
        onSave={(it) => { if (it.id) { menu.set((p) => p.map((x) => (x.id === it.id ? it : x))); toast('Article mis à jour') } else { menu.set((p) => [...p, { ...it, id: `n-${Date.now()}` }]); setCat(it.cat); toast('Article ajouté à la carte') } setEdit(null) }}
        onDelete={edit.id ? async () => { if (await confirm({ title: `Supprimer « ${edit.name} » ?`, text: 'L’article disparaît de la carte. Pour une simple rupture, utilisez plutôt l’interrupteur.', danger: true, confirm: 'Supprimer' })) { menu.remove(edit.id); setEdit(null); toast('Article supprimé') } } : undefined} />}
    </>
  )
}

/** Prix modifiable sur place. */
function PriceCell({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [v, setV] = useState<string | null>(null)
  const commit = () => { if (v == null) return; const n = Number(v.replace(',', '.')); if (n > 0 && n !== value) onChange(Math.round(n * 100) / 100); setV(null) }
  return (
    <span className="flex h-9 shrink-0 items-center rounded-ctl border border-line bg-bg pr-2 focus-within:border-accent focus-within:bg-surface">
      <input data-price inputMode="decimal" aria-label="Prix" value={v ?? String(value).replace('.', ',')} onFocus={(e) => { setV(String(value).replace('.', ',')); e.target.select() }} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        className="tnum w-14 bg-transparent px-2 text-right text-sm font-semibold outline-none" />
      <span className="text-sm text-muted">€</span>
    </span>
  )
}

function Editor({ item, onSave, onClose, onDelete }: { item: Item; onSave: (it: Item) => void; onClose: () => void; onDelete?: () => void }) {
  const [it, setIt] = useState<Item>(item)
  const [price, setPrice] = useState(String(item.price ?? '').replace('.', ','))
  const [vars, setVars] = useState<{ label: string; price: string }[]>(() => (item.variants ?? []).map((v) => ({ label: v.label, price: String(v.price).replace('.', ',') })))
  const num = (s: string) => Math.round(Number(s.replace(',', '.')) * 100) / 100 || 0
  const save = () => {
    if (!it.name.trim()) return toast('Donnez un nom à l’article', 'warn')
    const variants: Variant[] = vars.filter((v) => v.label.trim()).map((v) => ({ label: v.label.trim(), price: num(v.price) }))
    onSave({ ...it, name: it.name.trim(), price: variants.length ? undefined : num(price), variants: variants.length ? variants : undefined })
  }
  return (
    <Modal title={item.id ? 'Modifier l’article' : 'Nouvel article'} onClose={onClose}
      footer={<>{onDelete && <Button variant="ghost" icon={Trash2} className="mr-auto text-danger" onClick={onDelete}>Supprimer</Button>}<Button onClick={onClose}>Annuler</Button><Button variant="primary" onClick={save}>Enregistrer</Button></>}>
      <div className="space-y-4">
        <Field label="Nom"><Input name="name" value={it.name} onChange={(e) => setIt({ ...it, name: e.target.value })} placeholder="Ex. Spritz maison" /></Field>
        <Field label="Description"><Textarea rows={2} value={it.desc ?? ''} onChange={(e) => setIt({ ...it, desc: e.target.value })} placeholder="Ingrédients, précision…" /></Field>
        <Field label="Rubrique"><Select value={it.cat} onChange={(e) => setIt({ ...it, cat: e.target.value })}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
        {vars.length === 0 ? (
          <Field label="Prix"><span className="relative block"><Input name="price" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className="pr-9" /><span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-faint">€</span></span></Field>
        ) : (
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-ink/80">Formats et prix</span>
            <div className="space-y-2">
              {vars.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input value={v.label} onChange={(e) => setVars(vars.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} placeholder="Format" />
                  <span className="relative block w-28 shrink-0"><Input inputMode="decimal" value={v.price} onChange={(e) => setVars(vars.map((x, k) => (k === i ? { ...x, price: e.target.value } : x)))} className="pr-8 text-right" /><span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-faint">€</span></span>
                  <button aria-label="Retirer ce format" onClick={() => setVars(vars.filter((_, k) => k !== i))} className="flex h-9 w-9 shrink-0 items-center justify-center text-muted"><X size={16} /></button>
                </div>
              ))}
            </div>
          </div>
        )}
        <button onClick={() => setVars([...vars, { label: vars.length ? '' : 'Verre', price: vars.length ? '' : price }])} className="text-[13px] font-medium text-accent">+ Ajouter un format (verre, pinte, bouteille…)</button>
        <div className="flex flex-col gap-3 rounded-ctl bg-bg p-3.5">
          <Toggle checked={!!it.star} onChange={(star) => setIt({ ...it, star })} label="Coup de cœur (mis en avant en haut de la carte)" />
          <Toggle checked={!!it.hh} onChange={(on) => setIt({ ...it, hh: on ? (it.cat === 'bieres' ? 'pinte' : 'all') : undefined })} label="Concerné par l’happy hour" />
          <Toggle checked={it.available} onChange={(available) => setIt({ ...it, available })} label="Disponible ce soir" />
        </div>
      </div>
    </Modal>
  )
}

/* ---------- Chiffres ---------- */
function Chiffres() {
  const orders = useCollection<Order>('orders', seedOrders)
  const total = orders.items.reduce((s, o) => s + o.total, 0)
  const top = useMemo(() => {
    const m = new Map<string, number>()
    for (const o of orders.items) for (const l of o.lines) m.set(l.name, (m.get(l.name) ?? 0) + l.qty)
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([label, value]) => ({ label, value }))
  }, [orders.items])
  const byGroup = useMemo(() => {
    const m: Record<string, number> = {}
    for (const o of orders.items) for (const l of o.lines) { const c = categories.find((c) => c.id === l.itemId.replace(/-\d+$/, '')); const k = c ? (c.group === 'manger' ? c.name : ['cocktails', 'creations', 'virgins'].includes(c.id) ? 'Cocktails' : c.id === 'bieres' ? 'Bières' : 'Vins et autres') : 'Autres'; m[k] = (m[k] ?? 0) + l.qty * l.unit }
    return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))
  }, [orders.items])
  return (
    <>
      <PageHeader title="Chiffres" sub="La soirée en cours, calculée sur les commandes passées depuis les tables" actions={seeClient} />
      <KpiGrid>
        <Kpi label="Commandé ce soir" value={euro(Math.round(total * 100) / 100)} icon={Euro} />
        <Kpi label="Commandes" value={orders.items.length} icon={ShoppingBag} />
        <Kpi label="Panier moyen" value={euro(Math.round(total / Math.max(1, orders.items.length)))} icon={TrendingUp} />
        <Kpi label="Tables servies" value={new Set(orders.items.filter((o) => o.status === 'servie').map((o) => o.table)).size} icon={Check} />
      </KpiGrid>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card><CardTitle sub="En quantité">Ce qui part le mieux</CardTitle><BarList data={top} format={(n) => `${n}`} /></Card>
        <Card><CardTitle sub="En euros">Par famille</CardTitle><BarList data={byGroup} format={(n) => euro(Math.round(n))} /></Card>
      </div>
    </>
  )
}

/* ---------- Réglages ---------- */
function Reglages() {
  const [s, setS] = usePersistent<Settings>('settings', defaultSettings)
  const [zoom, setZoom] = useState<number | null>(null)
  const up = (p: Partial<Settings>) => setS((x) => ({ ...x, ...p }))
  const base = location.origin + '/'
  const live = happyNow(s)
  return (
    <>
      <PageHeader title="Réglages" sub="Tout s’applique immédiatement sur la carte des clients" actions={seeClient} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle sub="Affiché en haut de la carte">Annonce du moment</CardTitle>
          <Input name="announce" value={s.announce} onChange={(e) => up({ announce: e.target.value })} placeholder="Ex. DJ set ce soir à partir de 22 h" />
          <p className="mt-2 text-[13px] text-muted">Laissez vide pour ne rien afficher.</p>
          <div className="mt-5 border-t border-line pt-4"><Toggle checked={s.ordering} onChange={(ordering) => up({ ordering })} label="Commande depuis la table" /><p className="mt-2 text-[13px] text-muted">Désactivé, la carte reste consultable mais sans panier ni commande.</p></div>
        </Card>
        <Card>
          <CardTitle sub={`Pintes, cocktails création et virgin cocktails · du mardi au vendredi`} action={live ? <Badge tone="ok" dot>En cours</Badge> : <Badge>Inactif</Badge>}>Happy hour</CardTitle>
          <Toggle checked={s.hhOn} onChange={(hhOn) => up({ hhOn })} label="Happy hour activé" />
          <div className="mt-4 grid grid-cols-3 gap-3">
            <Field label="Remise"><span className="relative block"><Input inputMode="numeric" value={s.hhPct} onChange={(e) => up({ hhPct: Math.min(90, Number(e.target.value.replace(/\D/g, '')) || 0) })} className="pr-8" /><span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-faint">%</span></span></Field>
            <Field label="De"><Select value={s.hhFrom} onChange={(e) => up({ hhFrom: Number(e.target.value) })}>{[15, 16, 17, 18, 19, 20].map((h) => <option key={h} value={h}>{h} h</option>)}</Select></Field>
            <Field label="À"><Select value={s.hhTo} onChange={(e) => up({ hhTo: Number(e.target.value) })}>{[18, 19, 20, 21, 22].map((h) => <option key={h} value={h}>{h} h</option>)}</Select></Field>
          </div>
          <div className="mt-4 rounded-ctl bg-bg p-3.5"><Toggle checked={s.hhForce} onChange={(hhForce) => up({ hhForce })} label="Lancer l’happy hour maintenant" /><p className="mt-2 flex items-center gap-1.5 text-[13px] text-muted"><Clock size={13} /> Pour une soirée spéciale, ou pour voir l’effet tout de suite sur la carte.</p></div>
        </Card>
        <Card className="lg:col-span-2">
          <CardTitle sub="Un QR code par table : la commande arrive avec le bon numéro" action={<Select value={s.tables} onChange={(e) => up({ tables: Number(e.target.value) })} className="w-28">{[6, 8, 10, 12, 14, 16, 20, 24, 30].map((n) => <option key={n} value={n}>{n} tables</option>)}</Select>}>QR codes des tables</CardTitle>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
            {Array.from({ length: s.tables }, (_, i) => i + 1).map((t) => (
              <button key={t} onClick={() => setZoom(t)} className="flex flex-col items-center gap-1.5 rounded-ctl border border-line bg-bg p-2.5 transition active:scale-95"><Qr value={`${base}?table=${t}`} size={72} /><span className="text-xs font-medium">Table {t}</span></button>
            ))}
          </div>
        </Card>
      </div>
      {zoom != null && (
        <Modal title={`Table ${zoom}`} sub="À imprimer et poser sur la table" onClose={() => setZoom(null)} footer={<><Button onClick={() => window.open(`${base}?table=${zoom}`, '_blank')}>Ouvrir cette carte</Button><Button variant="primary" onClick={() => setZoom(null)}>Fermer</Button></>}>
          <div className="flex flex-col items-center py-2"><Qr value={`${base}?table=${zoom}`} size={240} /><p className="mt-3 text-center text-[13px] break-all text-muted">{base}?table={zoom}</p></div>
        </Modal>
      )}
    </>
  )
}
void fromPrice
