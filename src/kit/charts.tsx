// Indicateurs et graphiques SVG sans dépendance.
import { useId, useRef, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react'
import { cx } from './core'
import { Card } from './ui'

/* ---------- KPI ---------- */
export function Kpi({ label, value, delta, deltaLabel, icon: Icon, spark, invert, onClick }: {
  label: string; value: ReactNode; delta?: number; deltaLabel?: string; icon?: LucideIcon; spark?: number[]; invert?: boolean; onClick?: () => void
}) {
  const good = delta == null ? true : invert ? delta <= 0 : delta >= 0
  return (
    <Card onClick={onClick} className="relative overflow-hidden">
      <div className="flex items-center justify-between gap-2">
        <span className="line-clamp-2 text-[13px] leading-tight font-medium text-muted">{label}</span>
        {Icon && <span className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent sm:flex"><Icon size={16} /></span>}
      </div>
      <div className="tnum mt-2 truncate font-display text-[24px] sm:text-[28px] leading-none font-semibold tracking-tight">{value}</div>
      <div className="mt-3 flex min-h-6 items-end justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-xs">
          {delta != null && (
            <span className={cx('inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold whitespace-nowrap', good ? 'bg-ok-soft text-ok' : 'bg-danger-soft text-danger')}>
              {delta >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{Math.abs(delta).toLocaleString('fr-FR')} %
            </span>
          )}
          {deltaLabel && <span className="truncate text-muted">{deltaLabel}</span>}
        </div>
        {spark && <Sparkline data={spark} className="h-7 w-16 shrink-0 sm:h-8 sm:w-20" />}
      </div>
    </Card>
  )
}
export function KpiGrid({ children }: { children: ReactNode }) {
  return <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 [&>*]:min-w-0">{children}</div>
}

function path(points: [number, number][]) {
  if (points.length < 2) return ''
  let d = `M${points[0][0]},${points[0][1]}`
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i], mx = (x0 + x1) / 2
    d += ` C${mx},${y0} ${mx},${y1} ${x1},${y1}`
  }
  return d
}

export function Sparkline({ data, className, color = 'var(--accent)' }: { data: number[]; className?: string; color?: string }) {
  const id = useId()
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1
  const pts = data.map((v, i) => [(i / (data.length - 1)) * 100, 28 - ((v - min) / span) * 24] as [number, number])
  const d = path(pts)
  return (
    <svg viewBox="0 0 100 32" preserveAspectRatio="none" className={className} aria-hidden>
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".22" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      <path d={`${d} L100,32 L0,32 Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/* ---------- Courbe (aire) avec lecture au doigt ---------- */
export type Series = { name: string; data: number[]; color?: string }
export function AreaChart({ labels, series, height = 220, format = (n: number) => n.toLocaleString('fr-FR') }: { labels: string[]; series: Series[]; height?: number; format?: (n: number) => string }) {
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const W = 600, H = height, padT = 12, padB = 26
  const all = series.flatMap((s) => s.data)
  const max = niceMax(Math.max(...all, 1)), n = labels.length
  const x = (i: number) => (n === 1 ? W / 2 : (i / (n - 1)) * W)
  const y = (v: number) => padT + (1 - v / max) * (H - padT - padB)
  const colors = ['var(--accent)', 'var(--faint)', 'var(--info)', 'var(--ok)']
  const move = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect()
    setHover(Math.max(0, Math.min(n - 1, Math.round(((clientX - r.left) / r.width) * (n - 1)))))
  }
  const step = Math.ceil(n / 6)
  return (
    <div ref={ref} className="relative touch-pan-y select-none" onPointerMove={(e) => move(e.clientX)} onPointerDown={(e) => move(e.clientX)} onPointerLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block w-full overflow-visible" style={{ height }}>
        {[0, 0.5, 1].map((t) => <line key={t} x1="0" x2={W} y1={y(max * t)} y2={y(max * t)} stroke="var(--line)" strokeDasharray={t ? '3 5' : undefined} vectorEffect="non-scaling-stroke" />)}
        {series.map((s, si) => {
          const c = s.color ?? colors[si % colors.length]
          const d = path(s.data.map((v, i) => [x(i), y(v)]))
          return (
            <g key={s.name}>
              {si === 0 && <>
                <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".2" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
                <path d={`${d} L${W},${H - padB} L0,${H - padB} Z`} fill={`url(#${id})`} className="animate-fade" />
              </>}
              <path d={d} fill="none" stroke={c} strokeWidth={si === 0 ? 2.4 : 1.8} strokeDasharray={si === 0 ? undefined : '5 5'} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </g>
          )
        })}
        {hover != null && <line x1={x(hover)} x2={x(hover)} y1={padT} y2={H - padB} stroke="var(--faint)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />}
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-4 text-[11px] text-faint">
        {labels.map((l, i) => i % step === 0 && (
          <span key={i} className="absolute whitespace-nowrap" style={{ left: `${(x(i) / W) * 100}%`, transform: i === 0 ? 'none' : i === n - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }}>{l}</span>
        ))}
      </div>
      {hover != null && (
        <>
          {series.map((s, si) => <span key={s.name} className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface shadow" style={{ left: `${(x(hover) / W) * 100}%`, top: y(s.data[hover]), background: s.color ?? colors[si % colors.length] }} />)}
          <div className="pointer-events-none absolute top-0 z-10 rounded-[10px] bg-ink px-2.5 py-1.5 text-xs text-white shadow-pop" style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > n / 2 ? '-108%' : '8%'})` }}>
            <div className="mb-0.5 text-white/60">{labels[hover]}</div>
            {series.map((s) => <div key={s.name} className="tnum font-semibold whitespace-nowrap">{series.length > 1 && <span className="font-normal text-white/70">{s.name} · </span>}{format(s.data[hover])}</div>)}
          </div>
        </>
      )}
    </div>
  )
}
function niceMax(v: number) { const p = 10 ** Math.floor(Math.log10(v)); const f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p }

/* ---------- Barres ---------- */
export function BarChart({ data, height = 200, format = (n: number) => n.toLocaleString('fr-FR') }: { data: { label: string; value: number; color?: string }[]; height?: number; format?: (n: number) => string }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="flex items-end gap-1.5 sm:gap-2.5" style={{ height }} onPointerLeave={() => setHover(null)}>
      {data.map((d, i) => (
        <div key={i} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end" onPointerEnter={() => setHover(i)} onPointerDown={() => setHover(i)}>
          {hover === i && <span className="tnum pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 rounded-lg bg-ink px-2 py-1 text-xs font-semibold whitespace-nowrap text-white shadow-pop">{format(d.value)}</span>}
          <div className="w-full origin-bottom rounded-t-md transition-[filter,opacity]" style={{ height: `${Math.max(2, (d.value / max) * 86)}%`, background: d.color ?? 'var(--accent)', opacity: hover == null || hover === i ? 1 : 0.45, animation: `kit-grow .6s cubic-bezier(.2,.8,.2,1) ${i * 30}ms both` }} />
          <span className="mt-2 truncate text-center text-[11px] text-faint">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

/* ---------- Barres horizontales (classement) ---------- */
export function BarList({ data, format = (n: number) => n.toLocaleString('fr-FR') }: { data: { label: string; value: number; color?: string }[]; format?: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate">{d.label}</span><span className="tnum font-semibold">{format(d.value)}</span></div>
          <div className="h-1.5 overflow-hidden rounded-full bg-ink/[0.06]"><div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${(d.value / max) * 100}%`, background: d.color ?? 'var(--accent)' }} /></div>
        </div>
      ))}
    </div>
  )
}

