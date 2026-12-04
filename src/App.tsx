import { useEffect, useMemo, useState } from 'react'
import { BellRing, CalendarDays, CalendarPlus, Check, ChevronLeft, ChevronRight, Clock, Euro, Gauge, Heart, LayoutDashboard, Mail, MessageSquareText, Pencil, Phone, Plus, Scissors, Sparkles, Users, UserX } from 'lucide-react'
import {
  AppShell, AuthGate, Avatar, Badge, BarChart, BarList, Button, Card, CardTitle, confirm, cx, DataTable, dateFr, DetailRow, Donut, Drawer, EmptyState,
  FormModal, go, IconButton, Kpi, KpiGrid, money, PageHeader, parseDay, percent, Progress, relativeDay, Segmented, toast, useCollection, useRoute,
  type Column, type FieldDef, type NavItem, type Tone,
} from './kit'
import * as seed from './data'
import { CAPACITY, CLOSE, LUNCH, NEXT, OPEN, REF, SLOTS, stylists, toMin, toTime, weekDays } from './data'
import type { Appt, Client, Service, Status } from './data'

const ICON = Scissors
const STATUS: Record<Status, { label: string; tone: Tone }> = {
  prevu: { label: 'À confirmer', tone: 'warn' }, confirme: { label: 'Confirmé', tone: 'info' }, venue: { label: 'Venue', tone: 'ok' }, absente: { label: 'Absente', tone: 'danger' },
}
const DOW = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
const dayLabel = (d: string) => `${DOW[parseDay(d).getDay()]} ${parseDay(d).getDate()}`
const hours = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${String(min % 60).padStart(2, '0')}` : ''}`)
const hm = (t: string) => t.replace(':', ' h ')
const stylist = (id: string) => stylists.find((s) => s.id === id) ?? stylists[0]
const nowMin = () => new Date().getHours() * 60 + new Date().getMinutes()

/** Rendez-vous à préremplir quand on arrive sur le planning depuis une autre page. */
let prefill: Partial<Appt> | null = null
const book = (p: Partial<Appt>) => { prefill = p; go('planning') }

function useSalon() {
  const appts = useCollection<Appt>('appts', seed.appts)
  const clients = useCollection<Client>('clients', seed.clients)
  const services = useCollection<Service>('services', seed.services)
  const svc = (id: string) => services.get(id) ?? { id, name: 'Prestation', category: 'Coupe' as const, duration: 30, price: 0 }
  const cli = (id: string) => clients.get(id)?.name ?? 'Cliente'
  const active = (a: Appt) => a.status !== 'absente'
  const of = (date: string, stylistId?: string) => appts.items.filter((a) => a.date === date && (!stylistId || a.stylistId === stylistId)).sort((a, b) => a.time.localeCompare(b.time))
  const booked = (date: string, stylistId?: string) => of(date, stylistId).filter(active).reduce((s, a) => s + svc(a.serviceId).duration, 0)
  const fill = (dates: string[], stylistId?: string) => Math.round((dates.reduce((s, d) => s + booked(d, stylistId), 0) / (dates.length * CAPACITY * (stylistId ? 1 : stylists.length))) * 100)
  const revenue = (list: Appt[]) => list.filter(active).reduce((s, a) => s + svc(a.serviceId).price, 0)
  /** Créneaux libres d'une coiffeuse sur une journée (à partir d'une heure donnée). */
  const gaps = (date: string, stylistId: string, from = OPEN) => {
    const busy = of(date, stylistId).filter(active).map((a) => [toMin(a.time), toMin(a.time) + svc(a.serviceId).duration]).concat([[LUNCH[0], LUNCH[1]]]).sort((a, b) => a[0] - b[0])
    const out: { start: number; end: number }[] = []
    let t = Math.max(OPEN, Math.ceil(from / 30) * 30)
    for (const [s, e] of busy) { if (s - t >= 30) out.push({ start: t, end: s }); t = Math.max(t, e) }
    if (CLOSE - t >= 30) out.push({ start: t, end: CLOSE })
    return out
  }
  const toRemind = of(NEXT).filter((a) => a.status === 'prevu' && !a.reminded)
  return { appts, clients, services, svc, cli, of, booked, fill, revenue, gaps, toRemind, active }
}

export default function App() {
  return (
    <AuthGate icon={ICON} points={['Le planning des trois coiffeuses d’un coup d’œil', 'Rappels la veille, moins de rendez-vous oubliés', 'Ce que rapporte vraiment chaque prestation']}>
      <Main />
    </AuthGate>
  )
}

