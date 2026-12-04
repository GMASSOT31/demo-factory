// Tableau filtrable, formulaire piloté par un schéma, import et export CSV.
import { useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Download, SearchX, Trash2, Upload } from 'lucide-react'
import { cx, exportCsv, normalize, parseCsv } from './core'
import { Button, Card, EmptyState, Field, Input, Modal, SearchInput, Select, Textarea, toast, Toggle } from './ui'

/* ---------- Tableau ---------- */
export type Column<T> = {
  key: string; label: string
  /** Valeur brute : sert au tri, à la recherche et à l'export. */
  value: (row: T) => string | number | undefined | null
  /** Rendu personnalisé (sinon la valeur brute). */
  render?: (row: T) => ReactNode
  align?: 'right'
  /** Sur mobile : 'title' (ligne principale), 'sub' (ligne secondaire), 'side' (à droite), 'hide'. */
  mobile?: 'title' | 'sub' | 'side' | 'hide'
  sortable?: boolean
}
export type Filter<T> = { key: string; label: string; options: { value: string; label: string }[]; match: (row: T, value: string) => boolean }

export function DataTable<T extends { id: string }>({ rows, columns, filters = [], onRowClick, searchPlaceholder, exportName, toolbar, empty = 'Aucun résultat', pageSize = 12 }: {
  rows: T[]; columns: Column<T>[]; filters?: Filter<T>[]; onRowClick?: (row: T) => void; searchPlaceholder?: string
  /** Nom du fichier CSV : affiche le bouton d'export. */
  exportName?: string; toolbar?: ReactNode; empty?: string; pageSize?: number
}) {
  const [q, setQ] = useState('')
  const [fv, setFv] = useState<Record<string, string>>({})
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null)
  const [shown, setShown] = useState(pageSize)

  const out = useMemo(() => {
    const nq = normalize(q)
    let r = rows.filter((row) => (!nq || columns.some((c) => normalize(c.value(row)).includes(nq))) && filters.every((f) => !fv[f.key] || f.match(row, fv[f.key])))
    if (sort) {
      const col = columns.find((c) => c.key === sort.key)!
      r = [...r].sort((a, b) => {
        const va = col.value(a) ?? '', vb = col.value(b) ?? ''
        return (typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'fr', { numeric: true })) * sort.dir
      })
    }
    return r
  }, [rows, columns, filters, q, fv, sort])
  const page = out.slice(0, shown)
  const col = (m: Column<T>['mobile']) => columns.filter((c) => c.mobile === m)
  const cell = (c: Column<T>, row: T) => (c.render ? c.render(row) : (c.value(row) ?? '—'))
  const toggleSort = (key: string) => setSort((s) => (s?.key === key ? (s.dir === 1 ? { key, dir: -1 } : null) : { key, dir: 1 }))

  return (
    <div>
      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <SearchInput value={q} onChange={(v) => { setQ(v); setShown(pageSize) }} placeholder={searchPlaceholder} className="min-w-[180px] flex-1 sm:max-w-xs" />
        {filters.map((f) => (
          <Select key={f.key} value={fv[f.key] ?? ''} onChange={(e) => { setFv({ ...fv, [f.key]: e.target.value }); setShown(pageSize) }} aria-label={f.label} className="w-auto min-w-[9.5rem] flex-1 sm:flex-none">
            <option value="">{f.label}</option>
            {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        ))}
        <div className="ml-auto flex gap-2">
          {toolbar}
          {exportName && <Button icon={Download} onClick={() => { exportCsv(exportName, out, columns.map((c) => ({ label: c.label, value: c.value }))); toast('Export CSV téléchargé') }}><span className="hidden sm:inline">Exporter</span></Button>}
        </div>
      </div>

      <Card pad={false} className="overflow-hidden">
        {out.length === 0 ? <EmptyState icon={SearchX} title={empty} text={q || Object.values(fv).some(Boolean) ? 'Modifiez la recherche ou les filtres.' : undefined} /> : (
          <>
            {/* Ordinateur : tableau */}
            <table className="hidden w-full text-sm md:table print:table">
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  {columns.map((c) => (
                    <th key={c.key} className={cx('px-5 py-3 font-medium whitespace-nowrap', c.align === 'right' && 'text-right')}>
                      {c.sortable === false ? c.label : (
                        <button className="inline-flex items-center gap-1 hover:text-ink" onClick={() => toggleSort(c.key)}>
                          {c.label}{sort?.key === c.key && (sort.dir === 1 ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {page.map((row) => (
                  <tr key={row.id} onClick={() => onRowClick?.(row)} className={cx('border-b border-line/70 last:border-0', onRowClick && 'cursor-pointer transition-colors hover:bg-ink/[0.025]')}>
                    {columns.map((c) => <td key={c.key} className={cx('px-5 py-3.5', c.align === 'right' && 'tnum text-right')}>{cell(c, row)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            {/* Mobile : liste */}
            <ul className="divide-y divide-line/70 md:hidden print:hidden">
              {page.map((row) => (
                <li key={row.id} onClick={() => onRowClick?.(row)} className={cx('flex items-center gap-3 px-4 py-3.5', onRowClick && 'cursor-pointer active:bg-ink/[0.03]')}>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{(col('title').length ? col('title') : columns.slice(0, 1)).map((c) => <span key={c.key}>{cell(c, row)}</span>)}</div>
                    {col('sub').length > 0 && <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">{col('sub').map((c, i) => <span key={c.key} className="flex min-w-0 items-center gap-2">{i > 0 && <i className="h-[3px] w-[3px] shrink-0 rounded-full bg-faint" />}<span className="truncate">{cell(c, row)}</span></span>)}</div>}
                  </div>
                  {col('side').length > 0 && <div className="flex shrink-0 flex-col items-end gap-1 text-sm">{col('side').map((c) => <span key={c.key} className="tnum">{cell(c, row)}</span>)}</div>}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
      <div className="no-print mt-3 flex items-center justify-between text-[13px] text-muted">
        <span>{out.length} résultat{out.length > 1 ? 's' : ''}</span>
        {out.length > shown && <Button size="sm" variant="ghost" onClick={() => setShown((s) => s + pageSize)}>Afficher plus</Button>}
      </div>
    </div>
  )
}

/* ---------- Formulaire piloté par un schéma ---------- */
export type FieldDef = {
  name: string; label: string
  type?: 'text' | 'number' | 'email' | 'tel' | 'date' | 'time' | 'select' | 'textarea' | 'toggle'
  options?: (string | { value: string; label: string })[]
  required?: boolean; placeholder?: string; hint?: string; suffix?: string
  /** Demi-largeur (deux champs côte à côte). */
  half?: boolean
}
type Values = Record<string, any>

export function SmartForm({ fields, initial, onSubmit, submitLabel = 'Enregistrer', onCancel, onDelete }: {
  fields: FieldDef[]; initial?: Values; onSubmit: (v: Values) => void; submitLabel?: string; onCancel?: () => void; onDelete?: () => void
}) {
  const [v, setV] = useState<Values>(() => {
    const base: Values = {}
    for (const f of fields) base[f.name] = initial?.[f.name] ?? (f.type === 'toggle' ? false : f.type === 'select' && f.required ? optValue(f.options?.[0]) : '')
    return base
  })
  const set = (k: string, val: unknown) => setV((p) => ({ ...p, [k]: val }))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const out: Values = { ...initial, ...v } // les clés de `initial` absentes du schéma (id, lien vers un parent…) sont conservées
    for (const f of fields) if (f.type === 'number') out[f.name] = v[f.name] === '' ? 0 : Number(String(v[f.name]).replace(/[\s\u202f\u00a0€]/g, '').replace(',', '.')) || 0
    onSubmit(out)
  }
  return (
    <form onSubmit={submit}>
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        {fields.map((f) => (
          <Field key={f.name} label={f.type === 'toggle' ? undefined : f.label + (f.required ? '' : '')} hint={f.hint} className={f.half ? 'col-span-1' : 'col-span-2'}>
            {f.type === 'select' ? (
              <Select name={f.name} value={v[f.name]} required={f.required} onChange={(e) => set(f.name, e.target.value)}>
                {!f.required && <option value="">—</option>}
                {f.options?.map((o) => <option key={optValue(o)} value={optValue(o)}>{typeof o === 'string' ? o : o.label}</option>)}
              </Select>
            ) : f.type === 'textarea' ? (
              <Textarea name={f.name} value={v[f.name]} required={f.required} placeholder={f.placeholder} onChange={(e) => set(f.name, e.target.value)} />
            ) : f.type === 'toggle' ? (
              <Toggle checked={!!v[f.name]} onChange={(b) => set(f.name, b)} label={f.label} />
            ) : (
              <span className="relative block">
                <Input name={f.name} type={f.type === 'number' ? 'text' : f.type ?? 'text'} inputMode={f.type === 'number' ? 'decimal' : undefined} value={v[f.name]} required={f.required} placeholder={f.placeholder}
                  onChange={(e) => set(f.name, e.target.value)} className={f.suffix ? 'pr-10' : ''} />
                {f.suffix && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-faint">{f.suffix}</span>}
              </span>
            )}
          </Field>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-2">
        {onDelete && <Button variant="ghost" icon={Trash2} className="text-danger hover:text-danger" onClick={onDelete}>Supprimer</Button>}
        <span className="flex-1" />
        {onCancel && <Button onClick={onCancel}>Annuler</Button>}
        <Button type="submit" variant="primary">{submitLabel}</Button>
      </div>
    </form>
  )
}
const optValue = (o?: string | { value: string; label: string }) => (o == null ? '' : typeof o === 'string' ? o : o.value)

/** Fenêtre d'ajout ou de modification : le cas le plus courant, en une ligne. */
export function FormModal(p: { title: string; sub?: string; fields: FieldDef[]; initial?: Values; onSubmit: (v: Values) => void; onClose: () => void; onDelete?: () => void; submitLabel?: string }) {
  return (
    <Modal title={p.title} sub={p.sub} onClose={p.onClose}>
      <SmartForm fields={p.fields} initial={p.initial} submitLabel={p.submitLabel} onCancel={p.onClose} onDelete={p.onDelete} onSubmit={(v) => { p.onSubmit(v); p.onClose() }} />
    </Modal>
  )
}

/* ---------- Import CSV local ---------- */
export function CsvImport({ onRows, label = 'Importer' }: { onRows: (rows: Record<string, string>[]) => void; label?: string }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <input ref={ref} type="file" accept=".csv,text/csv" hidden onChange={async (e) => {
        const file = e.target.files?.[0]; e.target.value = ''
        if (!file) return
        const rows = parseCsv(await file.text())
        if (!rows.length) return toast('Fichier vide ou illisible', 'danger')
        onRows(rows)
      }} />
      <Button icon={Upload} onClick={() => ref.current?.click()}><span className="hidden sm:inline">{label}</span></Button>
    </>
  )
}
