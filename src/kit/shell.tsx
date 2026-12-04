// Connexion de démonstration et coquille de l'application (barre latérale, onglets mobiles).
import { useState, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, LogOut, MoreHorizontal, RotateCcw, type LucideIcon } from 'lucide-react'
import { config, cx, DEMO_USER, go, resetDemo, useAuth } from './core'
import { Avatar, Button, confirm, Field, Input, Menu, Modal } from './ui'

/** Pictogramme de marque : icône du métier sur fond d'accent. */
export function BrandMark({ icon: Icon, size = 36 }: { icon?: LucideIcon; size?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center bg-accent text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,.25),0_1px_2px_rgba(0,0,0,.15)]"
      style={{ width: size, height: size, borderRadius: size * 0.3 }}>
      {Icon ? <Icon size={size * 0.52} strokeWidth={2.1} /> : <span className="font-display font-bold" style={{ fontSize: size * 0.5 }}>{config.name[0]}</span>}
    </span>
  )
}

/* ---------- Écran de connexion ---------- */
export function Login({ icon, points, onLogin }: { icon?: LucideIcon; points?: string[]; onLogin: (l: string, p: string) => boolean }) {
  const [l, setL] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState(0)
  const submit = (e: FormEvent) => { e.preventDefault(); if (!onLogin(l, p)) setErr((n) => n + 1) }
  return (
    <div className="grid min-h-full lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-accent p-12 text-accent-ink lg:flex lg:flex-col lg:justify-between">
        <LoginArt />
        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            {icon ? (() => { const I = icon; return <I size={20} /> })() : <span className="font-display text-lg font-bold">{config.name[0]}</span>}
          </span>
          <span className="font-display text-xl font-semibold">{config.name}</span>
        </div>
        <div className="relative max-w-md">
          <p className="font-display text-[40px] leading-[1.1] font-semibold">{config.tagline}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-white/75">{config.description}</p>
          {points && (
            <ul className="mt-8 space-y-3 text-sm text-white/85">
              {points.map((t) => <li key={t} className="flex items-center gap-3"><span className="h-1.5 w-1.5 rounded-full bg-white/70" />{t}</li>)}
            </ul>
          )}
        </div>
        <p className="relative text-xs text-white/50">Version de démonstration · données fictives</p>
      </div>
      <div className="flex flex-col items-center justify-center px-6 py-10">
        <form onSubmit={submit} key={err} className={cx('w-full max-w-[360px] animate-in', err > 0 && 'animate-shake')}>
          <div className="mb-8 lg:hidden"><BrandMark icon={icon} size={52} /></div>
          <h1 className="text-[28px] leading-tight font-semibold">Bienvenue sur <span className="text-accent">{config.name}</span></h1>
          <p className="mt-2 text-sm text-muted lg:hidden">{config.tagline}</p>
          <p className="mt-2 hidden text-sm text-muted lg:block">Connectez-vous pour accéder à votre espace.</p>
          <div className="mt-8 space-y-4">
            <Field label="Identifiant"><Input name="login" autoCapitalize="none" autoCorrect="off" autoComplete="username" value={l} onChange={(e) => setL(e.target.value)} placeholder="gaby" className="h-12" /></Field>
            <Field label="Mot de passe"><Input name="password" type="password" autoComplete="current-password" value={p} onChange={(e) => setP(e.target.value)} placeholder="••••" className="h-12" /></Field>
          </div>
          {err > 0 && <p role="alert" className="mt-3 text-sm text-danger">Identifiant ou mot de passe incorrect.</p>}
          <Button type="submit" variant="primary" size="lg" block className="mt-6">Se connecter <ArrowRight size={17} /></Button>
          <p className="mt-6 rounded-ctl bg-ink/[0.04] px-3.5 py-2.5 text-center text-xs text-muted">
            Démonstration — identifiant <b className="font-semibold text-ink">{DEMO_USER.login}</b>, mot de passe <b className="font-semibold text-ink">{DEMO_USER.password}</b>
          </p>
        </form>
      </div>
    </div>
  )
}
function LoginArt() {
  return (
    <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 800">
      <defs>
        <radialGradient id="la" cx="80%" cy="10%" r="80%"><stop offset="0" stopColor="#fff" stopOpacity=".28" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <radialGradient id="lb" cx="0%" cy="100%" r="70%"><stop offset="0" stopColor="#000" stopOpacity=".35" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="600" height="800" fill="url(#la)" /><rect width="600" height="800" fill="url(#lb)" />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx="520" cy="120" r={90 + i * 85} fill="none" stroke="#fff" strokeOpacity={0.1 - i * 0.012} />)}
    </svg>
  )
}

/** Protège l'application derrière la connexion de démonstration. */
export function AuthGate({ children, icon, points }: { children: ReactNode; icon?: LucideIcon; points?: string[] }) {
  const { authed, login } = useAuth()
  return authed ? <>{children}</> : <Login icon={icon} points={points} onLogin={login} />
}

/* ---------- Coquille ---------- */
export type NavItem = { id: string; label: string; icon: LucideIcon; badge?: number | string }