/* ---------- Anneau (répartition) ---------- */
const PALETTE = ['var(--accent)', 'var(--info)', 'var(--ok)', 'var(--warn)', 'var(--danger)', 'var(--faint)']
export function Donut({ data, center, centerLabel, size = 168 }: { data: { label: string; value: number; color?: string }[]; center?: ReactNode; centerLabel?: string; size?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  const R = 42, C = 2 * Math.PI * R
  let acc = 0
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="-rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" stroke="var(--line)" strokeWidth="9" />
          {data.map((d, i) => {
            const len = (d.value / total) * C, off = acc; acc += len
            return <circle key={i} cx="50" cy="50" r={R} fill="none" stroke={d.color ?? PALETTE[i % PALETTE.length]} strokeWidth="9" strokeDasharray={`${Math.max(0, len - 1.2)} ${C}`} strokeDashoffset={-off} strokeLinecap="butt" className="animate-fade" style={{ animationDelay: `${i * 70}ms` }} />
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="tnum font-display text-2xl font-semibold">{center ?? total.toLocaleString('fr-FR')}</span>
          {centerLabel && <span className="text-xs text-muted">{centerLabel}</span>}
        </div>
      </div>
      <ul className="min-w-[130px] flex-1 space-y-2 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: d.color ?? PALETTE[i % PALETTE.length] }} />
            <span className="min-w-0 flex-1 truncate text-muted">{d.label}</span>
            <span className="tnum font-semibold">{Math.round((d.value / total) * 100)} %</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Anneau de progression (avancement, objectif). */
export function Ring({ value, size = 56, stroke = 6, children, color = 'var(--accent)' }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string }) {
  const R = (size - stroke) / 2, C = 2 * Math.PI * R, v = Math.max(0, Math.min(100, value))
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke="var(--line)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - v / 100)} style={{ transition: 'stroke-dashoffset .7s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      <span className="tnum absolute text-[12px] font-semibold">{children ?? `${Math.round(v)}%`}</span>
    </span>
  )
}
