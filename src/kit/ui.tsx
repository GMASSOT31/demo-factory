// Composants de base : boutons, cartes, champs, fenêtres, notifications, confirmations.
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, Check, ChevronDown, Info, Search, X, type LucideIcon } from 'lucide-react'
import { cx, initials } from './core'

export type Tone = 'neutral' | 'accent' | 'ok' | 'warn' | 'danger' | 'info'
export const toneClass: Record<Tone, string> = {
  neutral: 'bg-ink/[0.06] text-muted',
  accent: 'bg-accent-soft text-accent',
  ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
}
export const toneDot: Record<Tone, string> = { neutral: 'bg-faint', accent: 'bg-accent', ok: 'bg-ok', warn: 'bg-warn', danger: 'bg-danger', info: 'bg-info' }

/* ---------- Bouton ---------- */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger'; size?: 'sm' | 'md' | 'lg'; icon?: LucideIcon; block?: boolean
}
export function Button({ variant = 'secondary', size = 'md', icon: Icon, block, className, children, ...p }: BtnProps) {
  return (
    <button
      type="button"
      {...p}
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-ctl font-medium whitespace-nowrap select-none transition duration-150 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45',
        size === 'sm' && 'h-8 px-3 text-[13px]', size === 'md' && 'h-10 px-4 text-sm', size === 'lg' && 'h-12 px-6 text-[15px]',
        variant === 'primary' && 'bg-accent text-accent-ink shadow-[0_1px_2px_rgba(0,0,0,.12),inset_0_1px_0_rgba(255,255,255,.16)] hover:brightness-110',
        variant === 'secondary' && 'border border-line bg-surface text-ink shadow-card hover:bg-bg',
        variant === 'ghost' && 'text-muted hover:bg-ink/[0.05] hover:text-ink',
        variant === 'soft' && 'bg-accent-soft text-accent hover:brightness-[0.97]',
        variant === 'danger' && 'bg-danger text-white hover:brightness-110',
        block && 'w-full', className,
      )}
    >
      {Icon && <Icon size={size === 'sm' ? 15 : 17} strokeWidth={2} />}
      {children}
    </button>
  )
}
export function IconButton({ icon: Icon, label, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return (
    <button type="button" aria-label={label} title={label} {...p}
      className={cx('inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-ctl text-muted transition hover:bg-ink/[0.06] hover:text-ink active:scale-95', className)}>
      <Icon size={18} />
    </button>
  )
}

/* ---------- Carte, badge, avatar ---------- */
export function Card({ className, children, onClick, pad = true }: { className?: string; children: ReactNode; onClick?: () => void; pad?: boolean }) {
  return (
    <div onClick={onClick}
      className={cx('rounded-card border border-line bg-surface shadow-card', pad && 'p-5', onClick && 'cursor-pointer transition hover:border-faint/60 hover:shadow-md active:scale-[0.995]', className)}>
      {children}
    </div>
  )
}
export function CardTitle({ children, action, sub }: { children: ReactNode; action?: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="truncate text-[15px] font-semibold">{children}</h3>
        {sub && <p className="mt-0.5 text-[13px] text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  )
}
export function Badge({ tone = 'neutral', children, dot, className }: { tone?: Tone; children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap', toneClass[tone], className)}>
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full', toneDot[tone])} />}
      {children}
    </span>
  )
}
export function Avatar({ name, size = 36, className }: { name: string; size?: number; className?: string }) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360
  return (
    <span className={cx('inline-flex shrink-0 items-center justify-center rounded-full font-semibold', className)}
      style={{ width: size, height: size, fontSize: size * 0.38, background: `oklch(0.93 0.045 ${h})`, color: `oklch(0.42 0.11 ${h})` }}>
      {initials(name)}
    </span>
  )
}
export function Progress({ value, tone = 'accent', className }: { value: number; tone?: Tone; className?: string }) {
  return (
    <div className={cx('h-1.5 w-full overflow-hidden rounded-full bg-ink/[0.07]', className)}>
      <div className={cx('h-full rounded-full transition-[width] duration-500', toneDot[tone])} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

/* ---------- Champs ---------- */
const ctl = 'w-full rounded-ctl border border-line bg-surface px-3 text-sm text-ink shadow-[inset_0_1px_1px_rgba(0,0,0,.02)] outline-none transition placeholder:text-faint focus:border-accent focus:ring-4 focus:ring-accent/12'
export function Field({ label, hint, children, className }: { label?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block min-w-0', className)}>
      {label && <span className="mb-1.5 block text-[13px] font-medium text-ink/80">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}
export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={cx(ctl, 'h-10', className)} />
export const Textarea = ({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={3} {...p} className={cx(ctl, 'py-2.5', className)} />
export function Select({ className, children, ...p }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className={cx('relative block', className)}>
      <select {...p} className={cx(ctl, 'h-10 appearance-none pr-9')}>{children}</select>
      <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-faint" />
    </span>
  )
}
export function SearchInput({ value, onChange, placeholder = 'Rechercher…', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <span className={cx('relative block', className)}>
      <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-faint" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={cx(ctl, 'h-10 pl-9')} />
    </span>
  )
}
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="inline-flex items-center gap-3 text-sm">
      <span className={cx('relative h-6 w-10 rounded-full transition-colors', checked ? 'bg-accent' : 'bg-ink/15')}>
        <span className={cx('absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', checked && 'translate-x-4')} />
      </span>
      {label}
    </button>
  )
}
/** Sélecteur segmenté (onglets compacts). */
export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div className={cx('no-scrollbar inline-flex max-w-full gap-0.5 overflow-x-auto rounded-ctl bg-ink/[0.05] p-1', className)}>
      {options.map((o) => (
        <button key={o.value} type="button" onClick={() => onChange(o.value)}
          className={cx('rounded-[calc(var(--radius-sm)-3px)] px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition', value === o.value ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ---------- En-tête de page, état vide ---------- */
export function PageHeader({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-[26px] leading-tight font-semibold sm:text-[30px]">{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {actions && <div className="no-print flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
export function EmptyState({ icon: Icon = Info, title, text, action }: { icon?: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-ink/[0.05] text-muted"><Icon size={20} /></span>
      <p className="font-medium">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* ---------- Fenêtres : Modal (feuille basse sur mobile) et Drawer (fiche latérale) ---------- */
function useOverlay(onClose: () => void) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = prev }
  }, []) // eslint-disable-line
}
export function Modal({ title, sub, onClose, children, footer, wide }: { title?: ReactNode; sub?: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useOverlay(onClose)
  return createPortal(
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-fade bg-ink/35 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cx('relative flex max-h-[92dvh] w-full animate-sheet flex-col rounded-t-[22px] bg-surface shadow-pop sm:rounded-card', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')}>
        <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-ink/15 sm:hidden" />
        {(title || sub) && (
          <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-1 sm:px-6 sm:pt-5">
            <div className="min-w-0">
              <h2 className="text-lg font-semibold">{title}</h2>
              {sub && <p className="mt-0.5 text-sm text-muted">{sub}</p>}
            </div>
            <IconButton icon={X} label="Fermer" onClick={onClose} className="-mt-1 -mr-2" />
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
export function Drawer({ title, sub, onClose, children, footer, actions }: { title?: ReactNode; sub?: ReactNode; onClose: () => void; children: ReactNode; footer?: ReactNode; actions?: ReactNode }) {
  useOverlay(onClose)
  return createPortal(
    <div className="no-print fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 animate-fade bg-ink/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative flex h-full w-full animate-drawer flex-col bg-surface shadow-pop sm:max-w-[460px]">
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold">{title}</h2>
            {sub && <div className="mt-0.5 text-sm text-muted">{sub}</div>}
          </div>
          <div className="flex items-center gap-0.5">{actions}<IconButton icon={X} label="Fermer" onClick={onClose} /></div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-line px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
/** Ligne « libellé : valeur » pour les fiches détaillées. */
export function DetailRow({ label, children, icon: Icon }: { label: string; children: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex items-start gap-3 border-b border-line/70 py-3 text-sm last:border-0">
      {Icon && <Icon size={16} className="mt-0.5 shrink-0 text-faint" />}
      <span className="w-28 shrink-0 text-muted">{label}</span>
      <span className="min-w-0 flex-1 font-medium break-words">{children}</span>
    </div>
  )
}

/* ---------- Menu déroulant ---------- */
export function Menu({ trigger, items, align = 'right' }: { trigger: ReactNode; items: ({ label: string; icon?: LucideIcon; onClick: () => void; danger?: boolean } | null)[]; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const f = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('pointerdown', f)
    return () => document.removeEventListener('pointerdown', f)
  }, [open])
  return (
    <div ref={ref} className="relative">
      <div onClick={(e) => { e.stopPropagation(); setOpen((o) => !o) }}>{trigger}</div>
      {open && (
        <div className={cx('absolute z-30 mt-1.5 min-w-52 animate-in rounded-[14px] border border-line bg-surface p-1.5 shadow-pop', align === 'right' ? 'right-0' : 'left-0')}>
          {items.map((it, i) => it === null ? <div key={i} className="my-1 h-px bg-line" /> : (
            <button key={i} type="button" onClick={(e) => { e.stopPropagation(); setOpen(false); it.onClick() }}
              className={cx('flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-ink/[0.05]', it.danger ? 'text-danger' : 'text-ink')}>
              {it.icon && <it.icon size={16} className={it.danger ? '' : 'text-muted'} />}{it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------- Notifications et confirmations globales (monter <KitHost /> une fois) ---------- */
type ToastItem = { id: number; text: string; tone: Tone }
type ConfirmReq = { title: string; text?: string; confirm?: string; danger?: boolean; resolve: (ok: boolean) => void }
let pushToast: (t: ToastItem) => void = () => {}
let askConfirm: (c: ConfirmReq) => void = () => {}
let seq = 0
/** Notification visuelle brève. */
export function toast(text: string, tone: Tone = 'ok') { pushToast({ id: ++seq, text, tone }) }
/** Demande de confirmation : `if (await confirm({ title: 'Supprimer ?', danger: true })) …` */
export function confirm(o: Omit<ConfirmReq, 'resolve'>) { return new Promise<boolean>((resolve) => askConfirm({ ...o, resolve })) }

export function KitHost() {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [req, setReq] = useState<ConfirmReq | null>(null)
  useEffect(() => {
    pushToast = (t) => { setToasts((p) => [...p.slice(-2), t]); setTimeout(() => setToasts((p) => p.filter((x) => x.id !== t.id)), 2800) }
    askConfirm = setReq
  }, [])
  const answer = (ok: boolean) => { req?.resolve(ok); setReq(null) }
  return createPortal(
    <>
      <div className="no-print pointer-events-none fixed inset-x-0 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} role="status" className="pointer-events-auto flex max-w-full animate-in items-center gap-2.5 rounded-full bg-ink py-2.5 pr-4 pl-3 text-sm font-medium text-white shadow-pop">
            <span className={cx('flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white', toneDot[t.tone === 'neutral' ? 'info' : t.tone])}>
              {t.tone === 'danger' || t.tone === 'warn' ? <AlertTriangle size={12} /> : <Check size={13} strokeWidth={3} />}
            </span>
            <span className="truncate">{t.text}</span>
          </div>
        ))}
      </div>
      {req && (
        <Modal title={req.title} onClose={() => answer(false)}
          footer={<><Button onClick={() => answer(false)}>Annuler</Button><Button variant={req.danger ? 'danger' : 'primary'} onClick={() => answer(true)}>{req.confirm ?? 'Confirmer'}</Button></>}>
          <p className="text-sm text-muted">{req.text ?? 'Cette action est immédiate.'}</p>
        </Modal>
      )}
    </>,
    document.body,
  )
}