export function AppShell({ nav, current, icon, children, userRole = 'Démonstration' }: { nav: NavItem[]; current: string; icon?: LucideIcon; children: ReactNode; userRole?: string }) {
  const { logout } = useAuth()
  const [more, setMore] = useState(false)
  const tabs = nav.length > 5 ? nav.slice(0, 4) : nav
  const rest = nav.length > 5 ? nav.slice(4) : []
  const reset = async () => {
    if (await confirm({ title: 'Réinitialiser la démonstration ?', text: 'Toutes les modifications seront effacées et les données d’origine rétablies.', confirm: 'Réinitialiser', danger: true })) resetDemo()
  }
  const userMenu = [
    { label: 'Réinitialiser les données', icon: RotateCcw, onClick: reset },
    null,
    { label: 'Se déconnecter', icon: LogOut, onClick: logout },
  ]
  return (
    <div className="min-h-full lg:pl-[256px]">
      {/* Barre latérale (ordinateur) */}
      <aside className="no-print fixed inset-y-0 left-0 hidden w-[256px] flex-col border-r border-side-line bg-side text-side-ink lg:flex">
        <div className="flex items-center gap-3 px-5 pt-6 pb-5">
          <BrandMark icon={icon} />
          <span className="truncate font-display text-[17px] font-semibold">{config.name}</span>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
          {nav.map((n) => (
            <button key={n.id} data-nav={n.id} onClick={() => go(n.id)}
              className={cx('flex w-full items-center gap-3 rounded-ctl px-3 py-2.5 text-left text-sm font-medium transition', current === n.id ? 'bg-side-active text-side-active-ink' : 'text-side-muted hover:bg-side-active/60 hover:text-side-ink')}>
              <n.icon size={18} strokeWidth={current === n.id ? 2.2 : 1.9} />
              <span className="flex-1 truncate">{n.label}</span>
              {n.badge != null && n.badge !== 0 && <span className="rounded-full bg-accent px-1.5 py-px text-[11px] font-semibold text-accent-ink">{n.badge}</span>}
            </button>
          ))}
        </nav>
        <div className="border-t border-side-line p-3">
          <Menu align="left" items={userMenu} trigger={
            <button className="flex w-full items-center gap-3 rounded-ctl p-2 text-left transition hover:bg-side-active/60">
              <Avatar name="Gaby" size={34} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">Gaby</span>
                <span className="block truncate text-xs text-side-muted">{userRole}</span>
              </span>
              <MoreHorizontal size={16} className="text-side-muted" />
            </button>
          } />
        </div>
      </aside>

      {/* En-tête (mobile) */}
      <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-bg/85 px-4 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 backdrop-blur-xl lg:hidden">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandMark icon={icon} size={30} />
          <span className="truncate font-display text-base font-semibold">{config.name}</span>
          <span className="rounded-full border border-line px-1.5 py-px text-[10px] font-medium tracking-wide text-muted uppercase">Démo</span>
        </div>
        <Menu items={userMenu} trigger={<button aria-label="Compte"><Avatar name="Gaby" size={32} /></button>} />
      </header>

      <main className="mx-auto w-full max-w-[1180px] px-4 pt-5 pb-28 sm:px-6 lg:px-10 lg:pt-9 lg:pb-14">
        <div key={current} className="animate-in">{children}</div>
      </main>

      {/* Onglets (mobile) */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-surface/90 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        {tabs.map((n) => <TabButton key={n.id} item={n} active={current === n.id} onClick={() => go(n.id)} />)}
        {rest.length > 0 && <TabButton item={{ id: '_plus', label: 'Plus', icon: MoreHorizontal }} active={rest.some((r) => r.id === current)} onClick={() => setMore(true)} />}
      </nav>
      {more && (
        <Modal title="Plus" onClose={() => setMore(false)}>
          <div className="grid grid-cols-3 gap-2 pb-2">
            {rest.map((n) => (
              <button key={n.id} data-nav={n.id} onClick={() => { setMore(false); go(n.id) }}
                className={cx('flex flex-col items-center gap-2 rounded-card border border-line p-4 text-[13px] font-medium transition active:scale-95', current === n.id ? 'bg-accent-soft text-accent' : 'text-ink')}>
                <n.icon size={22} />{n.label}
              </button>
            ))}
          </div>
        </Modal>
      )}
      <p className="no-print pointer-events-none fixed right-4 bottom-3 hidden text-[11px] text-faint lg:block">Version de démonstration · données fictives</p>
    </div>
  )
}
function TabButton({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) {
  return (
    <button data-nav={item.id} onClick={onClick} className={cx('relative flex min-w-0 flex-1 flex-col items-center gap-0.5 pt-2.5 pb-2 text-[10.5px] font-medium transition active:scale-95', active ? 'text-accent' : 'text-faint')}>
      <item.icon size={22} strokeWidth={active ? 2.2 : 1.8} />
      <span className="max-w-full truncate px-0.5">{item.label}</span>
      {item.badge != null && item.badge !== 0 && <span className="absolute top-1.5 left-1/2 ml-2 rounded-full bg-accent px-1.5 text-[10px] leading-4 font-semibold text-accent-ink">{item.badge}</span>}
    </button>
  )
}
