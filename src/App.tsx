// Pierre & Clefs — suivi commercial d'une agence immobilière : mandats, acquéreurs, ventes et relances.
import { useState } from 'react'
import { BellRing, CalendarDays, Check, Clock, Euro, Handshake, Home, KeyRound, LayoutDashboard, Mail, MapPin, Pencil, Phone, Plus, Ruler, Search, Trash2, User, Users } from 'lucide-react'
import {
  AppShell, AuthGate, Avatar, Badge, BarList, Button, Calendar, Card, CardTitle, confirm, cx, DataTable, dateFr, day, DetailRow, Donut, Drawer, EmptyState, EventRow,
  FormModal, go, IconButton, Input, Kanban, Kpi, KpiGrid, Menu, money, PageHeader, relativeDay, Segmented, Select, Timeline, toast, Toggle, uid, useCollection, usePersistent, useRoute,
  type Column, type FieldDef, type NavItem, type Tone,
} from './kit'
import * as seed from './data'
import type { Acquereur, Mandat } from './data'

const ICON = KeyRound
const { STAGES, NEGOS } = seed
const stageOf = (id: string) => STAGES.find((s) => s.id === id) ?? STAGES[0]
const prenom = (n: string) => n.split(' ')[0]
const statutTone: Record<Mandat['statut'], Tone> = { Actif: 'info', 'Sous offre': 'warn', 'Sous compromis': 'accent', Vendu: 'ok' }
const stageColor: Record<string, string> = { contact: 'var(--faint)', visite: 'var(--info)', offre: 'var(--warn)', compromis: 'var(--accent)', acte: 'var(--ok)' }
const plural = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`

const useMandats = () => useCollection<Mandat>('mandats', seed.mandats)
const useAcquereurs = () => useCollection<Acquereur>('acquereurs', seed.acquereurs)

/** Une relance est « due » si elle est prévue aujourd'hui ou avant, et que la vente n'est pas actée. */
const due = (a: Acquereur) => a.stage !== 'acte' && !!a.relance && a.relance <= day()
const late = (a: Acquereur) => a.stage !== 'acte' && !!a.relance && a.relance < day()
function RelanceBadge({ a }: { a: Acquereur }) {
  if (a.stage === 'acte') return <Badge tone="ok">Vente conclue</Badge>
  if (!a.relance) return <Badge>Aucune relance</Badge>
  const d = Math.round((new Date(day()).getTime() - new Date(a.relance).getTime()) / 86400000)
  if (d > 0) return <Badge tone="danger" dot>Retard {d} j</Badge>
  if (d === 0) return <Badge tone="warn" dot>Aujourd’hui</Badge>
  return <Badge>{relativeDay(a.relance)}</Badge>
}

export default function App() {
  return (
    <AuthGate icon={ICON} points={['Chaque acquéreur a un négociateur et une date de relance', 'Mandats, visites et ventes au même endroit', 'Pensé pour le téléphone, entre deux visites']}>
      <Main />
    </AuthGate>
  )
}

function Main() {
  const { page, param } = useRoute('accueil')
  const acq = useAcquereurs()
  const nav: NavItem[] = [
    { id: 'accueil', label: 'Accueil', icon: LayoutDashboard },
    { id: 'ventes', label: 'Ventes', icon: Handshake, badge: acq.items.filter(due).length || undefined },
    { id: 'acquereurs', label: 'Acquéreurs', icon: Users },
    { id: 'mandats', label: 'Mandats', icon: Home },
    { id: 'visites', label: 'Agenda', icon: CalendarDays },
  ]
  return (
    <AppShell nav={nav} current={page} icon={ICON}>
      {page === 'accueil' && <Dashboard />}
      {page === 'ventes' && <Ventes openId={param} />}
      {page === 'acquereurs' && <Acquereurs openId={param} />}
      {page === 'mandats' && <Mandats openId={param} />}
      {page === 'visites' && <Agenda />}
    </AppShell>
  )
}

/* ---------- Relances : actions partagées ---------- */
function useRelances() {
  const acq = useAcquereurs()
  const log = (a: Acquereur, texte: string) => [{ id: uid(), date: day(), texte }, ...a.historique]
  return {
    done(a: Acquereur) {
      acq.update(a.id, { relance: day(3), relanceMotif: 'Reprendre contact', historique: log(a, `Relance effectuée : ${a.relanceMotif || 'prise de contact'}`) })
      toast('Relance notée, prochaine dans 3 jours', 'ok')
    },
    postpone(a: Acquereur, n: number) {
      acq.update(a.id, { relance: day(n) })
      toast(`Relance reportée : ${relativeDay(day(n)).toLowerCase()}`)
    },
    move(a: Acquereur, stage: string) {
      if (a.stage === stage) return
      acq.update(a.id, { stage, historique: log(a, `Étape : ${stageOf(stage).label}`), ...(stage === 'acte' ? { relance: undefined, relanceMotif: undefined } : !a.relance ? { relance: day(2), relanceMotif: 'Faire le point' } : {}) })
      toast(`${a.name} → « ${stageOf(stage).label} »`)
    },
    note(a: Acquereur, texte: string) { acq.update(a.id, { historique: log(a, texte) }) },
  }
}

function RelanceRow({ a, onDone }: { a: Acquereur; onDone: () => void }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => go(`ventes/${a.id}`)}>
        <Avatar name={a.nego} size={34} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{a.name}</span>
          <span className="block truncate text-[13px] text-muted">{a.relanceMotif || 'Reprendre contact'}</span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5"><RelanceBadge a={a} /><span className="text-xs text-faint">{prenom(a.nego)} · {stageOf(a.stage).label}</span></span>
        </span>
      </button>
      <IconButton icon={Check} label="Relance faite" onClick={onDone} />
    </div>
  )
}

/* ---------- Tableau de bord ---------- */
function Dashboard() {
  const acq = useAcquereurs(), mandats = useMandats(), visites = useCollection('visites', seed.visites), rel = useRelances()
  const [who, setWho] = useState('tous')
  const aRelancer = acq.items.filter(due).sort((a, b) => a.relance!.localeCompare(b.relance!))
  const shown = aRelancer.filter((a) => who === 'tous' || a.nego === who)
  const enCours = acq.items.filter((a) => a.stage === 'offre' || a.stage === 'compromis')
  const honoraires = enCours.reduce((s, a) => { const m = mandats.get(a.mandatId); return s + (m ? (m.prix * m.honoraires) / 100 : 0) }, 0)
  const actifs = mandats.items.filter((m) => m.statut !== 'Vendu')
  const today = visites.items.filter((e) => e.date === day()).sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''))
  const echeances = actifs.filter((m) => m.fin <= day(21)).sort((a, b) => a.fin.localeCompare(b.fin))
  return (
    <>
      <PageHeader title="Bonjour Gaby" sub={`${dateFr(day(), 'long')} · ${plural(aRelancer.length, 'relance')} à faire · ${today.length} rendez-vous`}
        actions={<Button variant="primary" icon={Plus} onClick={() => go('ventes/nouveau')}>Acquéreur</Button>} />
      <KpiGrid>
        <Kpi label="Relances à faire" value={aRelancer.length} deltaLabel={`dont ${acq.items.filter(late).length} en retard`} icon={BellRing} onClick={() => go('ventes')} />
        <Kpi label="Mandats en portefeuille" value={actifs.length} deltaLabel={`${actifs.filter((m) => m.exclusivite === 'Exclusif').length} exclusifs`} icon={Home} onClick={() => go('mandats')} />
        <Kpi label="Ventes engagées" value={enCours.length} deltaLabel="offres et compromis" icon={Handshake} onClick={() => go('ventes')} />
        <Kpi label="Honoraires à venir" value={money(honoraires)} delta={12} deltaLabel="ce mois" icon={Euro} spark={[21, 26, 24, 31, 29, 38, 35, 44]} />
      </KpiGrid>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardTitle sub="Qui doit rappeler qui, du plus en retard au plus récent">À relancer</CardTitle>
          <Segmented value={who} onChange={setWho} options={[{ value: 'tous', label: `Toute l’agence · ${aRelancer.length}` }, ...NEGOS.map((n) => ({ value: n, label: `${prenom(n)} · ${aRelancer.filter((a) => a.nego === n).length}` }))]} />
          <div className="mt-1 divide-y divide-line/70">
            {shown.map((a) => <RelanceRow key={a.id} a={a} onDone={() => rel.done(a)} />)}
          </div>
          {!shown.length && <EmptyState icon={Check} title="Tout est à jour" text="Aucune relance en attente pour cette sélection." />}
        </Card>
        <div className="space-y-4">
          <Card>
            <CardTitle action={<Button size="sm" variant="ghost" onClick={() => go('visites')}>Agenda</Button>}>Aujourd’hui</CardTitle>
            <div className="space-y-2">{today.map((e) => <EventRow key={e.id} event={e} onClick={() => go('visites')} />)}</div>
            {!today.length && <p className="text-sm text-muted">Aucun rendez-vous aujourd’hui.</p>}
          </Card>
          <Card>
            <CardTitle sub="Acquéreurs par étape">Où en sont les ventes</CardTitle>
            <Donut centerLabel="acquéreurs" data={STAGES.map((s) => ({ label: s.label, value: acq.items.filter((a) => a.stage === s.id).length, color: stageColor[s.id] }))} />
          </Card>
        </div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle sub="Acquéreurs suivis par négociateur">Portefeuille de l’équipe</CardTitle>
          <BarList data={NEGOS.map((n) => ({ label: n, value: acq.items.filter((a) => a.nego === n && a.stage !== 'acte').length }))} />
        </Card>
        <Card>
          <CardTitle sub="Fin de mandat dans les 3 semaines">Mandats à renouveler</CardTitle>
          <div className="divide-y divide-line/70">
            {echeances.map((m) => (
              <button key={m.id} className="flex w-full items-center justify-between gap-3 py-2.5 text-left" onClick={() => go(`mandats/${m.id}`)}>
                <span className="min-w-0"><span className="block truncate text-sm font-medium">{m.titre}</span><span className="block truncate text-[13px] text-muted">{m.ref} · {m.vendeur} · {prenom(m.nego)}</span></span>
                <Badge tone={m.fin < day() ? 'danger' : 'warn'}>{relativeDay(m.fin)}</Badge>
              </button>
            ))}
          </div>
          {!echeances.length && <p className="text-sm text-muted">Aucun mandat n’arrive à échéance.</p>}
        </Card>
      </div>
    </>
  )
}

/* ---------- Acquéreur : formulaire et fiche ---------- */
function AcquereurForm({ edit, onClose }: { edit: Partial<Acquereur>; onClose: () => void }) {
  const acq = useAcquereurs(), mandats = useMandats()
  const fields: FieldDef[] = [
    { name: 'name', label: 'Nom de l’acquéreur', required: true },
    { name: 'phone', label: 'Téléphone', type: 'tel', half: true },
    { name: 'email', label: 'E-mail', type: 'email', half: true },
    { name: 'budget', label: 'Budget', type: 'number', suffix: '€', half: true },
    { name: 'source', label: 'Origine', type: 'select', options: seed.SOURCES, required: true, half: true },
    { name: 'mandatId', label: 'Bien visé', type: 'select', options: mandats.items.filter((m) => m.statut !== 'Vendu' || m.id === edit.mandatId).map((m) => ({ value: m.id, label: `${m.ref} · ${m.titre}` })) },
    { name: 'stage', label: 'Étape', type: 'select', required: true, half: true, options: STAGES.map((s) => ({ value: s.id, label: s.label })) },
    { name: 'nego', label: 'Négociateur', type: 'select', required: true, half: true, options: NEGOS },
    { name: 'relance', label: 'Prochaine relance', type: 'date', half: true },
    { name: 'relanceMotif', label: 'Objet de la relance', half: true },
    { name: 'recherche', label: 'Recherche', type: 'textarea' },
  ]
  return (
    <FormModal title={edit.id ? 'Modifier l’acquéreur' : 'Nouvel acquéreur'} fields={fields} initial={edit} onClose={onClose}
      onSubmit={(v) => {
        const clean = { ...v, budget: Number(v.budget) || 0, mandatId: v.mandatId || undefined, relance: v.relance || undefined }
        if (edit.id) acq.update(edit.id, clean)
        else acq.add({ phone: '', email: '', historique: [{ id: uid(), date: day(), texte: 'Fiche créée' }], ...clean } as Acquereur)
        toast(edit.id ? 'Acquéreur mis à jour' : 'Acquéreur ajouté au suivi', 'ok')
      }} />
  )
}
const newAcquereur = (): Partial<Acquereur> => ({ stage: 'contact', nego: NEGOS[0], source: seed.SOURCES[0], relance: day(2), relanceMotif: 'Premier rappel' })

function AcquereurFiche({ id, onClose }: { id: string; onClose: () => void }) {
  const acq = useAcquereurs(), mandats = useMandats(), rel = useRelances()
  const [edit, setEdit] = useState(false)
  const [note, setNote] = useState('')
  const a = acq.get(id)
  if (!a) return null
  const m = mandats.get(a.mandatId)
  const st = stageOf(a.stage)
  const addNote = () => { if (note.trim()) { rel.note(a, note.trim()); setNote(''); toast('Note ajoutée') } }
  const supprimer = async () => {
    if (await confirm({ title: 'Retirer cet acquéreur du suivi ?', text: 'Sa fiche et son historique seront supprimés.', danger: true, confirm: 'Supprimer' })) { onClose(); acq.remove(a.id); toast('Acquéreur supprimé') }
  }
  return (
    <>
      <Drawer title={a.name} sub={`Suivi par ${a.nego}`} onClose={onClose}
        actions={<><IconButton icon={Pencil} label="Modifier" onClick={() => setEdit(true)} /><IconButton icon={Trash2} label="Supprimer" onClick={supprimer} /></>}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div><p className="text-xs text-muted">Budget</p><p className="tnum font-display text-2xl font-semibold">{money(a.budget)}</p></div>
          <Badge tone={st.tone} dot>{st.label}</Badge>
        </div>
        {a.stage !== 'acte' && (
          <div className={cx('mb-4 rounded-card border p-4', late(a) ? 'border-danger/25 bg-danger-soft' : due(a) ? 'border-warn/25 bg-warn-soft' : 'border-line bg-ink/[0.03]')}>
            <div className="flex items-center justify-between gap-2"><p className="flex items-center gap-2 text-sm font-semibold"><BellRing size={15} /> Prochaine relance</p><RelanceBadge a={a} /></div>
            <p className="mt-1.5 text-sm">{a.relance ? <>{dateFr(a.relance, 'long')} — {a.relanceMotif || 'Reprendre contact'}</> : 'Aucune relance programmée.'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="primary" icon={Check} onClick={() => rel.done(a)}>Relance faite</Button>
              <Menu align="left" trigger={<Button size="sm" icon={Clock}>Reporter</Button>} items={[
                { label: 'À demain', onClick: () => rel.postpone(a, 1) },
                { label: 'Dans 3 jours', onClick: () => rel.postpone(a, 3) },
                { label: 'Dans une semaine', onClick: () => rel.postpone(a, 7) },
              ]} />
            </div>
          </div>
        )}
        <label className="mb-1.5 block text-[13px] font-medium text-muted">Étape de la vente</label>
        <Select className="mb-3" value={a.stage} onChange={(e) => rel.move(a, e.target.value)}>
          {STAGES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </Select>
        <DetailRow label="Téléphone" icon={Phone}>{a.phone || '—'}</DetailRow>
        <DetailRow label="E-mail" icon={Mail}>{a.email || '—'}</DetailRow>
        <DetailRow label="Bien visé" icon={Home}>{m ? <button className="text-left text-accent underline-offset-2 hover:underline" onClick={() => go(`mandats/${m.id}`)}>{m.titre} · {money(m.prix)}</button> : 'Aucun pour l’instant'}</DetailRow>
        <DetailRow label="Recherche" icon={Search}>{a.recherche || '—'}</DetailRow>
        <DetailRow label="Origine" icon={User}>{a.source || '—'}</DetailRow>
        <h4 className="mt-5 mb-3 text-sm font-semibold">Historique</h4>
        <div className="mb-4 flex gap-2">
          <Input placeholder="Ajouter une note (appel, visite…)" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNote()} />
          <Button variant="soft" onClick={addNote} disabled={!note.trim()}>Ajouter</Button>
        </div>
        <Timeline items={a.historique.map((h) => ({ id: h.id, title: h.texte, date: h.date }))} />
      </Drawer>
      {edit && <AcquereurForm edit={a} onClose={() => setEdit(false)} />}
    </>
  )
}

/* ---------- Ventes : pipeline des acquéreurs ---------- */
function Ventes({ openId }: { openId?: string }) {
  const acq = useAcquereurs(), mandats = useMandats(), rel = useRelances()
  const [who, setWho] = usePersistent('ventes-nego', 'tous')
  const [onlyDue, setOnlyDue] = useState(false)
  const list = acq.items.filter((a) => (who === 'tous' || a.nego === who) && (!onlyDue || due(a)))
  const nbDue = acq.items.filter((a) => (who === 'tous' || a.nego === who) && due(a)).length
  return (
    <>
      <PageHeader title="Ventes" sub={`${plural(list.length, 'acquéreur')} · ${plural(nbDue, 'relance')} à faire · glissez une carte pour changer d’étape`}
        actions={<Button variant="primary" icon={Plus} onClick={() => go('ventes/nouveau')}>Acquéreur</Button>} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <Segmented value={who} onChange={setWho} options={[{ value: 'tous', label: 'Toute l’agence' }, ...NEGOS.map((n) => ({ value: n, label: prenom(n) }))]} />
        <Toggle checked={onlyDue} onChange={setOnlyDue} label="À relancer uniquement" />
      </div>
      <Kanban columns={STAGES} items={list} columnOf={(a) => a.stage}
        onMove={(id, stage) => { const a = acq.get(id); if (a) rel.move(a, stage) }}
        columnInfo={(l) => `${(l.reduce((s, a) => s + (mandats.get(a.mandatId)?.prix ?? a.budget), 0) / 1e6).toFixed(2).replace('.', ',')} M€`}
        onCardClick={(a) => go(`ventes/${a.id}`)}
        renderCard={(a) => {
          const m = mandats.get(a.mandatId)
          return (
            <>
              <p className="text-sm font-medium">{a.name}</p>
              <p className="mt-0.5 line-clamp-2 text-[13px] text-muted">{m ? `${m.titre} · ${m.ville}` : 'Recherche en cours'}</p>
              <p className="tnum mt-2 text-[13px] font-semibold">{money(m?.prix ?? a.budget)}</p>
              <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line/70 pt-2.5">
                <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted"><Avatar name={a.nego} size={22} /><span className="truncate">{prenom(a.nego)}</span></span>
                <RelanceBadge a={a} />
              </div>
            </>
          )
        }} />
      {openId === 'nouveau' && <AcquereurForm edit={{ ...newAcquereur(), nego: who === 'tous' ? NEGOS[0] : who }} onClose={() => go('ventes')} />}
      {openId && openId !== 'nouveau' && <AcquereurFiche id={openId} onClose={() => go('ventes')} />}
    </>
  )
}

/* ---------- Acquéreurs : annuaire ---------- */
function Acquereurs({ openId }: { openId?: string }) {
  const acq = useAcquereurs(), mandats = useMandats()
  const bien = (a: Acquereur) => mandats.get(a.mandatId)?.titre ?? 'Recherche en cours'
  const columns: Column<Acquereur>[] = [
    { key: 'name', label: 'Acquéreur', value: (a) => a.name, mobile: 'title', render: (a) => <span className="flex items-center gap-3"><Avatar name={a.name} size={32} /><span className="font-medium">{a.name}</span></span> },
    { key: 'bien', label: 'Bien visé', value: bien, mobile: 'sub' },
    { key: 'stage', label: 'Étape', value: (a) => stageOf(a.stage).label, mobile: 'side', render: (a) => <Badge tone={stageOf(a.stage).tone} dot>{stageOf(a.stage).label}</Badge> },
    { key: 'budget', label: 'Budget', value: (a) => a.budget, align: 'right', mobile: 'hide', render: (a) => money(a.budget) },
    { key: 'nego', label: 'Négociateur', value: (a) => a.nego, mobile: 'sub', render: (a) => prenom(a.nego) },
    { key: 'relance', label: 'Relance', value: (a) => a.relance ?? '', mobile: 'side', render: (a) => <RelanceBadge a={a} /> },
    { key: 'phone', label: 'Téléphone', value: (a) => a.phone, mobile: 'hide' },
  ]
  return (
    <>
      <PageHeader title="Acquéreurs" sub={`${plural(acq.items.length, 'fiche')} · ${acq.items.filter((a) => a.stage !== 'acte').length} en recherche active`}
        actions={<Button variant="primary" icon={Plus} onClick={() => go('acquereurs/nouveau')}>Acquéreur</Button>} />
      <DataTable rows={acq.items} columns={columns} exportName="acquereurs.csv" searchPlaceholder="Rechercher un acquéreur, un bien…" onRowClick={(a) => go(`acquereurs/${a.id}`)}
        filters={[
          { key: 'stage', label: 'Toutes les étapes', options: STAGES.map((s) => ({ value: s.id, label: s.label })), match: (a, v) => a.stage === v },
          { key: 'nego', label: 'Toute l’équipe', options: NEGOS.map((n) => ({ value: n, label: n })), match: (a, v) => a.nego === v },
          { key: 'rel', label: 'Toutes les relances', options: [{ value: 'due', label: 'À relancer' }, { value: 'late', label: 'En retard' }], match: (a, v) => (v === 'late' ? late(a) : due(a)) },
        ]} />
      {openId === 'nouveau' && <AcquereurForm edit={newAcquereur()} onClose={() => go('acquereurs')} />}
      {openId && openId !== 'nouveau' && <AcquereurFiche id={openId} onClose={() => go('acquereurs')} />}
    </>
  )
}

/* ---------- Mandats ---------- */
const mandatFields: FieldDef[] = [
  { name: 'titre', label: 'Désignation du bien', required: true },
  { name: 'ref', label: 'N° de mandat', half: true },
  { name: 'type', label: 'Type de bien', type: 'select', options: ['Maison', 'Appartement', 'Terrain', 'Local'], required: true, half: true },
  { name: 'adresse', label: 'Adresse', half: true },
  { name: 'ville', label: 'Ville', half: true, required: true },
  { name: 'prix', label: 'Prix de présentation', type: 'number', suffix: '€', half: true, required: true },
  { name: 'honoraires', label: 'Honoraires', type: 'number', suffix: '%', half: true },
  { name: 'surface', label: 'Surface', type: 'number', suffix: 'm²', half: true },
  { name: 'pieces', label: 'Pièces', type: 'number', half: true },
  { name: 'vendeur', label: 'Vendeur', half: true },
  { name: 'vendeurTel', label: 'Téléphone du vendeur', type: 'tel', half: true },
  { name: 'exclusivite', label: 'Mandat', type: 'select', options: ['Exclusif', 'Simple'], required: true, half: true },
  { name: 'statut', label: 'Statut', type: 'select', options: ['Actif', 'Sous offre', 'Sous compromis', 'Vendu'], required: true, half: true },
  { name: 'nego', label: 'Négociateur', type: 'select', options: NEGOS, required: true, half: true },
  { name: 'fin', label: 'Fin de mandat', type: 'date', half: true },
]
function Mandats({ openId }: { openId?: string }) {
  const mandats = useMandats(), acq = useAcquereurs()
  const [edit, setEdit] = useState<Partial<Mandat> | null>(null)
  const current = mandats.get(openId)
  const interesses = (m: Mandat) => acq.items.filter((a) => a.mandatId === m.id)
  const columns: Column<Mandat>[] = [
    { key: 'titre', label: 'Bien', value: (m) => m.titre, mobile: 'title', render: (m) => <span className="block"><span className="block font-medium">{m.titre}</span><span className="block text-xs text-muted">{m.ref} · {m.exclusivite}</span></span> },
    { key: 'ville', label: 'Ville', value: (m) => m.ville, mobile: 'sub' },
    { key: 'statut', label: 'Statut', value: (m) => m.statut, mobile: 'side', render: (m) => <Badge tone={statutTone[m.statut]} dot>{m.statut}</Badge> },
    { key: 'prix', label: 'Prix', value: (m) => m.prix, align: 'right', mobile: 'side', render: (m) => money(m.prix) },
    { key: 'acq', label: 'Acquéreurs', value: (m) => interesses(m).length, align: 'right', mobile: 'hide' },
    { key: 'nego', label: 'Négociateur', value: (m) => m.nego, mobile: 'sub', render: (m) => prenom(m.nego) },
    { key: 'fin', label: 'Fin de mandat', value: (m) => m.fin, mobile: 'hide', render: (m) => (m.statut === 'Vendu' ? '—' : <span className={cx(m.fin < day() && 'font-medium text-danger')}>{dateFr(m.fin)}</span>) },
  ]
  const portefeuille = mandats.items.filter((m) => m.statut !== 'Vendu')
  return (
    <>
      <PageHeader title="Mandats" sub={`${plural(portefeuille.length, 'mandat')} en portefeuille · ${money(portefeuille.reduce((s, m) => s + m.prix, 0))} de biens à vendre`}
        actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ type: 'Maison', exclusivite: 'Simple', statut: 'Actif', nego: NEGOS[0], honoraires: 5, debut: day(), fin: day(90), ref: `PC-${2450 + mandats.items.length}` })}>Mandat</Button>} />
      <DataTable rows={mandats.items} columns={columns} exportName="mandats.csv" searchPlaceholder="Rechercher un bien, une ville, un n° de mandat…" onRowClick={(m) => go(`mandats/${m.id}`)}
        filters={[
          { key: 'statut', label: 'Tous les statuts', options: ['Actif', 'Sous offre', 'Sous compromis', 'Vendu'].map((s) => ({ value: s, label: s })), match: (m, v) => m.statut === v },
          { key: 'nego', label: 'Toute l’équipe', options: NEGOS.map((n) => ({ value: n, label: n })), match: (m, v) => m.nego === v },
          { key: 'excl', label: 'Tous les mandats', options: ['Exclusif', 'Simple'].map((s) => ({ value: s, label: s })), match: (m, v) => m.exclusivite === v },
        ]} />
      {current && (
        <Drawer title={current.titre} sub={`Mandat ${current.ref} · ${current.exclusivite.toLowerCase()}`} onClose={() => go('mandats')} actions={<IconButton icon={Pencil} label="Modifier" onClick={() => setEdit(current)} />}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div><p className="text-xs text-muted">Prix de présentation</p><p className="tnum font-display text-2xl font-semibold">{money(current.prix)}</p></div>
            <Badge tone={statutTone[current.statut]} dot>{current.statut}</Badge>
          </div>
          <DetailRow label="Adresse" icon={MapPin}>{[current.adresse, current.ville].filter(Boolean).join(', ')}</DetailRow>
          <DetailRow label="Bien" icon={Ruler}>{current.type} · {current.surface} m²{current.pieces ? ` · ${plural(current.pieces, 'pièce')}` : ''}</DetailRow>
          <DetailRow label="Vendeur" icon={User}>{current.vendeur || '—'}{current.vendeurTel && <span className="block font-normal text-muted">{current.vendeurTel}</span>}</DetailRow>
          <DetailRow label="Négociateur" icon={Users}>{current.nego}</DetailRow>
          <DetailRow label="Honoraires" icon={Euro}>{String(current.honoraires).replace('.', ',')} % · {money((current.prix * current.honoraires) / 100)}</DetailRow>
          <DetailRow label="Fin de mandat" icon={CalendarDays}>{dateFr(current.fin, 'long')} <span className="font-normal text-muted">({relativeDay(current.fin).toLowerCase()})</span></DetailRow>
          <h4 className="mt-5 mb-2 text-sm font-semibold">Acquéreurs intéressés · {interesses(current).length}</h4>
          <div className="divide-y divide-line/70">
            {interesses(current).map((a) => (
              <button key={a.id} className="flex w-full items-center gap-3 py-2.5 text-left" onClick={() => go(`acquereurs/${a.id}`)}>
                <Avatar name={a.name} size={32} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{a.name}</span><span className="block text-[13px] text-muted">{stageOf(a.stage).label} · {prenom(a.nego)}</span></span>
                <RelanceBadge a={a} />
              </button>
            ))}
          </div>
          {!interesses(current).length && <p className="text-sm text-muted">Aucun acquéreur positionné sur ce bien.</p>}
        </Drawer>
      )}
      {edit && (
        <FormModal title={edit.id ? 'Modifier le mandat' : 'Nouveau mandat'} fields={mandatFields} initial={edit} onClose={() => setEdit(null)}
          onSubmit={(v) => {
            const clean = { ...v, prix: Number(v.prix) || 0, honoraires: Number(v.honoraires) || 0, surface: Number(v.surface) || 0, pieces: Number(v.pieces) || 0 }
            edit.id ? mandats.update(edit.id, clean) : mandats.add({ adresse: '', vendeur: '', vendeurTel: '', ...clean } as Mandat)
            toast(edit.id ? 'Mandat mis à jour' : 'Mandat ajouté au portefeuille', 'ok')
          }}
          onDelete={edit.id ? async () => {
            if (await confirm({ title: 'Supprimer ce mandat ?', text: 'Les acquéreurs positionnés restent dans le suivi.', danger: true, confirm: 'Supprimer' })) { mandats.remove(edit.id!); setEdit(null); go('mandats'); toast('Mandat supprimé') }
          } : undefined} />
      )}
    </>
  )
}

/* ---------- Agenda partagé ---------- */
function Agenda() {
  const visites = useCollection('visites', seed.visites)
  const [edit, setEdit] = useState<Record<string, any> | null>(null)
  return (
    <>
      <PageHeader title="Agenda de l’agence" sub="Visites, estimations et signatures de toute l’équipe" actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ date: day(), tone: 'accent' })}>Rendez-vous</Button>} />
      <Calendar events={visites.items} onAdd={(date) => setEdit({ date, tone: 'accent' })} onEventClick={setEdit} />
      {edit && (
        <FormModal title={edit.id ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous'} initial={edit} onClose={() => setEdit(null)}
          fields={[
            { name: 'title', label: 'Objet', required: true, placeholder: 'Visite · nom de l’acquéreur' },
            { name: 'date', label: 'Date', type: 'date', required: true, half: true },
            { name: 'time', label: 'Heure', type: 'time', half: true },
            { name: 'sub', label: 'Bien et négociateur', placeholder: 'T3 quai Félix Faure · Bastien' },
            { name: 'tone', label: 'Nature', type: 'select', options: [{ value: 'accent', label: 'Visite' }, { value: 'info', label: 'Estimation' }, { value: 'ok', label: 'Signature' }, { value: 'neutral', label: 'Autre' }], required: true },
          ]}
          onSubmit={(v) => { edit.id ? visites.update(edit.id, v) : visites.add(v as any); toast('Agenda mis à jour', 'ok') }}
          onDelete={edit.id ? () => { visites.remove(edit.id); setEdit(null); toast('Rendez-vous supprimé') } : undefined} />
      )}
    </>
  )
}
