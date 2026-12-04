// Modules métier : tâches, documents fictifs, calculateur, stock, impression, fil d'activité.
import { useMemo, useState, type ReactNode } from 'react'
import { Check, FileImage, FileSpreadsheet, FileText, Minus, Plus, Printer, Trash2, Upload, type LucideIcon } from 'lucide-react'
import { cx, dateFr, day, relativeDay, uid } from './core'
import { Badge, Button, Card, confirm, IconButton, Input, Modal, toast, type Tone } from './ui'

/* ---------- Tâches ---------- */
export type Task = { id: string; title: string; done: boolean; due?: string; tag?: string; who?: string }
export function TaskList({ tasks, onToggle, onAdd, onRemove, placeholder = 'Ajouter une tâche…' }: {
  tasks: Task[]; onToggle: (id: string) => void; onAdd?: (title: string) => void; onRemove?: (id: string) => void; placeholder?: string
}) {
  const [text, setText] = useState('')
  const sorted = useMemo(() => [...tasks].sort((a, b) => Number(a.done) - Number(b.done) || (a.due ?? '9').localeCompare(b.due ?? '9')), [tasks])
  return (
    <div>
      {onAdd && (
        <form className="mb-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onAdd(text.trim()); setText('') } }}>
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
          <Button type="submit" variant="primary" icon={Plus} disabled={!text.trim()}>Ajouter</Button>
        </form>
      )}
      <ul className="divide-y divide-line/70">
        {sorted.map((t) => {
          const late = !t.done && t.due != null && t.due < day()
          return (
            <li key={t.id} className="group flex items-center gap-3 py-2.5">
              <button role="checkbox" aria-checked={t.done} aria-label={t.title} onClick={() => onToggle(t.id)}
                className={cx('flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition active:scale-90', t.done ? 'border-accent bg-accent text-accent-ink' : 'border-faint hover:border-accent')}>
                {t.done && <Check size={13} strokeWidth={3} />}
              </button>
              <span className="min-w-0 flex-1">
                <span className={cx('block truncate text-sm transition', t.done && 'text-faint line-through')}>{t.title}</span>
                {(t.due || t.who) && <span className={cx('block truncate text-xs', late ? 'font-medium text-danger' : 'text-muted')}>{[t.due && relativeDay(t.due), t.who].filter(Boolean).join(' · ')}</span>}
              </span>
              {t.tag && <Badge>{t.tag}</Badge>}
              {onRemove && <IconButton icon={Trash2} label="Supprimer" onClick={() => onRemove(t.id)} className="h-8 w-8 opacity-60 lg:opacity-0 lg:group-hover:opacity-100" />}
            </li>
          )
        })}
        {tasks.length === 0 && <li className="py-8 text-center text-sm text-muted">Aucune tâche pour le moment</li>}
      </ul>
    </div>
  )
}

