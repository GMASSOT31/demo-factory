// Socle : configuration, persistance locale, session de démonstration, navigation, formats, CSV.
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react'
import raw from '../../demo.config.json'

export const config = raw as {
  slug: string; name: string; tagline: string; description: string; color: string; public: boolean; ogPath?: string
}

export const DEMO_USER = { login: 'gaby', password: 'gaby', name: 'Gaby' }

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')
export const uid = () => Math.random().toString(36).slice(2, 10)

/* ---------- Persistance (localStorage, préfixée par l'application) ---------- */
const PREFIX = `df:${config.slug}:`
const mem = new Map<string, unknown>()
const subs = new Map<string, Set<() => void>>()

function read<T>(key: string, initial: T): T {
  if (mem.has(key)) return mem.get(key) as T
  let v = initial
  try {
    const s = localStorage.getItem(PREFIX + key)
    if (s != null) v = JSON.parse(s) as T
  } catch { /* stockage indisponible : données en mémoire */ }
  mem.set(key, v)
  return v
}
function write<T>(key: string, v: T) {
  mem.set(key, v)
  try { localStorage.setItem(PREFIX + key, JSON.stringify(v)) } catch { /* idem */ }
  subs.get(key)?.forEach((f) => f())
}

/** Valeur persistante partagée entre tous les composants qui utilisent la même clé. */
export function usePersistent<T>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] {
  const subscribe = useCallback((f: () => void) => {
    if (!subs.has(key)) subs.set(key, new Set())
    subs.get(key)!.add(f)
    return () => { subs.get(key)!.delete(f) }
  }, [key])
  const value = useSyncExternalStore(subscribe, () => read(key, initial))
  const set = useCallback((v: T | ((p: T) => T)) => {
    const prev = read(key, initial)
    write(key, typeof v === 'function' ? (v as (p: T) => T)(prev) : v)
  }, [key]) // eslint-disable-line
  return [value, set]
}

/** Collection persistante avec ajout, modification, suppression. */
export function useCollection<T extends { id: string }>(key: string, seed: T[]) {
  const [items, setItems] = usePersistent<T[]>(key, seed)
  return useMemo(() => ({
    items,
    get: (id?: string | null) => items.find((i) => i.id === id),
    add: (item: Omit<T, 'id'> & { id?: string }) => {
      const full = { ...item, id: item.id ?? uid() } as T
      setItems((p) => [full, ...p])
      return full
    },
    update: (id: string, patch: Partial<T>) => setItems((p) => p.map((i) => (i.id === id ? { ...i, ...patch } : i))),
    remove: (id: string) => setItems((p) => p.filter((i) => i.id !== id)),
    set: setItems,
  }), [items, setItems])
}

/** Efface toutes les données de cette démonstration (pas la session) et recharge. */
export function resetDemo() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(PREFIX) && k !== PREFIX + 'auth').forEach((k) => localStorage.removeItem(k))
  } catch { /* rien */ }
  location.reload()
}

/* ---------- Session de démonstration ---------- */
export function useAuth() {
  const [authed, setAuthed] = usePersistent<boolean>('auth', false)
  return {
    authed,
    login: (l: string, p: string) => {
      const ok = l.trim().toLowerCase() === DEMO_USER.login && p === DEMO_USER.password
      if (ok) setAuthed(true)
      return ok
    },
    logout: () => setAuthed(false),
  }
}

/* ---------- Navigation par fragment : #/page/parametre ---------- */
const hashSubscribe = (f: () => void) => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }
export function useRoute(defaultPage = '') {
  const hash = useSyncExternalStore(hashSubscribe, () => location.hash)
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const page = parts[0] || defaultPage
  useEffect(() => { window.scrollTo(0, 0) }, [page])
  return { page, param: parts[1] as string | undefined, parts }
}
export const go = (path: string) => { location.hash = '#/' + path.replace(/^[#/]+/, '') }

/* ---------- Formats français ---------- */
const eur0 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const eur2 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const num = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
export const money = (n: number, cents = false) => (cents ? eur2 : eur0).format(n || 0)
export const number = (n: number) => num.format(n || 0)
export const percent = (n: number) => `${num.format(n)} %`
export const compact = (n: number) => new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0)

/** Date ISO (AAAA-MM-JJ) décalée de n jours par rapport à aujourd'hui : garde les données fictives toujours actuelles. */
export function day(offset = 0): string {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset)
  return iso(d)
}
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parseDay = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1, 12) }
export function dateFr(s?: string, style: 'short' | 'long' | 'day' = 'short') {
  if (!s) return '—'
  const d = parseDay(s)
  if (style === 'long') return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  if (style === 'day') return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })
}
export function relativeDay(s?: string) {
  if (!s) return '—'
  const diff = Math.round((parseDay(s).getTime() - parseDay(day()).getTime()) / 86400000)
  if (diff === 0) return "Aujourd'hui"
  if (diff === 1) return 'Demain'
  if (diff === -1) return 'Hier'
  if (diff > 1 && diff < 7) return `Dans ${diff} jours`
  if (diff < -1 && diff > -7) return `Il y a ${-diff} jours`
  return dateFr(s)
}
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('')
export const normalize = (s: unknown) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

/* ---------- CSV (séparateur point-virgule, lisible par Excel en français) ---------- */
export type CsvColumn<T> = { label: string; value: (row: T) => unknown }
export function toCsv<T>(rows: T[], columns: CsvColumn<T>[]) {
  const cell = (v: unknown) => { const s = String(v ?? ''); return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  return [columns.map((c) => cell(c.label)).join(';'), ...rows.map((r) => columns.map((c) => cell(c.value(r))).join(';'))].join('\r\n')
}
export function download(filename: string, content: string, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob(['﻿' + content], { type }))
  const a = document.createElement('a'); a.href = url; a.download = filename
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export function exportCsv<T>(filename: string, rows: T[], columns: CsvColumn<T>[]) { download(filename, toCsv(rows, columns)) }

/** Lit un CSV (virgule ou point-virgule, guillemets) et renvoie une liste d'objets indexés par l'en-tête. */
export function parseCsv(text: string): Record<string, string>[] {
  const t = text.replace(/^﻿/, '')
  const first = t.split(/\r?\n/)[0] ?? ''
  const sep = (first.match(/;/g)?.length ?? 0) >= (first.match(/,/g)?.length ?? 0) ? ';' : ','
  const rows: string[][] = []; let row: string[] = []; let cur = ''; let q = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++ } else q = false } else cur += c }
    else if (c === '"') q = true
    else if (c === sep) { row.push(cur); cur = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; rows.push(row); row = [] }
    else cur += c
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  const [head, ...body] = rows.filter((r) => r.some((c) => c.trim()))
  if (!head) return []
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])))
}