function Main() {
  const { page, param } = useRoute('accueil')
  const { toRemind } = useSalon()
  const nav: NavItem[] = [
    { id: 'accueil', label: 'Accueil', icon: LayoutDashboard },
    { id: 'planning', label: 'Planning', icon: CalendarDays },
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'prestations', label: 'Prestations', icon: Sparkles },
    { id: 'rappels', label: 'Rappels', icon: BellRing, badge: toRemind.length },
  ]
  return (
    <AppShell nav={nav} current={page} icon={ICON}>
      {page === 'accueil' && <Dashboard />}
      {page === 'planning' && <Planning />}
      {page === 'clientes' && <Clients openId={param} />}
      {page === 'prestations' && <Services />}
      {page === 'rappels' && <Reminders />}
    </AppShell>
  )
}

/* ---------- Accueil ---------- */
function Dashboard() {
  const s = useSalon()
  const week = weekDays()
  const today = s.of(REF)
  const isToday = REF === week.find((d) => d === REF) && parseDay(REF).getDay() === new Date().getDay()
  const from = isToday ? nowMin() : OPEN
  let gapDay = REF
  let gaps = stylists.flatMap((k) => s.gaps(REF, k.id, from).map((g) => ({ ...g, k })))
  if (!gaps.length) { gapDay = NEXT; gaps = stylists.flatMap((k) => s.gaps(NEXT, k.id).map((g) => ({ ...g, k }))) }
  gaps.sort((a, b) => b.end - b.start - (a.end - a.start))
  const freeToday = stylists.reduce((t, k) => t + s.gaps(REF, k.id, from).reduce((x, g) => x + g.end - g.start, 0), 0)
  const upcoming = today.filter((a) => s.active(a) && toMin(a.time) + s.svc(a.serviceId).duration > from).slice(0, 6)
  return (
    <>
      <PageHeader title="Bonjour Gaby" sub={`${dateFr(REF, 'long')} · ${today.filter(s.active).length} rendez-vous au salon`}
        actions={<Button variant="primary" icon={CalendarPlus} onClick={() => book({ date: REF })}>Rendez-vous</Button>} />
      <KpiGrid>
        <Kpi label="Recette du jour" value={money(s.revenue(today))} deltaLabel={`${today.filter(s.active).length} rendez-vous`} icon={Euro} onClick={() => go('prestations')} />
        <Kpi label="Remplissage de la semaine" value={percent(s.fill(week))} deltaLabel="des heures de fauteuil" icon={Gauge} onClick={() => go('planning')} />
        <Kpi label="Temps libre aujourd’hui" value={hours(freeToday)} deltaLabel="à proposer aux clientes" icon={Clock} onClick={() => go('planning')} />
        <Kpi label="Rappels à envoyer" value={s.toRemind.length} deltaLabel={`pour ${relativeDay(NEXT).toLowerCase()}`} icon={BellRing} onClick={() => go('rappels')} />
      </KpiGrid>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardTitle sub="Rendez-vous passés et réservés, du lundi au samedi">Recettes de la semaine</CardTitle>
          <BarChart data={week.map((d) => ({ label: dayLabel(d), value: s.revenue(s.of(d)), color: d === REF ? 'var(--accent)' : 'var(--faint)' }))} format={(n) => money(n)} />
        </Card>
        <Card>
          <CardTitle sub="Heures réservées cette semaine">Remplissage par coiffeuse</CardTitle>
          <div className="space-y-4">
            {stylists.map((k) => {
              const f = s.fill(week, k.id), free = s.gaps(REF, k.id, from).reduce((x, g) => x + g.end - g.start, 0)
              return (
                <button key={k.id} className="block w-full text-left" onClick={() => go('planning')}>
                  <div className="mb-1.5 flex items-center gap-3">
                    <span className="size-2.5 rounded-full" style={{ background: k.color }} />
                    <span className="text-sm font-medium">{k.name}</span>
                    <span className="text-[13px] text-muted">{free ? `${hours(free)} libres aujourd’hui` : 'complète aujourd’hui'}</span>
                    <span className="tnum ml-auto text-sm font-semibold">{percent(f)}</span>
                  </div>
                  <Progress value={f} tone={f < 55 ? 'warn' : 'accent'} />
                </button>
              )
            })}
          </div>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle sub={`${dateFr(gapDay, 'long')} · les plus longs d’abord`} action={<Button size="sm" variant="ghost" onClick={() => go('planning')}>Planning</Button>}>Trous à combler</CardTitle>
          {gaps.length ? (
            <ul className="divide-y divide-line">
              {gaps.slice(0, 5).map((g) => (
                <li key={g.k.id + g.start} className="flex items-center gap-3 py-2.5">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: g.k.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{g.k.name} · {hours(g.end - g.start)}</p>
                    <p className="tnum text-[13px] text-muted">{hm(toTime(g.start))} – {hm(toTime(g.end))}</p>
                  </div>
                  <Button size="sm" variant="soft" onClick={() => book({ date: gapDay, stylistId: g.k.id, time: toTime(g.start) })}>Réserver</Button>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={Check} title="Planning complet" text="Aucun créneau libre à proposer." />}
        </Card>
        <Card>
          <CardTitle sub="Aujourd’hui au salon">Prochains rendez-vous</CardTitle>
          {upcoming.length ? (
            <ul className="divide-y divide-line">
              {upcoming.map((a) => (
                <li key={a.id}>
                  <button className="flex w-full items-center gap-3 py-2.5 text-left" onClick={() => go(`clientes/${a.clientId}`)}>
                    <span className="tnum w-12 shrink-0 text-sm font-semibold">{a.time}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{s.cli(a.clientId)}</p>
                      <p className="truncate text-[13px] text-muted">{s.svc(a.serviceId).name} · {stylist(a.stylistId).name}</p>
                    </div>
                    <Badge tone={STATUS[a.status].tone} dot>{STATUS[a.status].label}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={CalendarDays} title="Journée terminée" text="Plus aucun rendez-vous aujourd’hui." />}
        </Card>
      </div>
    </>
  )
}

/* ---------- Planning ---------- */
const ROW = 30
function Planning() {
  const s = useSalon()
  const [view, setView] = useState<'jour' | 'semaine'>(() => (window.innerWidth >= 900 ? 'semaine' : 'jour'))
  const [w, setW] = useState(0)
  const [date, setDate] = useState(prefill?.date ?? REF)
  const [who, setWho] = useState(prefill?.stylistId ?? 'k1')
  const [edit, setEdit] = useState<Partial<Appt> | null>(prefill ? { status: 'confirme', ...prefill } : null)
  useEffect(() => { prefill = null }, [])
  const days = weekDays(w)
  const cols = view === 'jour'
    ? stylists.map((k) => ({ key: k.id, label: k.name, date, k }))
    : days.map((d) => ({ key: d, label: dayLabel(d), date: d, k: stylist(who) }))
  const shift = (n: number) => { setW(w + n); setDate(weekDays(w + n)[n > 0 ? 0 : 5]) }

  const fields: FieldDef[] = [
    { name: 'clientId', label: 'Cliente', type: 'select', required: true, options: [...s.clients.items].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ value: c.id, label: c.name })) },
    { name: 'serviceId', label: 'Prestation', type: 'select', required: true, options: s.services.items.map((x) => ({ value: x.id, label: `${x.name} · ${hours(x.duration)} · ${money(x.price)}` })) },
    { name: 'stylistId', label: 'Coiffeuse', type: 'select', required: true, half: true, options: stylists.map((k) => ({ value: k.id, label: k.name })) },
    { name: 'status', label: 'Statut', type: 'select', required: true, half: true, options: Object.entries(STATUS).map(([value, x]) => ({ value, label: x.label })) },
    { name: 'date', label: 'Date', type: 'date', required: true, half: true },
    { name: 'time', label: 'Heure', type: 'select', required: true, half: true, options: SLOTS },
    { name: 'note', label: 'Note', placeholder: 'Ex. apporte une photo, mariage samedi…' },
  ]
  const save = (v: Record<string, any>) => {
    const start = toMin(v.time), end = start + s.svc(v.serviceId).duration
    const clash = s.of(v.date, v.stylistId).some((a) => a.id !== edit?.id && s.active(a) && toMin(a.time) < end && toMin(a.time) + s.svc(a.serviceId).duration > start)
    if (v.status !== 'absente' && clash) return toast(`${stylist(v.stylistId).name} a déjà un rendez-vous sur ce créneau`, 'danger')
    if (end > CLOSE) return toast('Cette prestation dépasse l’heure de fermeture', 'danger')
    edit?.id ? s.appts.update(edit.id, v) : s.appts.add(v as Appt)
    setDate(v.date); toast(edit?.id ? 'Rendez-vous mis à jour' : `Rendez-vous noté à ${hm(v.time)}`)
  }

  return (
    <>
      <PageHeader title="Planning" sub="Touchez un créneau libre pour noter un rendez-vous"
        actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ date, stylistId: who, status: 'confirme' })}>Rendez-vous</Button>} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Segmented value={view} onChange={setView} options={[{ value: 'jour', label: 'Jour' }, { value: 'semaine', label: 'Semaine' }]} />
        {view === 'semaine' && <Segmented value={who} onChange={setWho} options={stylists.map((k) => ({ value: k.id, label: k.name }))} />}
        <div className="ml-auto flex items-center gap-1">
          <IconButton icon={ChevronLeft} label="Semaine précédente" onClick={() => shift(-1)} />
          <span className="tnum px-1 text-sm text-muted">{dateFr(days[0])} – {dateFr(days[5])}</span>
          <IconButton icon={ChevronRight} label="Semaine suivante" onClick={() => shift(1)} />
        </div>
      </div>
      <div className="mb-3 grid grid-cols-6 gap-1.5">
        {days.map((d) => {
          const f = s.fill([d], view === 'semaine' ? who : undefined), on = view === 'jour' && d === date
          return (
            <button key={d} data-day={d} onClick={() => { setDate(d); setView('jour') }}
              className={cx('rounded-ctl border px-1 py-2 text-center transition', on ? 'border-accent bg-accent text-white' : 'border-line bg-surface hover:border-accent')}>
              <span className={cx('block text-[11px]', on ? 'text-white/80' : d === REF ? 'font-semibold text-accent' : 'text-muted')}>{DOW[parseDay(d).getDay()]}</span>
              <span className="tnum block font-display text-base font-semibold leading-tight">{parseDay(d).getDate()}</span>
              <span className={cx('tnum block text-[11px]', on ? 'text-white/85' : f < 50 ? 'text-warn' : 'text-muted')}>{f} %</span>
            </button>
          )
        })}
      </div>
      <Card pad={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <div style={{ minWidth: view === 'semaine' ? 620 : undefined }}>
            <div className="grid border-b border-line" style={{ gridTemplateColumns: `40px repeat(${cols.length}, minmax(0, 1fr))` }}>
              <span />
              {cols.map((c) => {
                const free = s.gaps(c.date, c.k.id).reduce((x, g) => x + g.end - g.start, 0)
                return (
                  <div key={c.key} className="border-l border-line px-1.5 py-2 text-center">
                    <p className="flex items-center justify-center gap-1.5 text-[13px] font-semibold">
                      {view === 'jour' && <span className="size-2 rounded-full" style={{ background: c.k.color }} />}{c.label}
                    </p>
                    <p className="tnum text-[11px] text-muted">{free ? `${hours(free)} libres` : 'complet'}</p>
                  </div>
                )
              })}
            </div>
            <div className="grid" style={{ gridTemplateColumns: `40px repeat(${cols.length}, minmax(0, 1fr))` }}>
              <div className="relative" style={{ height: SLOTS.length * ROW }}>
                {SLOTS.filter((_, i) => i % 2 === 0).map((t, i) => <span key={t} className="tnum absolute right-1.5 text-[11px] text-faint" style={{ top: i * 2 * ROW + 2 }}>{t.slice(0, 2)} h</span>)}
              </div>
              {cols.map((c) => {
                const list = s.of(c.date, c.k.id)
                const taken = new Set<number>()
                list.filter(s.active).forEach((a) => { for (let m = toMin(a.time); m < toMin(a.time) + s.svc(a.serviceId).duration; m += 30) taken.add(m) })
                return (
                  <div key={c.key} data-col={c.key} className="relative border-l border-line" style={{ height: SLOTS.length * ROW }}>
                    {SLOTS.map((t, i) => {
                      const m = toMin(t)
                      if (m >= LUNCH[0] && m < LUNCH[1]) return null
                      if (taken.has(m)) return null
                      return (
                        <button key={t} data-slot={t} aria-label={`Créneau libre ${t}`} onClick={() => setEdit({ date: c.date, stylistId: c.k.id, time: t, status: 'confirme' })}
                          className={cx('group absolute inset-x-0 flex items-center justify-center text-accent hover:bg-accent-soft', i % 2 === 0 ? 'border-t border-line' : 'border-t border-dashed border-line/60')} style={{ top: i * ROW, height: ROW }}>
                          <Plus size={14} className="opacity-0 group-hover:opacity-100" />
                        </button>
                      )
                    })}
                    <div className="pointer-events-none absolute inset-x-0 flex items-center justify-center border-y border-line text-[11px] text-faint"
                      style={{ top: ((LUNCH[0] - OPEN) / 30) * ROW, height: ((LUNCH[1] - LUNCH[0]) / 30) * ROW, background: 'repeating-linear-gradient(135deg, transparent 0 6px, color-mix(in srgb, var(--faint) 14%, transparent) 6px 7px)' }}>
                      Pause
                    </div>
                    {list.map((a) => {
                      const x = s.svc(a.serviceId), k = stylist(a.stylistId), off = a.status === 'absente'
                      const h = (x.duration / 30) * ROW - 3
                      return (
                        <button key={a.id} data-appt={a.id} onClick={() => setEdit(a)} title={`${s.cli(a.clientId)} · ${x.name}`}
                          className={cx('absolute overflow-hidden rounded-[7px] px-1.5 py-0.5 text-left leading-tight transition hover:brightness-95', off ? 'inset-x-[55%] right-0.5 z-10 opacity-70' : 'inset-x-0.5')}
                          style={{ top: ((toMin(a.time) - OPEN) / 30) * ROW + 1, height: off ? ROW - 3 : h, background: off ? 'color-mix(in srgb, var(--danger) 14%, var(--color-surface, white))' : `color-mix(in srgb, ${k.color} 15%, transparent)`, borderLeft: `3px solid ${off ? 'var(--danger)' : k.color}`, borderLeftStyle: a.status === 'prevu' ? 'dashed' : 'solid' }}>
                          <span className={cx('block truncate text-[12px] font-semibold', off && 'line-through')}>{view === 'semaine' ? s.cli(a.clientId).split(' ')[0] : s.cli(a.clientId).replace(/ (\S)\S*$/, ' $1.')}</span>
                          {h > ROW && <span className="block truncate text-[11px] text-muted">{x.name}</span>}
                          {h > ROW * 2 && <span className="tnum block text-[11px] text-muted">{a.time} – {toTime(toMin(a.time) + x.duration)}</span>}
                        </button>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </Card>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted">
        {stylists.map((k) => <span key={k.id} className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: k.color }} />{k.name}</span>)}
        <span>Trait pointillé : à confirmer</span><span>Barré : cliente absente</span>
      </p>
      {edit && (
        <FormModal title={edit.id ? 'Rendez-vous' : 'Nouveau rendez-vous'} sub={edit.date ? dateFr(edit.date, 'long') : undefined} fields={fields} initial={edit} onClose={() => setEdit(null)} onSubmit={save}
          onDelete={edit.id ? () => { s.appts.remove(edit.id!); setEdit(null); toast('Rendez-vous annulé, créneau libéré') } : undefined} />
      )}
    </>
  )
}

/* ---------- Clientes ---------- */
type Row = Client & { visits: number; spent: number; last?: string; next?: Appt; state: 'Fidèle' | 'Nouvelle' | 'À relancer' }
const stateTone: Record<Row['state'], Tone> = { Fidèle: 'ok', Nouvelle: 'info', 'À relancer': 'warn' }
function Clients({ openId }: { openId?: string }) {
  const s = useSalon()
  const [edit, setEdit] = useState<Partial<Client> | null>(null)
  const rows = useMemo<Row[]>(() => s.clients.items.map((c) => {
    const mine = s.appts.items.filter((a) => a.clientId === c.id)
    const done = mine.filter((a) => a.status === 'venue').sort((a, b) => b.date.localeCompare(a.date))
    const next = mine.filter((a) => a.date >= REF && (a.status === 'prevu' || a.status === 'confirme')).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]
    const last = done[0]?.date
    const old = !last || (parseDay(REF).getTime() - parseDay(last).getTime()) / 86400000 > 56
    return { ...c, visits: done.length, spent: s.revenue(done), last, next, state: !done.length ? 'Nouvelle' : old && !next ? 'À relancer' : 'Fidèle' }
  }), [s.clients.items, s.appts.items, s.services.items])
  const current = rows.find((r) => r.id === openId)
  const history = current ? s.appts.items.filter((a) => a.clientId === current.id && a.date <= REF && a.status !== 'prevu' && a.status !== 'confirme').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6) : []
  const lapsed = rows.filter((r) => r.state === 'À relancer').length
  const columns: Column<Row>[] = [
    { key: 'name', label: 'Cliente', value: (c) => c.name, mobile: 'title', render: (c) => <span className="flex items-center gap-3"><Avatar name={c.name} size={32} /><span className="font-medium">{c.name}</span></span> },
    { key: 'phone', label: 'Téléphone', value: (c) => c.phone, mobile: 'hide' },
    { key: 'stylist', label: 'Coiffeuse', value: (c) => stylist(c.stylistId).name, mobile: 'hide' },
    { key: 'last', label: 'Dernière visite', value: (c) => c.last ?? '', mobile: 'sub', render: (c) => (c.last ? dateFr(c.last) : '—') },
    { key: 'visits', label: 'Visites', value: (c) => c.visits, align: 'right', mobile: 'hide' },
    { key: 'state', label: 'Suivi', value: (c) => c.state, mobile: 'side', render: (c) => <Badge tone={stateTone[c.state]} dot>{c.state}</Badge> },
    { key: 'spent', label: 'Dépensé', value: (c) => c.spent, align: 'right', mobile: 'side', render: (c) => money(c.spent) },
  ]
  const fields: FieldDef[] = [
    { name: 'name', label: 'Prénom et nom', required: true },
    { name: 'phone', label: 'Téléphone', type: 'tel', half: true },
    { name: 'stylistId', label: 'Coiffeuse habituelle', type: 'select', required: true, half: true, options: stylists.map((k) => ({ value: k.id, label: k.name })) },
    { name: 'email', label: 'E-mail', type: 'email' },
    { name: 'notes', label: 'Habitudes et remarques', type: 'textarea', placeholder: 'Formule de couleur, allergies, préférences…' },
  ]
  return (
    <>
      <PageHeader title="Clientes" sub={`${rows.length} fiches · ${lapsed} à relancer`} actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ stylistId: 'k1' })}>Nouvelle cliente</Button>} />
      <DataTable rows={rows} columns={columns} exportName="clientes.csv" searchPlaceholder="Rechercher une cliente…" onRowClick={(c) => go(`clientes/${c.id}`)}
        filters={[
          { key: 'state', label: 'Tous les suivis', options: ['Fidèle', 'Nouvelle', 'À relancer'].map((x) => ({ value: x, label: x })), match: (c, v) => c.state === v },
          { key: 'stylist', label: 'Toutes les coiffeuses', options: stylists.map((k) => ({ value: k.id, label: k.name })), match: (c, v) => c.stylistId === v },
        ]} />
      {current && (
        <Drawer title={current.name} sub={`Cliente depuis ${dateFr(current.since)}`} onClose={() => go('clientes')} actions={<IconButton icon={Pencil} label="Modifier" onClick={() => setEdit(s.clients.get(current.id)!)} />}
          footer={<Button variant="primary" block icon={CalendarPlus} onClick={() => book({ clientId: current.id, stylistId: current.stylistId, date: REF })}>Prendre rendez-vous</Button>}>
          <div className="mb-4 flex items-center gap-4">
            <Avatar name={current.name} size={56} />
            <div><Badge tone={stateTone[current.state]} dot>{current.state}</Badge><p className="tnum mt-1.5 font-display text-2xl font-semibold">{money(current.spent)}</p><p className="text-[13px] text-muted">{current.visits} visite{current.visits > 1 ? 's' : ''}</p></div>
          </div>
          {current.next && (
            <div className="mb-4 rounded-ctl bg-accent-soft p-3 text-sm">
              <p className="font-medium text-accent">Prochain rendez-vous</p>
              <p className="mt-0.5">{dateFr(current.next.date, 'long')} à {hm(current.next.time)} · {s.svc(current.next.serviceId).name} avec {stylist(current.next.stylistId).name}</p>
            </div>
          )}
          <DetailRow label="Téléphone" icon={Phone}>{current.phone || '—'}</DetailRow>
          <DetailRow label="E-mail" icon={Mail}>{current.email || '—'}</DetailRow>
          <DetailRow label="Coiffeuse habituelle" icon={Heart}>{stylist(current.stylistId).name}</DetailRow>
          <DetailRow label="Dernière visite" icon={CalendarDays}>{current.last ? dateFr(current.last) : '—'}</DetailRow>
          {current.notes && <p className="mt-4 rounded-ctl bg-ink/[0.04] p-3 text-sm">{current.notes}</p>}
          <p className="mb-1 mt-5 text-[13px] font-semibold text-muted">Historique</p>
          {history.length ? (
            <ul className="divide-y divide-line">
              {history.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2 text-sm">
                  <div className="min-w-0 flex-1"><p className="truncate font-medium">{s.svc(a.serviceId).name}</p><p className="text-[13px] text-muted">{dateFr(a.date)} · {stylist(a.stylistId).name}</p></div>
                  {a.status === 'absente' ? <Badge tone="danger">Absente</Badge> : <span className="tnum font-semibold">{money(s.svc(a.serviceId).price)}</span>}
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">Aucune visite pour l’instant.</p>}
        </Drawer>
      )}
      {edit && (
        <FormModal title={edit.id ? 'Modifier la fiche' : 'Nouvelle cliente'} fields={fields} initial={edit} onClose={() => setEdit(null)}
          onSubmit={(v) => { edit.id ? s.clients.update(edit.id, v) : s.clients.add({ email: '', phone: '', since: REF, ...v } as Client); toast(edit.id ? 'Fiche mise à jour' : 'Cliente ajoutée') }}
          onDelete={edit.id ? async () => { if (await confirm({ title: 'Supprimer cette fiche ?', text: 'Ses rendez-vous seront aussi retirés du planning.', danger: true, confirm: 'Supprimer' })) { s.appts.set((l) => l.filter((a) => a.clientId !== edit.id)); s.clients.remove(edit.id!); setEdit(null); go('clientes'); toast('Fiche supprimée') } } : undefined} />
      )}
    </>
  )
}

/* ---------- Prestations ---------- */
type SRow = Service & { count: number; total: number; perHour: number }
const CAT_COLOR: Record<Service['category'], string> = { Coupe: 'var(--accent)', Couleur: 'var(--info)', 'Coiffage et soins': 'var(--warn)' }
function Services() {
  const s = useSalon()
  const [edit, setEdit] = useState<Partial<Service> | null>(null)
  const [span, setSpan] = useState<'7' | '28'>('28')
  const since = useMemo(() => { const d = parseDay(REF); d.setDate(d.getDate() - Number(span)); return d.getTime() }, [span])
  const done = s.appts.items.filter((a) => a.status === 'venue' && a.date <= REF && parseDay(a.date).getTime() > since)
  const rows: SRow[] = s.services.items.map((x) => {
    const count = done.filter((a) => a.serviceId === x.id).length
    return { ...x, count, total: count * x.price, perHour: Math.round(x.price / (x.duration / 60)) }
  })
  const total = rows.reduce((t, r) => t + r.total, 0), minutes = rows.reduce((t, r) => t + r.count * r.duration, 0)
  const best = [...rows].sort((a, b) => b.perHour - a.perHour)[0], top = [...rows].sort((a, b) => b.total - a.total)
  const avgHour = minutes ? Math.round(total / (minutes / 60)) : 0
  const cats = (Object.keys(CAT_COLOR) as Service['category'][]).map((c) => ({ label: c, value: rows.filter((r) => r.category === c).reduce((t, r) => t + r.total, 0), color: CAT_COLOR[c] }))
  const columns: Column<SRow>[] = [
    { key: 'name', label: 'Prestation', value: (r) => r.name, mobile: 'title', render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'category', label: 'Famille', value: (r) => r.category, mobile: 'hide' },
    { key: 'duration', label: 'Durée', value: (r) => r.duration, align: 'right', mobile: 'hide', render: (r) => hours(r.duration) },
    { key: 'price', label: 'Tarif', value: (r) => r.price, align: 'right', mobile: 'sub', render: (r) => money(r.price) },
    { key: 'count', label: 'Réalisées', value: (r) => r.count, align: 'right', mobile: 'sub', render: (r) => `${r.count} fois` },
    { key: 'perHour', label: 'Par heure de fauteuil', value: (r) => r.perHour, align: 'right', mobile: 'side', render: (r) => <Badge tone={r.perHour >= avgHour + 4 ? 'ok' : r.perHour <= avgHour - 6 ? 'warn' : 'neutral'}>{money(r.perHour)} / h</Badge> },
    { key: 'total', label: 'Recettes', value: (r) => r.total, align: 'right', mobile: 'side', render: (r) => <span className="font-semibold">{money(r.total)}</span> },
  ]
  return (
    <>
      <PageHeader title="Prestations" sub="Ce que rapporte chaque prestation, et le temps qu’elle occupe"
        actions={<><Segmented value={span} onChange={setSpan} options={[{ value: '7', label: '7 jours' }, { value: '28', label: '4 semaines' }]} /><Button variant="primary" icon={Plus} onClick={() => setEdit({ category: 'Coupe', duration: 30 })}>Prestation</Button></>} />
      <KpiGrid>
        <Kpi label="Recettes" value={money(total)} deltaLabel={`${done.length} prestations réalisées`} icon={Euro} />
        <Kpi label="Panier moyen" value={money(done.length ? total / done.length : 0)} deltaLabel="par visite" icon={Users} />
        <Kpi label="Recette par heure" value={`${money(avgHour)} / h`} deltaLabel="de fauteuil occupé" icon={Clock} />
        <Kpi label="La plus rentable" value={best?.name ?? '—'} deltaLabel={best ? `${money(best.perHour)} par heure` : ''} icon={Sparkles} />
      </KpiGrid>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardTitle sub="Classées par recettes sur la période">Recettes par prestation</CardTitle>
          <BarList data={top.filter((r) => r.total > 0).map((r) => ({ label: r.name, value: r.total, color: CAT_COLOR[r.category] }))} format={(n) => money(n)} />
        </Card>
        <Card>
          <CardTitle sub="Part de chaque famille">Coupe, couleur, soins</CardTitle>
          <Donut data={cats} center={money(total)} centerLabel="recettes" />
        </Card>
      </div>
      <div className="mt-4">
        <DataTable rows={rows} columns={columns} exportName="prestations.csv" searchPlaceholder="Rechercher une prestation…" onRowClick={setEdit}
          filters={[{ key: 'cat', label: 'Toutes les familles', options: Object.keys(CAT_COLOR).map((c) => ({ value: c, label: c })), match: (r, v) => r.category === v }]} />
      </div>
      {edit && (
        <FormModal title={edit.id ? 'Modifier la prestation' : 'Nouvelle prestation'} initial={edit} onClose={() => setEdit(null)}
          fields={[
            { name: 'name', label: 'Nom', required: true },
            { name: 'category', label: 'Famille', type: 'select', required: true, options: Object.keys(CAT_COLOR) },
            { name: 'duration', label: 'Durée', type: 'select', required: true, half: true, options: [30, 60, 90, 120, 150, 180].map((m) => ({ value: String(m), label: hours(m) })) },
            { name: 'price', label: 'Tarif', type: 'number', required: true, half: true, suffix: '€' },
          ]}
          onSubmit={(v) => { const x = { name: v.name, category: v.category, duration: Number(v.duration), price: Number(v.price) || 0 }; edit.id ? s.services.update(edit.id, x) : s.services.add(x as Service); toast(edit.id ? 'Tarif mis à jour, recettes recalculées' : 'Prestation ajoutée') }} />
      )}
    </>
  )
}

/* ---------- Rappels ---------- */
function Reminders() {
  const s = useSalon()
  const list = s.of(NEXT).filter(s.active)
  const pending = list.filter((a) => a.status === 'prevu' && !a.reminded)
  const when = relativeDay(NEXT).toLowerCase()
  const missed = s.appts.items.filter((a) => a.status === 'absente').sort((a, b) => b.date.localeCompare(a.date))
  const first = (id: string) => s.cli(id).split(' ')[0]
  const remind = (a: Appt) => { s.appts.update(a.id, { reminded: true }); toast(`Rappel simulé envoyé à ${first(a.clientId)}`) }
  const sample = pending[0] ?? list[0]
  return (
    <>
      <PageHeader title="Rappels" sub={`Rendez-vous de ${when}, ${dateFr(NEXT, 'long')} · ${pending.length} à rappeler`}
        actions={<Button variant="primary" icon={MessageSquareText} disabled={!pending.length} onClick={() => { s.appts.set((l) => l.map((a) => (pending.some((p) => p.id === a.id) ? { ...a, reminded: true } : a))); toast(`${pending.length} rappels simulés envoyés`) }}>Tout rappeler (simulé)</Button>} />
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card pad={false}>
          {list.length ? (
            <ul className="divide-y divide-line">
              {list.map((a) => (
                <li key={a.id} data-reminder={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
                  <span className="tnum w-12 shrink-0 text-sm font-semibold">{a.time}</span>
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="truncate text-sm font-medium">{s.cli(a.clientId)}</p>
                    <p className="truncate text-[13px] text-muted">{s.svc(a.serviceId).name} · {stylist(a.stylistId).name} · {s.clients.get(a.clientId)?.phone}</p>
                  </div>
                  {a.status === 'confirme' ? <Badge tone="ok" dot>Confirmé</Badge> : (
                    <span className="flex items-center gap-2">
                      {a.reminded ? <Badge tone="info" dot>Rappel envoyé</Badge> : <Button size="sm" variant="soft" icon={MessageSquareText} onClick={() => remind(a)}>Rappeler</Button>}
                      <Button size="sm" variant="ghost" icon={Check} onClick={() => { s.appts.update(a.id, { status: 'confirme' }); toast(`${first(a.clientId)} a confirmé`) }}>Confirmer</Button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={CalendarDays} title="Aucun rendez-vous" text="Rien à rappeler pour cette journée." />}
        </Card>
        <div className="space-y-4">
          {sample && (
            <Card>
              <CardTitle sub="Envoi simulé dans cette démonstration">Message de rappel</CardTitle>
              <p className="rounded-card rounded-bl-sm bg-accent-soft p-3 text-sm leading-relaxed">
                Bonjour {first(sample.clientId)}, nous vous attendons {when} à {hm(sample.time)} au salon Capucine avec {stylist(sample.stylistId).name} ({s.svc(sample.serviceId).name.toLowerCase()}). Répondez OUI pour confirmer, ou appelez-nous pour déplacer le rendez-vous.
              </p>
            </Card>
          )}
          <Card>
            <CardTitle sub="Sur les quatre dernières semaines">Rendez-vous manqués</CardTitle>
            <p className="tnum font-display text-2xl font-semibold">{money(missed.reduce((t, a) => t + s.svc(a.serviceId).price, 0))}</p>
            <p className="mb-2 text-[13px] text-muted">de recettes perdues · {missed.length} absence{missed.length > 1 ? 's' : ''}</p>
            <ul className="divide-y divide-line">
              {missed.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <button className="flex w-full items-center gap-3 py-2 text-left text-sm" onClick={() => go(`clientes/${a.clientId}`)}>
                    <UserX size={16} className="shrink-0 text-danger" />
                    <span className="min-w-0 flex-1 truncate">{s.cli(a.clientId)} <span className="text-muted">· {s.svc(a.serviceId).name}</span></span>
                    <span className="shrink-0 text-[13px] text-muted">{dateFr(a.date)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  )
}
