// Pipeline Kanban : glisser-déposer à la souris et au doigt (appui long), sans dépendance.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cx } from './core'
import { toneDot, type Tone } from './ui'

export type KanbanColumn = { id: string; label: string; tone?: Tone }

type Drag = { id: string; ghost: HTMLElement; dx: number; dy: number; from: string }

export function Kanban<T extends { id: string }>({ columns, items, columnOf, onMove, renderCard, onCardClick, columnInfo }: {
  columns: KanbanColumn[]; items: T[]; columnOf: (item: T) => string
  onMove: (id: string, column: string) => void
  renderCard: (item: T) => ReactNode; onCardClick?: (item: T) => void
  /** Texte à droite du titre de colonne (ex. montant total). */
  columnInfo?: (items: T[], column: KanbanColumn) => ReactNode
}) {
  const [dragId, setDragId] = useState<string | null>(null)
  const [over, setOver] = useState<string | null>(null)
  const drag = useRef<Drag | null>(null)
  const overRef = useRef<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const justDragged = useRef(false)

  const start = (id: string, el: HTMLElement, x: number, y: number, from: string) => {
    const r = el.getBoundingClientRect()
    const ghost = el.cloneNode(true) as HTMLElement
    Object.assign(ghost.style, { position: 'fixed', left: '0', top: '0', width: `${r.width}px`, zIndex: '80', pointerEvents: 'none', transform: `translate(${r.left}px,${r.top}px) rotate(2.5deg) scale(1.03)`, boxShadow: 'var(--shadow-pop)', transition: 'none', opacity: '0.96' })
    document.body.appendChild(ghost)
    drag.current = { id, ghost, dx: x - r.left, dy: y - r.top, from }
    overRef.current = from
    setDragId(id); setOver(from)
    document.body.style.userSelect = 'none'
    navigator.vibrate?.(12)
  }
  const move = (x: number, y: number) => {
    const d = drag.current; if (!d) return
    d.ghost.style.transform = `translate(${x - d.dx}px,${y - d.dy}px) rotate(2.5deg) scale(1.03)`
    const col = (document.elementFromPoint(x, y)?.closest('[data-kcol]') as HTMLElement | null)?.dataset.kcol ?? null
    if (col !== overRef.current) { overRef.current = col; setOver(col) }
    const s = scroller.current
    if (s) { const r = s.getBoundingClientRect(); if (x > r.right - 44) s.scrollLeft += 14; else if (x < r.left + 44) s.scrollLeft -= 14 }
  }
  const end = () => {
    const d = drag.current; if (!d) return
    d.ghost.remove(); drag.current = null
    document.body.style.userSelect = ''
    const target = overRef.current
    if (target && target !== d.from) onMove(d.id, target)
    justDragged.current = true; setTimeout(() => { justDragged.current = false }, 60)
    setDragId(null); setOver(null)
  }
  useEffect(() => () => { drag.current?.ghost.remove() }, [])

  return (
    <div ref={scroller} className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:snap-none lg:px-0" style={{ scrollPaddingInline: 16 }}>
      {columns.map((c) => {
        const list = items.filter((i) => columnOf(i) === c.id)
        const active = dragId != null && over === c.id
        return (
          <section key={c.id} data-kcol={c.id}
            className={cx('flex w-[80vw] max-w-[310px] shrink-0 snap-start flex-col rounded-card border p-2.5 transition-colors lg:w-auto lg:max-w-none lg:min-w-[220px] lg:flex-1', active ? 'border-accent/50 bg-accent-soft' : 'border-transparent bg-ink/[0.035]')}>
            <header className="flex items-center gap-2 px-1.5 pt-1 pb-2.5 text-[13px]">
              <span className={cx('h-2 w-2 rounded-full', toneDot[c.tone ?? 'neutral'])} />
              <span className="truncate font-semibold">{c.label}</span>
              <span className="tnum rounded-full bg-ink/[0.07] px-1.5 text-[11px] font-medium text-muted">{list.length}</span>
              <span className="tnum ml-auto truncate text-xs text-muted">{columnInfo?.(list, c)}</span>
            </header>
            <div className="flex min-h-[72px] flex-1 flex-col gap-2">
              {list.map((item) => (
                <KanbanCard key={item.id} dragging={dragId === item.id}
                  onStart={(el, x, y) => start(item.id, el, x, y, c.id)} onMove={move} onEnd={end}
                  onClick={() => { if (!justDragged.current) onCardClick?.(item) }}>
                  {renderCard(item)}
                </KanbanCard>
              ))}
              {list.length === 0 && <div className="flex flex-1 items-center justify-center rounded-[12px] border border-dashed border-line py-5 text-xs text-faint">Déposer ici</div>}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function KanbanCard({ children, dragging, onStart, onMove, onEnd, onClick }: {
  children: ReactNode; dragging: boolean
  onStart: (el: HTMLElement, x: number, y: number) => void; onMove: (x: number, y: number) => void; onEnd: () => void; onClick: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const cb = useRef({ onStart, onMove, onEnd }); cb.current = { onStart, onMove, onEnd }

  useEffect(() => {
    const el = ref.current!
    let timer = 0, active = false, sx = 0, sy = 0
    // Doigt : appui long puis déplacement (le défilement reste libre avant l'appui long).
    const ts = (e: TouchEvent) => {
      const t = e.touches[0]; sx = t.clientX; sy = t.clientY
      timer = window.setTimeout(() => { active = true; cb.current.onStart(el, sx, sy) }, 230)
    }
    const tm = (e: TouchEvent) => {
      const t = e.touches[0]
      if (active) { e.preventDefault(); cb.current.onMove(t.clientX, t.clientY) }
      else if (Math.hypot(t.clientX - sx, t.clientY - sy) > 9) clearTimeout(timer)
    }
    const te = (e: TouchEvent) => { clearTimeout(timer); if (active) { active = false; e.preventDefault(); cb.current.onEnd() } }
    // Souris : glisser dès 5 px.
    const pd = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      sx = e.clientX; sy = e.clientY
      const pm = (ev: PointerEvent) => {
        if (!active && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 5) { active = true; cb.current.onStart(el, sx, sy) }
        if (active) cb.current.onMove(ev.clientX, ev.clientY)
      }
      const pu = () => { removeEventListener('pointermove', pm); removeEventListener('pointerup', pu); if (active) { active = false; cb.current.onEnd() } }
      addEventListener('pointermove', pm); addEventListener('pointerup', pu)
    }
    el.addEventListener('touchstart', ts, { passive: true })
    el.addEventListener('touchmove', tm, { passive: false })
    el.addEventListener('touchend', te); el.addEventListener('touchcancel', te)
    el.addEventListener('pointerdown', pd)
    return () => {
      clearTimeout(timer)
      el.removeEventListener('touchstart', ts); el.removeEventListener('touchmove', tm)
      el.removeEventListener('touchend', te); el.removeEventListener('touchcancel', te)
      el.removeEventListener('pointerdown', pd)
    }
  }, [])

  return (
    <div ref={ref} data-kcard onClick={onClick} onContextMenu={(e) => e.preventDefault()}
      className={cx('cursor-grab rounded-[12px] border border-line bg-surface p-3 shadow-card transition select-none [-webkit-touch-callout:none] hover:border-faint/60 active:cursor-grabbing', dragging && 'opacity-30')}>
      {children}
    </div>
  )
}
