// Site public de Maison Valcourt : vitrine + formulaire de demande de rendez-vous (enregistré pour l'administration).
import { useState, type FormEvent } from 'react'
import { ArrowUpRight, CalendarCheck, Check, Clock, DraftingCompass, Mail, MapPin, Phone } from 'lucide-react'
import {
  Art, Button, CtaBand, cx, day, Faq, Field, Hero, Input, Modal, QuoteBlock, Reveal, Section, SectionTitle, Select, SiteFooter, SiteNav, Stats, Testimonials, Textarea, useCollection,
} from '../kit'
import * as seed from '../data'
import type { Demande, Realisation } from '../data'
import { Interior } from './Interior'

export const ICON = DraftingCompass
const jump = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })

const PRESTATIONS = [
  { titre: 'Conception complète', texte: 'Plans, volumes, lumière, matériaux, mobilier : nous dessinons l’ensemble du projet et le suivons jusqu’à la dernière poignée de porte.', meta: 'Dès 80 m²' },
  { titre: 'Rénovation de l’ancien', texte: 'Échoppes, immeubles de pierre, maisons bourgeoises. Nous ouvrons, redistribuons et modernisons en préservant moulures, parquets et cheminées.', meta: 'Notre spécialité' },
  { titre: 'Mobilier sur mesure', texte: 'Bibliothèques, dressings, cuisines et banquettes dessinés au millimètre, puis fabriqués par des ébénistes girondins.', meta: 'Dès une pièce' },
  { titre: 'Décoration et ameublement', texte: 'Palette de couleurs, luminaires, tissus, tapis et œuvres : une sélection chiffrée, livrée et installée en une journée.', meta: 'Sans travaux' },
  { titre: 'Suivi de chantier', texte: 'Consultation des entreprises, planning, visite hebdomadaire et compte rendu illustré. Vous savez chaque vendredi où en sont le chantier et le budget.', meta: 'Clés en main' },
  { titre: 'Espaces professionnels', texte: 'Cabinets, boutiques, restaurants et bureaux : des lieux qui racontent votre métier et où vos clients aiment revenir.', meta: 'Chantier en site occupé' },
]
const METHODE = [
  { titre: 'La première rencontre', duree: '1 h 30 · offerte', texte: 'Chez vous, pour comprendre le lieu, vos habitudes et vos envies. Vous repartez avec un premier avis sur la faisabilité et une fourchette de budget.' },
  { titre: 'L’esquisse', duree: '3 semaines', texte: 'Relevé précis des lieux, puis deux partis d’aménagement dessinés en plan et en perspective, chacun accompagné d’une estimation des travaux.' },
  { titre: 'Le projet détaillé', duree: '4 à 6 semaines', texte: 'Plans techniques, choix des matériaux sur échantillons, dessins du mobilier. Chaque poste est chiffré par les entreprises avant que vous ne vous engagiez.' },
  { titre: 'Le chantier', duree: '2 à 9 mois', texte: 'Nous coordonnons les artisans et sommes sur place chaque semaine. Un compte rendu photographié et un point budget vous sont remis le vendredi.' },
  { titre: 'L’installation', duree: '2 jours', texte: 'Mobilier livré, luminaires réglés, lits faits. Nous levons les dernières réserves avec vous et restons joignables pendant toute la première année.' },
]
const FAQ = [
  { q: 'Comment sont calculés vos honoraires ?', a: 'Pour une mission complète, ils représentent 10 à 12 % du montant des travaux, selon la taille du projet. Les missions de conseil et de décoration sont proposées au forfait. Dans tous les cas, le montant est fixé par écrit avant de commencer.' },
  { q: 'Dans quel secteur intervenez-vous ?', a: 'Bordeaux et sa métropole, le bassin d’Arcachon et le Libournais. Pour un projet plus éloigné, parlons-en : tout dépend de sa durée et de son ampleur.' },
  { q: 'Combien de temps dure un projet ?', a: 'Comptez deux à trois mois d’études, puis deux mois de travaux pour une salle de bain et jusqu’à neuf mois pour une maison entière. Le calendrier est arrêté avec les entreprises avant le démarrage.' },
  { q: 'Travaillez-vous avec vos propres artisans ?', a: 'Nous consultons en priorité quatorze entreprises girondines avec lesquelles nous travaillons depuis des années. Si vous avez déjà vos artisans, nous les intégrons volontiers à la consultation.' },
]

