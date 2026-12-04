// Calendrier mensuel avec agenda du jour, et vue semaine pour les plannings.
import { useMemo, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, CalendarOff } from 'lucide-react'
import { cx, dateFr, day, iso, parseDay } from './core'
import { Button, Card, IconButton, toneDot, toneClass, type Tone } from './ui'

export type CalEvent = { id: string; title: string; date: string; time?: string; end?: string; tone?: Tone; sub?: string }

const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
const monday = (d: Date) => { const r = new Date(d); r.setDate(r.getDate() - ((r.getDay() + 6) % 7)); return r }
const sortEv = (a: CalEvent, b: CalEvent) => (a.time ?? '').localeCompare(b.time ?? '')

/** Mois + liste des événements du jour sélectionné. */
export function Calendar({ events, onEventClick, onAdd, renderEvent }: {
  events: CalEvent[]; onEventClick?: (e: CalEvent) => void; onAdd?: (date: string) => void; renderEvent?: (e: CalEvent) => ReactNode
}) {
  const today = day()
  const [sel, setSel] = useState(today)
  const [cursor, setCursor] = useState(() => { const d = parseDay(today); d.setDate(1); return d })
  const byDay = useMemo(() => {
    const m = new Map<string, CalEvent[]>()
    for (const e of events) m.set(e.date, [...(m.get(e.date) ?? []), e])
    return m
  }, [events])
  const cells = useMemo(() => {
    const start = monday(cursor)
    const all = Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d })
    return all[35].getMonth() === cursor.getMonth() ? all : all.slice(0, 35)
  }, [cursor])
  const shift = (n: number) => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + n, 1, 12))
  const list = (byDay.get(sel) ?? []).sort(sortEv)

  return (
    <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
      <Card className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-semibold capitalize">{cursor.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}</h3>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" onClick={() => { setSel(today); const d = parseDay(today); d.setDate(1); setCursor(d) }}>Aujourd’hui</Button>
            <IconButton icon={ChevronLeft} label="Mois précédent" onClick={() => shift(-1)} />
            <IconButton icon={ChevronRight} label="Mois suivant" onClick={() => shift(1)} />
          </div>
        </div>
        <div className="grid grid-cols-7 text-center text-[11px] font-medium text-faint">{DAYS.map((d, i) => <span key={i} className="py-1.5">{d}</span>)}</div>
        <div className="grid grid-cols-7 gap-y-0.5">
          {cells.map((d) => {
            const k = iso(d), ev = byDay.get(k) ?? [], out = d.getMonth() !== cursor.getMonth()
            return (
              <button key={k} onClick={() => setSel(k)} aria-label={dateFr(k, 'long')} aria-pressed={sel === k}
                className={cx('group flex aspect-square max-h-16 flex-col items-center justify-center gap-1 rounded-[12px] text-sm transition', out && 'text-faint/60', sel === k ? 'bg-accent font-semibold text-accent-ink shadow-sm' : k === today ? 'bg-accent-soft font-semibold text-accent' : 'hover:bg-ink/[0.05]')}>
                <span className="tnum leading-none">{d.getDate()}</span>
                <span className="flex h-1.5 gap-0.5">
                  {ev.slice(0, 3).map((e) => <i key={e.id} className={cx('h-1.5 w-1.5 rounded-full', sel === k ? 'bg-white/85' : toneDot[e.tone ?? 'accent'])} />)}
                </span>
              </button>
            )
          })}
        </div>
      </Card>
      <Card className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold capitalize">{dateFr(sel, 'long')}</h3>
          {onAdd && <Button size="sm" variant="soft" onClick={() => onAdd(sel)}>Ajouter</Button>}
        </div>
        {list.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-sm text-muted"><CalendarOff size={22} className="mb-2 text-faint" />Rien de prévu ce jour-là</div>
        ) : (
          <ul className="space-y-2">{list.map((e) => <li key={e.id}>{renderEvent ? renderEvent(e) : <EventRow event={e} onClick={onEventClick} />}</li>)}</ul>
        )}
      </Card>
    </div>
  )
}

export function EventRow({ event: e, onClick }: { event: CalEvent; onClick?: (e: CalEvent) => void }) {
  return (
    <button onClick={() => onClick?.(e)} className="flex w-full items-stretch gap-3 rounded-[12px] border border-line p-3 text-left transition hover:bg-ink/[0.02] active:scale-[0.99]">
      <span className={cx('w-1 shrink-0 rounded-full', toneDot[e.tone ?? 'accent'])} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{e.title}</span>
        {e.sub && <span className="block truncate text-[13px] text-muted">{e.sub}</span>}
      </span>
      {e.time && <span className="tnum shrink-0 text-[13px] font-medium text-muted">{e.time}{e.end ? ` – ${e.end}` : ''}</span>}
    </button>
  )
}

/** Planning hebdomadaire : une colonne par jour (défilement horizontal sur mobile). */
export function WeekPlanner({ events, onEventClick, onAdd }: { events: CalEvent[]; onEventClick?: (e: CalEvent) => void; onAdd?: (date: string) => void }) {
  const [start, setStart] = useState(() => monday(parseDay(day())))
  const today = day()
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return iso(d) })
  const shift = (n: number) => setStart((s) => { const d = new Date(s); d.setDate(d.getDate() + n * 7); return d })
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold">Semaine du {dateFr(days[0])}</h3>
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => setStart(monday(parseDay(today)))}>Cette semaine</Button>
          <IconButton icon={ChevronLeft} label="Semaine précédente" onClick={() => shift(-1)} />
          <IconButton icon={ChevronRight} label="Semaine suivante" onClick={() => shift(1)} />
        </div>
      </div>
      <div className="no-scrollbar -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-7 lg:px-0">
        {days.map((d) => {
          const list = events.filter((e) => e.date === d).sort(sortEv)
          return (
            <div key={d} className={cx('flex w-[44vw] max-w-[200px] shrink-0 snap-start flex-col rounded-card border p-2 lg:w-auto lg:max-w-none', d === today ? 'border-accent/40 bg-accent-soft/60' : 'border-line bg-surface')}>
              <button onClick={() => onAdd?.(d)} className="mb-2 flex items-baseline justify-between px-1 pt-0.5 text-left">
                <span className={cx('text-xs font-medium capitalize', d === today ? 'text-accent' : 'text-muted')}>{parseDay(d).toLocaleDateString('fr-FR', { weekday: 'short' })}</span>
                <span className={cx('tnum text-lg font-semibold', d === today && 'text-accent')}>{parseDay(d).getDate()}</span>
              </button>
              <div className="flex min-h-24 flex-col gap-1.5">
                {list.map((e) => (
                  <button key={e.id} onClick={() => onEventClick?.(e)} className={cx('rounded-[9px] px-2 py-1.5 text-left text-xs transition active:scale-[0.98]', toneClass[e.tone ?? 'accent'])}>
                    {e.time && <span className="tnum block text-[11px] opacity-75">{e.time}</span>}
                    <span className="line-clamp-2 font-medium">{e.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
