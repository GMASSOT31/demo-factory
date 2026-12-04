// Maison Valcourt : site vitrine public + espace d'administration (#/admin) protégé par la connexion de démonstration.
import { useState } from 'react'
import { CalendarCheck, CalendarDays, Eye, EyeOff, Globe, Home, Images, Inbox, Mail, MapPin, MessageSquareQuote, Pencil, Phone, Plus, Ruler, Signature, Trash2, Wallet } from 'lucide-react'
import {
  AppShell, AuthGate, Avatar, Badge, Button, Card, confirm, DataTable, dateFr, DetailRow, Drawer, EmptyState, Field, FormModal, go, IconButton, Kpi, KpiGrid, PageHeader,
  relativeDay, Select, Textarea, toast, Toggle, useCollection, useRoute, day,
  type Column, type FieldDef, type NavItem, type Tone,
} from './kit'
import * as seed from './data'
import type { Avis, Demande, Realisation, Statut } from './data'
import Site, { ICON } from './pages/Site'
import { Interior } from './pages/Interior'

export default function App() {
  const { page } = useRoute('')
  return page.startsWith('admin') ? <Admin /> : <Site />
}

function Admin() {
  return (
    <AuthGate icon={ICON} points={['Les demandes de rendez-vous reçues par le site', 'Un statut pour suivre chaque prospect', 'Les réalisations et les avis du site, modifiables en un geste']}>
      <AdminMain />
    </AuthGate>
  )
}

function AdminMain() {
  const { page, param } = useRoute('admin')
  const demandes = useCollection('demandes', seed.demandes)
  const nouvelles = demandes.items.filter((d) => d.statut === 'Nouvelle').length
  const nav: NavItem[] = [
    { id: 'admin', label: 'Demandes', icon: Inbox, badge: nouvelles || undefined },
    { id: 'admin-realisations', label: 'Réalisations', icon: Images },
    { id: 'admin-avis', label: 'Avis', icon: MessageSquareQuote },
  ]
  return (
    <AppShell nav={nav} current={page} icon={ICON} userRole="Administration">
      {page === 'admin' && <Demandes openId={param} />}
      {page === 'admin-realisations' && <Realisations />}
      {page === 'admin-avis' && <AvisAdmin />}
    </AppShell>
  )
}
const VoirSite = () => <Button icon={Globe} onClick={() => go('')}>Voir le site</Button>

/* ---------- Demandes de rendez-vous ---------- */
const statutTone: Record<Statut, Tone> = { 'Nouvelle': 'accent', 'Contactée': 'info', 'Rendez-vous fixé': 'warn', 'Projet signé': 'ok', 'Sans suite': 'neutral' }