export default function Site() {
  const realisations = useCollection('realisations', seed.realisations)
  const avis = useCollection('avis', seed.avis)
  const visibles = realisations.items.filter((r) => r.visible)
  const types = [...new Set(visibles.map((r) => r.type))]
  const [filtre, setFiltre] = useState('')
  const [fiche, setFiche] = useState<Realisation | null>(null)
  const liste = filtre ? visibles.filter((r) => r.type === filtre) : visibles
  const une = visibles[0]
  const temoignages = avis.items.filter((a) => a.visible).slice(0, 3)

  return (
    <div className="bg-bg text-ink">
      <SiteNav icon={ICON} cta="Prendre rendez-vous" onCta={() => jump('#rendez-vous')}
        links={[{ href: '#prestations', label: 'Prestations' }, { href: '#realisations', label: 'Réalisations' }, { href: '#methode', label: 'Méthode' }, { href: '#avis', label: 'Avis' }]} />

      <Hero eyebrow="Architecture d’intérieur · Bordeaux"
        title={<>Des intérieurs dessinés pour <em className="font-normal italic">vous</em>, et pour durer.</>}
        text="Maison Valcourt conçoit et rénove appartements, échoppes et maisons de la métropole bordelaise. Un seul interlocuteur, du premier croquis à la remise des clés."
        primary="Demander un rendez-vous" onPrimary={() => jump('#rendez-vous')} secondary="Voir les réalisations" onSecondary={() => jump('#realisations')}
        proof={<span className="flex flex-wrap gap-x-6 gap-y-2"><span className="flex items-center gap-2"><Check size={15} className="text-accent" />Première rencontre offerte</span><span className="flex items-center gap-2"><Check size={15} className="text-accent" />Réponse sous 48 h ouvrées</span></span>}
        visual={une && (
          <Art variant={2} className="p-3 sm:p-4">
            <div className="aspect-[4/5] overflow-hidden rounded-[20px] sm:aspect-[5/6]"><Interior scene={une.scene} ambiance={une.ambiance} /></div>
            <button onClick={() => setFiche(une)} className="absolute right-6 bottom-6 left-6 flex items-center justify-between gap-3 rounded-card bg-surface/95 px-4 py-3 text-left shadow-pop backdrop-blur sm:right-auto sm:bottom-8 sm:left-8 sm:max-w-[300px]">
              <span className="min-w-0"><span className="block truncate font-display text-[15px] font-semibold">{une.titre}</span><span className="block truncate text-[13px] text-muted">{une.lieu} · {une.surface} m²</span></span>
              <ArrowUpRight size={18} className="shrink-0 text-muted" />
            </button>
          </Art>
        )} />

      {/* Prestations */}
      <Section id="prestations">
        <SectionTitle eyebrow="Prestations" title="Du conseil d’une heure à la maison entière" text="Chaque mission commence par une écoute attentive et se termine par un lieu prêt à vivre. Entre les deux, nous nous occupons de tout." />
        <div className="border-t border-line">
          {PRESTATIONS.map((p, i) => (
            <Reveal key={p.titre} delay={i * 40}>
              <div className="grid gap-x-8 gap-y-2 border-b border-line py-7 md:grid-cols-[56px_minmax(0,1fr)_minmax(0,1.5fr)_150px] md:items-baseline md:py-9">
                <span className="tnum font-display text-sm text-faint">0{i + 1}</span>
                <h3 className="text-[22px] leading-tight font-medium sm:text-2xl">{p.titre}</h3>
                <p className="text-[15px] leading-relaxed text-muted">{p.texte}</p>
                <p className="mt-1 text-[13px] font-medium tracking-wide text-accent md:mt-0 md:text-right">{p.meta}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Réalisations */}
      <Section id="realisations" tone="soft">
        <SectionTitle eyebrow="Réalisations" title="Quelques lieux que nous avons accompagnés" text="Appartements de pierre, échoppes, maisons de famille et lieux de travail, à Bordeaux et alentour." />
        {types.length > 1 && (
          <div className="-mt-4 mb-8 flex flex-wrap gap-2">
            {['', ...types].map((t) => (
              <button key={t} onClick={() => setFiltre(t)} aria-pressed={filtre === t}
                className={cx('h-9 rounded-full border px-4 text-sm font-medium transition', filtre === t ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface text-muted hover:text-ink')}>{t || 'Tout voir'}</button>
            ))}
          </div>
        )}
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {liste.map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 60}>
              <button onClick={() => setFiche(r)} className="group block w-full text-left">
                <div className="aspect-[4/3] overflow-hidden rounded-card bg-surface shadow-card">
                  <div className="h-full w-full transition duration-700 ease-out group-hover:scale-[1.04]"><Interior scene={r.scene} ambiance={r.ambiance} /></div>
                </div>
                <p className="mt-4 text-xs font-medium tracking-[0.12em] text-muted uppercase">{r.type} · {r.annee}</p>
                <h3 className="mt-1.5 flex items-start justify-between gap-3 text-xl leading-snug font-medium">{r.titre}<ArrowUpRight size={18} className="mt-1 shrink-0 text-faint transition group-hover:text-accent" /></h3>
                <p className="mt-1 text-sm text-muted">{r.lieu} · {r.surface} m²</p>
              </button>
            </Reveal>
          ))}
        </div>
        {liste.length === 0 && <p className="py-10 text-center text-muted">Les réalisations seront bientôt présentées ici.</p>}
      </Section>

      {/* Le cabinet */}
      <Section tone="dark">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <Reveal>
            <p className="mb-3 text-[13px] font-semibold tracking-[0.14em] text-white/60 uppercase">Le cabinet</p>
            <h2 className="text-[30px] leading-[1.12] font-semibold sm:text-[40px]">Un cabinet à taille humaine, fondé par Hélène Valcourt</h2>
            <p className="mt-5 text-base leading-relaxed text-white/70 sm:text-lg">Après douze ans passés à diriger des chantiers de rénovation en agence, à Paris puis à Bordeaux, Hélène a ouvert son propre cabinet en 2026. Elle suit personnellement chaque projet, entourée d’une dessinatrice et d’un conducteur de travaux.</p>
          </Reveal>
          <Stats items={[{ value: '12', label: 'années de métier en rénovation de l’ancien' }, { value: '47', label: 'intérieurs dessinés et livrés par Hélène' }, { value: '9/10', label: 'chantiers remis à la date prévue' }, { value: '14', label: 'artisans partenaires en Gironde' }]} />
        </div>
      </Section>

      {/* Méthode */}
      <Section id="methode">
        <div className="grid gap-x-16 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionTitle eyebrow="Méthode" title="Cinq étapes, aucune surprise" text="Vous validez chaque étape avant de passer à la suivante. Le budget et le calendrier sont écrits, suivis et partagés." />
          </div>
          <ol>
            {METHODE.map((m, i) => (
              <Reveal key={m.titre} delay={i * 40}>
                <li className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 border-t border-line py-7 last:border-b sm:grid-cols-[64px_minmax(0,1fr)]">
                  <span className="font-display text-[32px] leading-none font-light text-accent/50 sm:text-[40px]">{i + 1}</span>
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="text-xl font-medium">{m.titre}</h3>
                      <span className="flex items-center gap-1.5 text-[13px] text-muted"><Clock size={13} />{m.duree}</span>
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{m.texte}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </Section>

      {/* Avis */}
      <Section id="avis" tone="soft">
        <SectionTitle center eyebrow="Avis" title="Ce qu’en disent celles et ceux qui y vivent" />
        <Testimonials items={temoignages} />
        <div className="mt-16 sm:mt-24">
          <QuoteBlock quote="« Un intérieur réussi ne se remarque pas : on s’y sent simplement à sa place, dès le premier soir. »" name="Hélène Valcourt" role="architecte d’intérieur, fondatrice" />
        </div>
      </Section>

      {/* Questions */}
      <Section>
        <SectionTitle center eyebrow="Questions fréquentes" title="Avant de nous écrire" />
        <Faq items={FAQ} />
      </Section>

      {/* Rendez-vous */}
      <Section id="rendez-vous" tone="soft">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionTitle eyebrow="Rendez-vous" title="Parlons de votre projet" text="Décrivez-nous le lieu et vos envies en quelques lignes. Nous vous rappelons sous 48 h ouvrées pour convenir d’une première rencontre, chez vous, offerte et sans engagement." />
            <ul className="space-y-4 text-[15px]">
              <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-accent" /><span>12 rue des Tilleuls-Blancs, 33000 Bordeaux<span className="block text-sm text-muted">Sur rendez-vous, du lundi au samedi midi</span></span></li>
              <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-accent" /><a href="tel:+33612003300" className="underline-offset-4 hover:underline">06 12 00 33 00</a></li>
              <li className="flex gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-accent" /><span className="break-all">bonjour@maison-valcourt.example</span></li>
            </ul>
          </div>
          <Reveal><DemandeForm /></Reveal>
        </div>
      </Section>

      <Section>
        <CtaBand title="Un lieu à transformer ?" text="La première rencontre est offerte : une heure et demie chez vous pour poser les bases du projet." cta="Demander un rendez-vous" onCta={() => jump('#rendez-vous')} />
      </Section>

      <SiteFooter note="Architecture d’intérieur, rénovation et mobilier sur mesure à Bordeaux."
        columns={[
          { title: 'Prestations', links: ['Conception complète', 'Rénovation de l’ancien', 'Mobilier sur mesure', 'Espaces professionnels'] },
          { title: 'Secteur', links: ['Bordeaux Métropole', 'Bassin d’Arcachon', 'Libournais'] },
          { title: 'Contact', links: ['06 12 00 33 00', 'bonjour@maison-valcourt.example', '12 rue des Tilleuls-Blancs, Bordeaux'] },
        ]} />

      {fiche && (
        <Modal wide title={fiche.titre} sub={`${fiche.lieu} · ${fiche.type}`} onClose={() => setFiche(null)}
          footer={<Button variant="primary" onClick={() => { setFiche(null); setTimeout(() => jump('#rendez-vous'), 50) }}>Parler d’un projet similaire</Button>}>
          <div className="aspect-[16/10] overflow-hidden rounded-card"><Interior scene={fiche.scene} ambiance={fiche.ambiance} /></div>
          <p className="mt-5 font-display text-xl leading-snug">{fiche.resume}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{fiche.detail}</p>
          <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5 text-sm">
            <div><dt className="text-muted">Surface</dt><dd className="tnum mt-0.5 font-display text-lg font-medium">{fiche.surface} m²</dd></div>
            <div><dt className="text-muted">Durée</dt><dd className="tnum mt-0.5 font-display text-lg font-medium">{fiche.duree} mois</dd></div>
            <div><dt className="text-muted">Livraison</dt><dd className="tnum mt-0.5 font-display text-lg font-medium">{fiche.annee}</dd></div>
          </dl>
        </Modal>
      )}
    </div>
  )
}

/* ---------- Formulaire de demande de rendez-vous ---------- */
const VIDE = { nom: '', email: '', tel: '', ville: '', bien: seed.BIENS[0] as string, prestation: seed.PRESTATIONS[0] as string, surface: '', budget: seed.BUDGETS[4] as string, creneau: seed.CRENEAUX[0] as string, message: '' }

function DemandeForm() {
  const demandes = useCollection<Demande>('demandes', seed.demandes)
  const [v, setV] = useState(VIDE)
  const [envoyee, setEnvoyee] = useState<Demande | null>(null)
  const set = (k: keyof typeof VIDE) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }))
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const d = demandes.add({ ...v, nom: v.nom.trim(), surface: Number(v.surface) || 0, date: day(0), statut: 'Nouvelle' })
    setEnvoyee(d); setV(VIDE)
  }
  const box = 'rounded-card border border-line bg-surface p-6 shadow-card sm:p-8'

  if (envoyee) return (
    <div className={cx(box, 'animate-in text-center')} role="status">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ok-soft text-ok"><CalendarCheck size={26} /></span>
      <h3 className="mt-5 text-2xl font-medium">Merci {envoyee.nom.split(' ')[0]}, votre demande est enregistrée</h3>
      <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">Nous vous rappelons sous 48 h ouvrées au créneau indiqué pour convenir d’une première rencontre.</p>
      <dl className="mx-auto mt-6 max-w-sm divide-y divide-line rounded-ctl border border-line text-left text-sm">
        <div className="flex justify-between gap-4 px-4 py-2.5"><dt className="text-muted">Projet</dt><dd className="text-right font-medium">{envoyee.prestation}</dd></div>
        <div className="flex justify-between gap-4 px-4 py-2.5"><dt className="text-muted">Lieu</dt><dd className="text-right font-medium">{envoyee.bien}{envoyee.ville ? `, ${envoyee.ville}` : ''}</dd></div>
        <div className="flex justify-between gap-4 px-4 py-2.5"><dt className="text-muted">Rappel souhaité</dt><dd className="text-right font-medium">{envoyee.creneau}</dd></div>
      </dl>
      <p className="mx-auto mt-5 max-w-md text-xs text-faint">Site de démonstration : la demande est conservée dans l’espace d’administration, aucun message n’est envoyé.</p>
      <Button className="mt-5" onClick={() => setEnvoyee(null)}>Envoyer une autre demande</Button>
    </div>
  )

  return (
    <form onSubmit={submit} className={box}>
      <h3 className="text-2xl font-medium">Demande de rendez-vous</h3>
      <p className="mt-1.5 text-sm text-muted">Deux minutes suffisent. Les champs marqués d’un astérisque sont nécessaires.</p>
      <div className="mt-6 grid gap-x-4 gap-y-4 sm:grid-cols-2">
        <Field label="Nom et prénom *"><Input name="nom" required autoComplete="name" value={v.nom} onChange={set('nom')} placeholder="Claire Martin" /></Field>
        <Field label="Téléphone *"><Input name="tel" type="tel" required autoComplete="tel" value={v.tel} onChange={set('tel')} placeholder="06 12 00 00 00" /></Field>
        <Field label="E-mail *"><Input name="email" type="email" required autoComplete="email" value={v.email} onChange={set('email')} placeholder="claire@courriel.example" /></Field>
        <Field label="Ville ou quartier"><Input name="ville" value={v.ville} onChange={set('ville')} placeholder="Bordeaux, Chartrons" /></Field>
        <Field label="Type de bien"><Select name="bien" value={v.bien} onChange={set('bien')}>{seed.BIENS.map((o) => <option key={o}>{o}</option>)}</Select></Field>
        <Field label="Surface approximative"><div className="relative"><Input name="surface" inputMode="numeric" value={v.surface} onChange={(e) => setV((p) => ({ ...p, surface: e.target.value.replace(/\D/g, '').slice(0, 4) }))} placeholder="95" className="pr-10" /><span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-faint">m²</span></div></Field>
        <Field label="Votre projet"><Select name="prestation" value={v.prestation} onChange={set('prestation')}>{seed.PRESTATIONS.map((o) => <option key={o}>{o}</option>)}</Select></Field>
        <Field label="Budget envisagé"><Select name="budget" value={v.budget} onChange={set('budget')}>{seed.BUDGETS.map((o) => <option key={o}>{o}</option>)}</Select></Field>
        <Field label="Quand vous rappeler ?" className="sm:col-span-2"><Select name="creneau" value={v.creneau} onChange={set('creneau')}>{seed.CRENEAUX.map((o) => <option key={o}>{o}</option>)}</Select></Field>
        <Field label="Quelques mots sur le lieu et vos envies" className="sm:col-span-2"><Textarea name="message" rows={4} value={v.message} onChange={set('message')} placeholder="Une échoppe à rénover, une cuisine à ouvrir sur le jardin…" /></Field>
      </div>
      <Button type="submit" variant="primary" size="lg" block className="mt-6">Envoyer ma demande</Button>
      <p className="mt-3 text-center text-xs text-faint">Vos coordonnées servent uniquement à vous rappeler.</p>
    </form>
  )
}