/* ---------- Documents fictifs ---------- */
export type Doc = { id: string; name: string; kind: 'pdf' | 'image' | 'sheet' | 'doc'; size: string; date: string; tag?: string }
const docIcon: Record<Doc['kind'], [LucideIcon, string]> = {
  pdf: [FileText, 'bg-danger-soft text-danger'], image: [FileImage, 'bg-info-soft text-info'], sheet: [FileSpreadsheet, 'bg-ok-soft text-ok'], doc: [FileText, 'bg-accent-soft text-accent'],
}
export function DocumentList({ docs, onAdd, onRemove }: { docs: Doc[]; onAdd?: (d: Doc) => void; onRemove?: (id: string) => void }) {
  const [open, setOpen] = useState<Doc | null>(null)
  const pick = (files: FileList | null) => {
    const f = files?.[0]; if (!f || !onAdd) return
    const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
    const kind: Doc['kind'] = ext === 'pdf' ? 'pdf' : ['png', 'jpg', 'jpeg', 'heic', 'webp'].includes(ext) ? 'image' : ['csv', 'xls', 'xlsx'].includes(ext) ? 'sheet' : 'doc'
    onAdd({ id: uid(), name: f.name, kind, size: f.size > 1e6 ? `${(f.size / 1e6).toFixed(1)} Mo` : `${Math.max(1, Math.round(f.size / 1e3))} Ko`, date: day() })
    toast('Document ajouté')
  }
  return (
    <div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {docs.map((d) => {
          const [Icon, cls] = docIcon[d.kind]
          return (
            <li key={d.id}>
              <button onClick={() => setOpen(d)} className="flex w-full items-center gap-3 rounded-[12px] border border-line bg-surface p-3 text-left transition hover:border-faint/60 active:scale-[0.99]">
                <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]', cls)}><Icon size={18} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{d.name}</span>
                  <span className="block truncate text-xs text-muted">{d.size} · {dateFr(d.date)}</span>
                </span>
                {d.tag && <Badge>{d.tag}</Badge>}
              </button>
            </li>
          )
        })}
        {onAdd && (
          <li>
            <label className="flex h-full min-h-[66px] cursor-pointer items-center justify-center gap-2 rounded-[12px] border border-dashed border-faint/70 text-sm font-medium text-muted transition hover:border-accent hover:text-accent">
              <Upload size={16} /> Ajouter un document
              <input type="file" hidden onChange={(e) => { pick(e.target.files); e.target.value = '' }} />
            </label>
          </li>
        )}
      </ul>
      {open && (
        <Modal title={open.name} sub={`${open.size} · ajouté le ${dateFr(open.date)}`} onClose={() => setOpen(null)}
          footer={<>
            {onRemove && <Button variant="ghost" icon={Trash2} className="mr-auto text-danger" onClick={async () => { if (await confirm({ title: 'Supprimer ce document ?', danger: true, confirm: 'Supprimer' })) { onRemove(open.id); setOpen(null); toast('Document supprimé') } }}>Supprimer</Button>}
            <Button onClick={() => setOpen(null)}>Fermer</Button>
          </>}>
          <div className="rounded-[12px] border border-line bg-bg p-6">
            <div className="mx-auto max-w-[260px] space-y-2.5 rounded-lg bg-surface p-5 shadow-card">
              <div className="h-2.5 w-2/5 rounded bg-ink/15" />
              {[90, 100, 78, 96, 60].map((w, i) => <div key={i} className="h-1.5 rounded bg-ink/[0.07]" style={{ width: `${w}%` }} />)}
              <div className="h-14 rounded bg-accent-soft" />
              {[100, 84].map((w, i) => <div key={i} className="h-1.5 rounded bg-ink/[0.07]" style={{ width: `${w}%` }} />)}
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-muted">Aperçu simulé — document fictif de démonstration.</p>
        </Modal>
      )}
    </div>
  )
}

/* ---------- Calculateur métier ---------- */
export type CalcInput = { name: string; label: string; min: number; max: number; step?: number; value: number; unit?: string; type?: 'slider' | 'number' } | { name: string; label: string; type: 'select'; value: string; options: { value: string; label: string }[] }
export type CalcResult = { label: string; value: string; strong?: boolean; tone?: Tone }
/** Entrées à gauche, résultats calculés en direct à droite. `compute` reçoit les valeurs courantes. */
export function Calculator({ inputs, compute, values, onChange, title = 'Résultat', footer }: {
  inputs: CalcInput[]; compute: (v: Record<string, any>) => CalcResult[]; title?: string; footer?: ReactNode
  /** Facultatif : état contrôlé (pour enregistrer une simulation). */
  values?: Record<string, any>; onChange?: (v: Record<string, any>) => void
}) {
  const [inner, setInner] = useState<Record<string, any>>(() => Object.fromEntries(inputs.map((i) => [i.name, i.value])))
  const v = values ?? inner
  const set = (k: string, val: any) => { const n = { ...v, [k]: val }; onChange ? onChange(n) : setInner(n) }
  const results = compute(v)
  const main = results.find((r) => r.strong) ?? results[0]
  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
      <Card className="space-y-5">
        {inputs.map((i) => i.type === 'select' ? (
          <label key={i.name} className="block">
            <span className="mb-2 block text-sm font-medium">{i.label}</span>
            <div className="flex flex-wrap gap-1.5">
              {i.options.map((o) => (
                <button key={o.value} type="button" onClick={() => set(i.name, o.value)} className={cx('rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition active:scale-95', v[i.name] === o.value ? 'border-accent bg-accent text-accent-ink' : 'border-line text-muted hover:text-ink')}>{o.label}</button>
              ))}
            </div>
          </label>
        ) : (
          <div key={i.name}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label htmlFor={`calc-${i.name}`} className="text-sm font-medium">{i.label}</label>
              <span className="flex items-center gap-1 rounded-ctl border border-line bg-surface pr-2.5 focus-within:border-accent">
                <input inputMode="decimal" aria-label={i.label} value={v[i.name]} onChange={(e) => set(i.name, Number(e.target.value.replace(',', '.').replace(/[^\d.]/g, '')) || 0)} className="tnum h-9 w-24 bg-transparent px-2.5 text-right text-sm font-semibold outline-none" />
                {i.unit && <span className="text-sm text-muted">{i.unit}</span>}
              </span>
            </div>
            {i.type !== 'number' && <input id={`calc-${i.name}`} type="range" min={i.min} max={i.max} step={i.step ?? 1} value={v[i.name]} onChange={(e) => set(i.name, Number(e.target.value))} className="h-1.5 w-full cursor-pointer accent-[var(--accent)]" />}
          </div>
        ))}
      </Card>
      <div className="flex flex-col rounded-card bg-ink text-white shadow-card">
        <div className="p-5 pb-4">
          <p className="text-[13px] text-white/60">{main?.label ?? title}</p>
          <p className="tnum mt-1 font-display text-[38px] leading-none font-semibold tracking-tight">{main?.value}</p>
        </div>
        <ul className="flex-1 space-y-0 px-5 pb-2">
          {results.filter((r) => r !== main).map((r) => (
            <li key={r.label} className="flex items-center justify-between gap-3 border-t border-white/10 py-3 text-sm">
              <span className="text-white/65">{r.label}</span><span className="tnum font-semibold">{r.value}</span>
            </li>
          ))}
        </ul>
        {footer && <div className="border-t border-white/10 p-4">{footer}</div>}
      </div>
    </div>
  )
}