function Demandes({ openId }: { openId?: string }) {
  const demandes = useCollection('demandes', seed.demandes)
  const current = demandes.get(openId)
  const count = (s: Statut) => demandes.items.filter((d) => d.statut === s).length
  const recent = demandes.items.filter((d) => d.date >= day(-30)).length
  const columns: Column<Demande>[] = [
    { key: 'nom', label: 'Demande', value: (d) => d.nom, mobile: 'title', render: (d) => <span className="flex items-center gap-3"><Avatar name={d.nom} size={32} /><span className="font-medium">{d.nom}</span></span> },
    { key: 'prestation', label: 'Projet', value: (d) => d.prestation, mobile: 'sub' },
    { key: 'bien', label: 'Lieu', value: (d) => `${d.bien} ${d.ville}`, mobile: 'hide', render: (d) => <span>{d.bien}<span className="block text-[13px] text-muted">{d.ville || '—'}</span></span> },
    { key: 'budget', label: 'Budget', value: (d) => d.budget, mobile: 'hide' },
    { key: 'date', label: 'Reçue', value: (d) => d.date, mobile: 'sub', render: (d) => relativeDay(d.date) },
    { key: 'statut', label: 'Statut', value: (d) => d.statut, mobile: 'side', render: (d) => <Badge tone={statutTone[d.statut]} dot>{d.statut}</Badge> },
  ]
  const supprimer = async (d: Demande) => {
    if (await confirm({ title: 'Supprimer cette demande ?', text: `La demande de ${d.nom} sera définitivement retirée.`, danger: true, confirm: 'Supprimer' })) { demandes.remove(d.id); go('admin'); toast('Demande supprimée') }
  }
  return (
    <>
      <PageHeader title="Demandes de rendez-vous" sub={`${demandes.items.length} demande${demandes.items.length > 1 ? 's' : ''} reçue${demandes.items.length > 1 ? 's' : ''} par le formulaire du site`} actions={<VoirSite />} />
      <KpiGrid>
        <Kpi label="À rappeler" value={count('Nouvelle')} deltaLabel="nouvelles demandes" icon={Inbox} />
        <Kpi label="Rendez-vous fixés" value={count('Rendez-vous fixé')} deltaLabel="premières rencontres" icon={CalendarCheck} />
        <Kpi label="Projets signés" value={count('Projet signé')} deltaLabel="lettres de mission" icon={Signature} />
        <Kpi label="Sur 30 jours" value={recent} deltaLabel="demandes reçues" icon={CalendarDays} />
      </KpiGrid>
      <div className="mt-4">
        <DataTable rows={demandes.items} columns={columns} exportName="demandes-rendez-vous.csv" searchPlaceholder="Rechercher une demande…" onRowClick={(d) => go(`admin/${d.id}`)} empty="Aucune demande pour le moment"
          filters={[
            { key: 'statut', label: 'Tous les statuts', options: seed.STATUTS.map((s) => ({ value: s, label: s })), match: (d, v) => d.statut === v },
            { key: 'prestation', label: 'Tous les projets', options: seed.PRESTATIONS.map((s) => ({ value: s, label: s })), match: (d, v) => d.prestation === v },
          ]} />
      </div>
      {current && (
        <Drawer title={current.nom} sub={`Demande reçue ${relativeDay(current.date).toLowerCase()} · ${dateFr(current.date, 'long')}`} onClose={() => go('admin')}
          actions={<IconButton icon={Trash2} label="Supprimer" onClick={() => supprimer(current)} />}
          footer={<div className="flex w-full flex-wrap justify-between gap-2"><Button variant="danger" icon={Trash2} onClick={() => supprimer(current)}>Supprimer</Button><Button variant="primary" onClick={() => go('admin')}>Fermer</Button></div>}>
          <Field label="Statut" className="mb-5">
            <Select name="statut" value={current.statut} onChange={(e) => { demandes.update(current.id, { statut: e.target.value as Statut }); toast(`Statut : ${e.target.value}`) }}>
              {seed.STATUTS.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </Field>
          <DetailRow label="Téléphone" icon={Phone}>{current.tel ? <a className="underline-offset-4 hover:underline" href={`tel:${current.tel.replace(/\s/g, '')}`}>{current.tel}</a> : '—'}</DetailRow>
          <DetailRow label="E-mail" icon={Mail}><span className="break-all">{current.email || '—'}</span></DetailRow>
          <DetailRow label="Rappel souhaité" icon={CalendarDays}>{current.creneau}</DetailRow>
          <DetailRow label="Projet" icon={Pencil}>{current.prestation}</DetailRow>
          <DetailRow label="Bien" icon={Home}>{current.bien}</DetailRow>
          <DetailRow label="Secteur" icon={MapPin}>{current.ville || '—'}</DetailRow>
          <DetailRow label="Surface" icon={Ruler}>{current.surface ? `${current.surface} m²` : '—'}</DetailRow>
          <DetailRow label="Budget" icon={Wallet}>{current.budget}</DetailRow>
          {current.message && <><p className="mt-5 mb-1.5 text-[13px] font-medium text-ink/80">Message</p><p className="rounded-ctl bg-ink/[0.04] p-3 text-sm leading-relaxed whitespace-pre-line">{current.message}</p></>}
          <Field label="Note interne" className="mt-5">
            <Textarea name="note" rows={3} value={current.note ?? ''} placeholder="Compte rendu d’appel, date de la première rencontre…" onChange={(e) => demandes.update(current.id, { note: e.target.value })} />
          </Field>
        </Drawer>
      )}
    </>
  )
}

/* ---------- Réalisations affichées sur le site ---------- */
const realisationFields: FieldDef[] = [
  { name: 'titre', label: 'Titre', required: true },
  { name: 'lieu', label: 'Lieu', required: true, half: true, placeholder: 'Chartrons, Bordeaux' },
  { name: 'type', label: 'Type de bien', type: 'select', required: true, half: true, options: [...seed.BIENS] },
  { name: 'surface', label: 'Surface', type: 'number', suffix: 'm²', half: true },
  { name: 'duree', label: 'Durée', type: 'number', suffix: 'mois', half: true },
  { name: 'annee', label: 'Année de livraison', type: 'number', half: true },
  { name: 'scene', label: 'Pièce illustrée', type: 'select', required: true, half: true, options: [...seed.SCENES] },
  { name: 'ambiance', label: 'Ambiance de l’illustration', type: 'select', required: true, options: [...seed.AMBIANCES] },
  { name: 'resume', label: 'Accroche', required: true, hint: 'Une phrase, affichée en tête de la fiche.' },
  { name: 'detail', label: 'Description', type: 'textarea' },
  { name: 'visible', label: 'Afficher sur le site', type: 'toggle' },
]
function Realisations() {
  const realisations = useCollection('realisations', seed.realisations)
  const [edit, setEdit] = useState<Partial<Realisation> | null>(null)
  const visibles = realisations.items.filter((r) => r.visible).length
  return (
    <>
      <PageHeader title="Réalisations" sub={`${visibles} affichée${visibles > 1 ? 's' : ''} sur le site · ${realisations.items.length - visibles} masquée${realisations.items.length - visibles > 1 ? 's' : ''}`}
        actions={<><VoirSite /><Button variant="primary" icon={Plus} onClick={() => setEdit({ visible: true, annee: new Date().getFullYear(), type: 'Appartement', scene: 'Salon', ambiance: 'Pierre et chêne' })}>Ajouter</Button></>} />
      {realisations.items.length === 0 && <EmptyState icon={Images} title="Aucune réalisation" text="Ajoutez un premier projet pour le présenter sur le site." />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {realisations.items.map((r) => (
          <Card key={r.id} pad={false} className="overflow-hidden">
            <button className="block w-full text-left" onClick={() => setEdit(r)} aria-label={`Modifier ${r.titre}`}>
              <div className={r.visible ? 'aspect-[16/9]' : 'aspect-[16/9] opacity-45 grayscale'}><Interior scene={r.scene} ambiance={r.ambiance} /></div>
              <div className="px-4 pt-4">
                <p className="font-display text-[17px] leading-snug font-medium">{r.titre}</p>
                <p className="mt-1 text-[13px] text-muted">{r.type} · {r.lieu} · {r.surface} m² · {r.annee}</p>
              </div>
            </button>
            <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-4">
              <Toggle checked={r.visible} label={r.visible ? 'Affichée sur le site' : 'Masquée'} onChange={(visible) => { realisations.update(r.id, { visible }); toast(visible ? 'Réalisation affichée sur le site' : 'Réalisation masquée') }} />
              <IconButton icon={Pencil} label="Modifier" onClick={() => setEdit(r)} />
            </div>
          </Card>
        ))}
      </div>
      {edit && (
        <FormModal title={edit.id ? 'Modifier la réalisation' : 'Nouvelle réalisation'} sub="Les changements sont visibles immédiatement sur le site." fields={realisationFields} initial={edit} onClose={() => setEdit(null)}
          onSubmit={(v) => { edit.id ? realisations.update(edit.id, v) : realisations.add(v as Realisation); toast(edit.id ? 'Réalisation mise à jour' : 'Réalisation ajoutée') }}
          onDelete={edit.id ? async () => { if (await confirm({ title: 'Supprimer cette réalisation ?', text: 'Elle disparaîtra aussi du site.', danger: true, confirm: 'Supprimer' })) { realisations.remove(edit.id!); setEdit(null); toast('Réalisation supprimée') } } : undefined} />
      )}
    </>
  )
}

/* ---------- Avis affichés sur le site ---------- */
const avisFields: FieldDef[] = [
  { name: 'quote', label: 'Témoignage', type: 'textarea', required: true },
  { name: 'name', label: 'Signature', required: true, half: true },
  { name: 'role', label: 'Projet', required: true, half: true, placeholder: 'Échoppe à Saint-Genès' },
  { name: 'visible', label: 'Afficher sur le site', type: 'toggle' },
]
function AvisAdmin() {
  const avis = useCollection('avis', seed.avis)
  const [edit, setEdit] = useState<Partial<Avis> | null>(null)
  const visibles = avis.items.filter((a) => a.visible).length
  return (
    <>
      <PageHeader title="Avis" sub={`Le site présente les trois premiers avis affichés · ${visibles} affiché${visibles > 1 ? 's' : ''} actuellement`}
        actions={<><VoirSite /><Button variant="primary" icon={Plus} onClick={() => setEdit({ visible: true })}>Ajouter</Button></>} />
      {avis.items.length === 0 && <EmptyState icon={MessageSquareQuote} title="Aucun avis" text="Ajoutez le témoignage d’un client pour l’afficher sur le site." />}
      <div className="grid max-w-4xl gap-4 md:grid-cols-2">
        {avis.items.map((a) => (
          <Card key={a.id} className={a.visible ? '' : 'opacity-70'}>
            <p className="text-[15px] leading-relaxed">« {a.quote} »</p>
            <p className="mt-4 text-sm"><span className="font-semibold">{a.name}</span><span className="block text-muted">{a.role}</span></p>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3">
              <Badge tone={a.visible ? 'ok' : 'neutral'}>{a.visible ? <Eye size={13} /> : <EyeOff size={13} />}{a.visible ? 'Affiché' : 'Masqué'}</Badge>
              <span className="flex items-center gap-1">
                <Button size="sm" variant="ghost" onClick={() => { avis.update(a.id, { visible: !a.visible }); toast(a.visible ? 'Avis masqué' : 'Avis affiché sur le site') }}>{a.visible ? 'Masquer' : 'Afficher'}</Button>
                <IconButton icon={Pencil} label="Modifier" onClick={() => setEdit(a)} />
              </span>
            </div>
          </Card>
        ))}
      </div>
      {edit && (
        <FormModal title={edit.id ? 'Modifier l’avis' : 'Nouvel avis'} fields={avisFields} initial={edit} onClose={() => setEdit(null)}
          onSubmit={(v) => { edit.id ? avis.update(edit.id, v) : avis.add(v as Avis); toast(edit.id ? 'Avis mis à jour' : 'Avis ajouté') }}
          onDelete={edit.id ? async () => { if (await confirm({ title: 'Supprimer cet avis ?', danger: true, confirm: 'Supprimer' })) { avis.remove(edit.id!); setEdit(null); toast('Avis supprimé') } } : undefined} />
      )}
    </>
  )
}
