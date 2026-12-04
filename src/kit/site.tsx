// Blocs pour pages commerciales et sites vitrines (publics, sans connexion).
import { useEffect, useState, type ReactNode } from 'react'
import { ArrowRight, Check, ChevronDown, Menu as MenuIcon, Quote, Star, X, type LucideIcon } from 'lucide-react'
import { config, cx } from './core'
import { Button } from './ui'

/** Apparition douce au défilement. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!el) return
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); o.disconnect() } }, { threshold: 0.12 })
    o.observe(el); return () => o.disconnect()
  }, [el])
  return <div ref={setEl} className={cx('transition-[opacity,transform] duration-700 ease-out', on ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0', className)} style={{ transitionDelay: `${delay}ms` }}>{children}</div>
}

export function Section({ id, children, className, tone }: { id?: string; children: ReactNode; className?: string; tone?: 'soft' | 'dark' }) {
  return (
    <section id={id} className={cx('scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24', tone === 'soft' && 'bg-accent-soft/50', tone === 'dark' && 'bg-ink text-white', className)}>
      <div className="mx-auto max-w-[1120px]">{children}</div>
    </section>
  )
}
export function SectionTitle({ eyebrow, title, text, center }: { eyebrow?: string; title: ReactNode; text?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={cx('mb-10 max-w-2xl sm:mb-14', center && 'mx-auto text-center')}>
      {eyebrow && <p className="mb-3 text-[13px] font-semibold tracking-[0.14em] text-accent uppercase">{eyebrow}</p>}
      <h2 className="text-[30px] leading-[1.12] font-semibold sm:text-[42px]">{title}</h2>
      {text && <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">{text}</p>}
    </Reveal>
  )
}

/* ---------- Navigation ---------- */
export function SiteNav({ links, cta, icon: Icon, onCta }: { links: { href: string; label: string }[]; cta?: string; icon?: LucideIcon; onCta?: () => void }) {
  const [open, setOpen] = useState(false)
  const [solid, setSolid] = useState(false)
  useEffect(() => { const f = () => setSolid(scrollY > 12); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  const jump = (href: string) => { setOpen(false); document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <header className={cx('fixed inset-x-0 top-0 z-30 transition-all duration-300', solid || open ? 'border-b border-line bg-bg/85 backdrop-blur-xl' : 'border-b border-transparent')}>
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5 sm:px-8">
        <button onClick={() => scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2.5 font-display text-lg font-semibold">
          {Icon && <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-accent text-accent-ink"><Icon size={17} /></span>}
          {config.name}
        </button>
        <nav className="hidden items-center gap-8 text-sm font-medium text-muted md:flex">
          {links.map((l) => <button key={l.href} onClick={() => jump(l.href)} className="transition hover:text-ink">{l.label}</button>)}
        </nav>
        <div className="flex items-center gap-2">
          {cta && <Button variant="primary" size="sm" className="h-9 max-sm:hidden" onClick={onCta}>{cta}</Button>}
          <button aria-label="Menu" className="flex h-10 w-10 items-center justify-center md:hidden" onClick={() => setOpen((o) => !o)}>{open ? <X size={22} /> : <MenuIcon size={22} />}</button>
        </div>
      </div>
      {open && (
        <nav className="animate-in space-y-1 px-5 pb-5 md:hidden">
          {links.map((l) => <button key={l.href} onClick={() => jump(l.href)} className="block w-full rounded-ctl px-3 py-3 text-left text-base font-medium active:bg-ink/5">{l.label}</button>)}
          {cta && <Button variant="primary" size="lg" block className="mt-2" onClick={() => { setOpen(false); onCta?.() }}>{cta}</Button>}
        </nav>
      )}
    </header>
  )
}

/* ---------- Héros ---------- */
export function Hero({ eyebrow, title, text, primary, secondary, onPrimary, onSecondary, visual, proof }: {
  eyebrow?: string; title: ReactNode; text: string; primary: string; secondary?: string; onPrimary?: () => void; onSecondary?: () => void; visual?: ReactNode; proof?: ReactNode
}) {
  return (
    <section className="relative overflow-hidden px-5 pt-28 pb-14 sm:px-8 sm:pt-40 sm:pb-24">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={{ background: 'radial-gradient(60% 50% at 80% 0%, color-mix(in oklch, var(--accent) 16%, transparent), transparent 70%), radial-gradient(50% 40% at 0% 30%, color-mix(in oklch, var(--accent) 8%, transparent), transparent 70%)' }} />
      <div className={cx('mx-auto grid max-w-[1120px] items-center gap-12', !!visual && 'lg:grid-cols-[1.05fr_1fr]')}>
        <div className="stagger">
          {eyebrow && <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3 py-1 text-[13px] font-medium text-muted backdrop-blur"><span className="h-1.5 w-1.5 rounded-full bg-accent" />{eyebrow}</p>}
          <h1 className="text-[42px] leading-[1.04] font-semibold sm:text-[64px]">{title}</h1>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted sm:text-xl">{text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="primary" size="lg" onClick={onPrimary}>{primary} <ArrowRight size={17} /></Button>
            {secondary && <Button size="lg" onClick={onSecondary}>{secondary}</Button>}
          </div>
          {proof && <div className="mt-8 text-sm text-muted">{proof}</div>}
        </div>
        {visual && <Reveal delay={150}>{visual}</Reveal>}
      </div>
    </section>
  )
}

/** Visuel abstrait généré (aucune image externe) : formes douces dans la teinte de la marque. */
export function Art({ variant = 0, className, children }: { variant?: number; className?: string; children?: ReactNode }) {
  const g = [
    'radial-gradient(120% 90% at 0% 0%, color-mix(in oklch, var(--accent) 85%, white), transparent 60%), radial-gradient(90% 80% at 100% 100%, color-mix(in oklch, var(--accent) 70%, black), transparent 65%), var(--accent)',
    'radial-gradient(80% 80% at 100% 0%, color-mix(in oklch, var(--accent) 45%, white), transparent 65%), radial-gradient(100% 100% at 0% 100%, color-mix(in oklch, var(--accent) 80%, black), transparent 60%), color-mix(in oklch, var(--accent) 80%, black)',
    'radial-gradient(90% 70% at 50% 0%, color-mix(in oklch, var(--accent) 30%, white), transparent 70%), linear-gradient(160deg, var(--accent-soft), color-mix(in oklch, var(--accent) 35%, white))',
  ][variant % 3]
  return (
    <div className={cx('relative overflow-hidden rounded-[28px]', className)} style={{ background: g }}>
      <svg aria-hidden className="absolute inset-0 h-full w-full mix-blend-soft-light" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 400">
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={variant % 2 ? 60 : 340} cy={variant % 2 ? 340 : 70} r={50 + i * 48} fill="none" stroke="#fff" strokeOpacity={0.5 - i * 0.06} strokeWidth="1.2" />)}
      </svg>
      <div className="relative h-full">{children}</div>
    </div>
  )
}

/* ---------- Blocs ---------- */
export function Features({ items, columns = 3 }: { items: { icon: LucideIcon; title: string; text: string }[]; columns?: 2 | 3 }) {
  return (
    <div className={cx('grid gap-4 sm:grid-cols-2 sm:gap-5', columns === 3 && 'lg:grid-cols-3')}>
      {items.map((f, i) => (
        <Reveal key={f.title} delay={i * 60}>
          <div className="h-full rounded-card border border-line bg-surface p-6 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
            <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-[12px] bg-accent-soft text-accent"><f.icon size={20} /></span>
            <h3 className="text-lg font-semibold">{f.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  )
}
export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
      {items.map((s, i) => (
        <Reveal key={s.label} delay={i * 60}>
          <p className="tnum font-display text-[34px] leading-none font-semibold whitespace-nowrap sm:text-[48px]">{s.value}</p>
          <p className="mt-2 text-sm opacity-65">{s.label}</p>
        </Reveal>
      ))}
    </div>
  )
}
export function Testimonials({ items }: { items: { quote: string; name: string; role: string }[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {items.map((t, i) => (
        <Reveal key={t.name} delay={i * 60}>
          <figure className="flex h-full flex-col rounded-card border border-line bg-surface p-6 shadow-card">
            <div className="mb-4 flex gap-0.5 text-accent">{Array.from({ length: 5 }, (_, k) => <Star key={k} size={15} fill="currentColor" strokeWidth={0} />)}</div>
            <blockquote className="flex-1 text-[15px] leading-relaxed">« {t.quote} »</blockquote>
            <figcaption className="mt-5 text-sm"><span className="font-semibold">{t.name}</span><span className="block text-muted">{t.role}</span></figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  )
}
export function Pricing({ plans, onChoose }: { plans: { name: string; price: string; unit?: string; text: string; features: string[]; featured?: boolean; cta?: string }[]; onChoose?: (plan: string) => void }) {
  return (
    <div className="grid items-stretch gap-4 md:grid-cols-3">
      {plans.map((p, i) => (
        <Reveal key={p.name} delay={i * 60}>
          <div className={cx('flex h-full flex-col rounded-card border p-6 sm:p-7', p.featured ? 'border-ink bg-ink text-white shadow-pop' : 'border-line bg-surface shadow-card')}>
            <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">{p.name}</h3>{p.featured && <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">Le plus choisi</span>}</div>
            <p className={cx('mt-1.5 text-sm', p.featured ? 'text-white/65' : 'text-muted')}>{p.text}</p>
            <p className="mt-6 flex items-baseline gap-1.5"><span className="tnum font-display text-[40px] leading-none font-semibold">{p.price}</span>{p.unit && <span className={cx('text-sm', p.featured ? 'text-white/60' : 'text-muted')}>{p.unit}</span>}</p>
            <ul className="mt-6 flex-1 space-y-3 text-[15px]">
              {p.features.map((f) => <li key={f} className="flex gap-3"><Check size={17} className={cx('mt-0.5 shrink-0', p.featured ? 'text-white' : 'text-accent')} />{f}</li>)}
            </ul>
            <button onClick={() => onChoose?.(p.name)} className={cx('mt-7 h-12 rounded-ctl text-[15px] font-medium transition active:scale-[0.98]', p.featured ? 'bg-white text-ink hover:bg-white/90' : 'bg-ink/[0.06] hover:bg-ink/10')}>{p.cta ?? 'Choisir'}</button>
          </div>
        </Reveal>
      ))}
    </div>
  )
}
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="mx-auto max-w-2xl divide-y divide-line border-y border-line">
      {items.map((it, i) => (
        <div key={it.q}>
          <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium sm:text-lg">
            {it.q}<ChevronDown size={18} className={cx('shrink-0 text-muted transition-transform duration-300', open === i && 'rotate-180')} />
          </button>
          <div className={cx('grid transition-[grid-template-rows] duration-300', open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
            <p className="overflow-hidden text-[15px] leading-relaxed text-muted"><span className="block pb-5">{it.a}</span></p>
          </div>
        </div>
      ))}
    </div>
  )
}
export function QuoteBlock({ quote, name, role }: { quote: string; name: string; role: string }) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <Quote size={32} className="mx-auto mb-6 text-accent" />
      <p className="font-display text-2xl leading-snug font-medium sm:text-[34px]">{quote}</p>
      <p className="mt-6 text-sm"><span className="font-semibold">{name}</span> · <span className="opacity-65">{role}</span></p>
    </Reveal>
  )
}
export function CtaBand({ title, text, cta, onCta }: { title: string; text?: string; cta: string; onCta?: () => void }) {
  return (
    <Reveal>
      <Art variant={0} className="px-6 py-14 text-center text-white sm:px-12 sm:py-20">
        <h2 className="mx-auto max-w-2xl text-[30px] leading-tight font-semibold sm:text-[44px]">{title}</h2>
        {text && <p className="mx-auto mt-4 max-w-xl text-base text-white/80 sm:text-lg">{text}</p>}
        <button onClick={onCta} className="mt-8 inline-flex h-12 items-center gap-2 rounded-ctl bg-white px-6 text-[15px] font-semibold text-ink transition hover:bg-white/90 active:scale-[0.97]">{cta} <ArrowRight size={17} /></button>
      </Art>
    </Reveal>
  )
}
export function SiteFooter({ columns, note, adminHref = '#/admin' }: { columns?: { title: string; links: string[] }[]; note?: string; adminHref?: string | null }) {
  return (
    <footer className="border-t border-line px-5 py-12 sm:px-8">
      <div className="mx-auto grid max-w-[1120px] gap-10 sm:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="font-display text-lg font-semibold">{config.name}</p>
          <p className="mt-2 max-w-xs text-sm text-muted">{note ?? config.tagline}</p>
        </div>
        {columns?.map((c) => (
          <div key={c.title}>
            <p className="mb-3 text-sm font-semibold">{c.title}</p>
            <ul className="space-y-2 text-sm text-muted">{c.links.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-10 flex max-w-[1120px] flex-wrap items-center justify-between gap-3 border-t border-line pt-6 text-xs text-faint">
        <span>© {new Date().getFullYear()} {config.name} — site de démonstration, entreprise fictive.</span>
        {adminHref && <a href={adminHref} className="underline-offset-4 hover:text-ink hover:underline">Espace administration</a>}
      </div>
    </footer>
  )
}