/* ---------- Stock : pas à pas ---------- */
export function Stepper({ value, onChange, min = 0 }: { value: number; onChange: (v: number) => void; min?: number }) {
  return (
    <span className="inline-flex items-center rounded-ctl border border-line bg-surface" onClick={(e) => e.stopPropagation()}>
      <button aria-label="Retirer" onClick={() => onChange(Math.max(min, value - 1))} className="flex h-8 w-8 items-center justify-center text-muted hover:text-ink active:scale-90"><Minus size={14} /></button>
      <span className="tnum w-9 text-center text-sm font-semibold">{value}</span>
      <button aria-label="Ajouter" onClick={() => onChange(value + 1)} className="flex h-8 w-8 items-center justify-center text-muted hover:text-ink active:scale-90"><Plus size={14} /></button>
    </span>
  )
}
/** Niveau de stock par rapport au seuil d'alerte. */
export function StockBadge({ qty, min }: { qty: number; min: number }) {
  return qty <= 0 ? <Badge tone="danger" dot>Rupture</Badge> : qty <= min ? <Badge tone="warn" dot>Stock bas</Badge> : <Badge tone="ok" dot>En stock</Badge>
}

/* ---------- Impression / PDF ---------- */
export function PrintButton({ label = 'Imprimer / PDF' }: { label?: string }) {
  return <Button icon={Printer} onClick={() => window.print()}><span className="hidden sm:inline">{label}</span></Button>
}

/* ---------- Fil d'activité ---------- */
export function Timeline({ items }: { items: { id: string; title: ReactNode; sub?: ReactNode; date?: string; icon?: LucideIcon; tone?: Tone }[] }) {
  return (
    <ol className="relative space-y-4 before:absolute before:top-2 before:bottom-2 before:left-[13px] before:w-px before:bg-line">
      {items.map((it) => (
        <li key={it.id} className="relative flex gap-3">
          <span className={cx('z-[1] flex h-7 w-7 shrink-0 items-center justify-center rounded-full ring-4 ring-surface', it.tone === 'ok' ? 'bg-ok-soft text-ok' : it.tone === 'warn' ? 'bg-warn-soft text-warn' : it.tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-accent-soft text-accent')}>
            {it.icon ? <it.icon size={13} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <p className="text-sm">{it.title}</p>
            {(it.sub || it.date) && <p className="mt-0.5 text-xs text-muted">{it.sub}{it.sub && it.date ? ' · ' : ''}{it.date && relativeDay(it.date)}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
