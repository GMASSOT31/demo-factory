// Application modèle : chaque page montre un composant du socle dans un cas réel.
// Pour une nouvelle démonstration : ne garder que les pages utiles, renommer, adapter les données.
import { useState } from 'react'
import { Boxes, Calculator as CalcIcon, CalendarDays, CircleCheck, Euro, FileText, Kanban as KanbanIcon, LayoutDashboard, Mail, MapPin, Pencil, Phone, Plus, Sparkles, TrendingUp, Users } from 'lucide-react'
import {
  AppShell, AreaChart, AuthGate, Avatar, Badge, Button, Calculator, Calendar, Card, CardTitle, confirm, CsvImport, DataTable, dateFr, DetailRow, DocumentList, Donut, Drawer,
  FormModal, go, IconButton, Kanban, Kpi, KpiGrid, money, PageHeader, PrintButton, relativeDay, Stepper, StockBadge, TaskList, Timeline, toast, useCollection, useRoute,
  type Column, type FieldDef, type NavItem, type Tone,
} from './kit'
import * as seed from './data'
import type { Client, Deal, Product } from './data'

const ICON = Sparkles
const statusTone: Record<Client['status'], Tone> = { Actif: 'ok', Prospect: 'info', Inactif: 'neutral' }

export default function App() {
  return (
    <AuthGate icon={ICON} points={['Pilotage en temps réel', 'Clients, planning et stock au même endroit', 'Pensé pour le téléphone']}>
      <Main />
    </AuthGate>
  )
}

function Main() {
  const { page, param } = useRoute('accueil')
  const tasks = useCollection('tasks', seed.tasks)
  const nav: NavItem[] = [
    { id: 'accueil', label: 'Accueil', icon: LayoutDashboard },
    { id: 'pipeline', label: 'Pipeline', icon: KanbanIcon },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'planning', label: 'Planning', icon: CalendarDays },
    { id: 'taches', label: 'Tâches', icon: CircleCheck, badge: tasks.items.filter((t) => !t.done).length },
    { id: 'stock', label: 'Stock', icon: Boxes },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'calcul', label: 'Simulateur', icon: CalcIcon },
  ]
  return (
    <AppShell nav={nav} current={page} icon={ICON}>
      {page === 'accueil' && <Dashboard />}
      {page === 'pipeline' && <Pipeline />}
      {page === 'clients' && <Clients openId={param} />}
      {page === 'planning' && <Planning />}
      {page === 'taches' && <Tasks />}
      {page === 'stock' && <Stock />}
      {page === 'documents' && <Documents />}
      {page === 'calcul' && <Simulator />}
    </AppShell>
  )
}

/* ---------- Tableau de bord ---------- */
function Dashboard() {
  const deals = useCollection('deals', seed.deals)
  const clients = useCollection('clients', seed.clients)
  const tasks = useCollection('tasks', seed.tasks)
  const events = useCollection('events', seed.events)
  const open = deals.items.filter((d) => d.stage !== 'gagne')
  const won = deals.items.filter((d) => d.stage === 'gagne')
  return (
    <>
      <PageHeader title="Bonjour Gaby" sub={`${dateFr(seed.events[0].date, 'long')} · ${events.items.filter((e) => e.date === seed.events[0].date).length} rendez-vous aujourd’hui`} actions={<PrintButton />} />
      <KpiGrid>
        <Kpi label="Chiffre d’affaires" value={money(seed.revenue.at(-1)!)} delta={16.7} deltaLabel="vs mois dernier" icon={Euro} spark={seed.revenue} />
        <Kpi label="Affaires en cours" value={money(open.reduce((s, d) => s + d.amount, 0))} deltaLabel={`${open.length} affaires`} icon={TrendingUp} onClick={() => go('pipeline')} />
        <Kpi label="Clients actifs" value={clients.items.filter((c) => c.status === 'Actif').length} delta={8} deltaLabel="ce trimestre" icon={Users} onClick={() => go('clients')} />
        <Kpi label="Signé ce mois" value={money(won.reduce((s, d) => s + d.amount, 0))} deltaLabel={`${won.length} affaire${won.length > 1 ? 's' : ''}`} icon={CircleCheck} />
      </KpiGrid>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle sub="12 derniers mois, comparé à l’an passé">Chiffre d’affaires</CardTitle>
          <AreaChart labels={seed.months} series={[{ name: 'Cette année', data: seed.revenue }, { name: 'An passé', data: seed.revenuePrev }]} format={(n) => money(n)} />
        </Card>
        <Card>
          <CardTitle sub="Par étape">Répartition du pipeline</CardTitle>
          <Donut centerLabel="affaires" data={seed.STAGES.map((s) => ({ label: s.label, value: deals.items.filter((d) => d.stage === s.id).length }))} />
        </Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle action={<Button size="sm" variant="ghost" onClick={() => go('taches')}>Tout voir</Button>}>À faire</CardTitle>
          <TaskList tasks={tasks.items.filter((t) => !t.done).slice(0, 4)} onToggle={(id) => { tasks.update(id, { done: true }); toast('Tâche terminée') }} />
        </Card>
        <Card>
          <CardTitle>Activité récente</CardTitle>
          <Timeline items={[
            { id: '1', title: <>Affaire <b>Contrat annuel</b> gagnée</>, sub: 'Roussel Design', date: seed.deals[1].due, icon: CircleCheck, tone: 'ok' },
            { id: '2', title: <>Nouveau prospect <b>Sarah Benali</b></>, sub: 'Cabinet Benali', date: seed.clients[4].since, icon: Users },
            { id: '3', title: <>Stock bas : <b>Carnet relié</b></>, sub: '6 unités restantes', date: seed.docs[2].date, icon: Boxes, tone: 'warn' },
          ]} />
        </Card>
      </div>
    </>
  )
}

/* ---------- Pipeline ---------- */
const dealFields: FieldDef[] = [
  { name: 'title', label: 'Intitulé', required: true },
  { name: 'client', label: 'Client', required: true },
  { name: 'amount', label: 'Montant', type: 'number', suffix: '€', half: true },
  { name: 'due', label: 'Échéance', type: 'date', half: true },
  { name: 'stage', label: 'Étape', type: 'select', required: true, options: seed.STAGES.map((s) => ({ value: s.id, label: s.label })) },
]
function Pipeline() {
  const deals = useCollection('deals', seed.deals)
  const [edit, setEdit] = useState<Partial<Deal> | null>(null)
  return (
    <>
      <PageHeader title="Pipeline" sub="Glissez une affaire pour changer son étape" actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ stage: 'nouveau' })}>Nouvelle affaire</Button>} />
      <Kanban columns={seed.STAGES} items={deals.items} columnOf={(d) => d.stage}
        onMove={(id, stage) => { deals.update(id, { stage }); toast(`Déplacée vers « ${seed.STAGES.find((s) => s.id === stage)!.label} »`) }}
        columnInfo={(list) => money(list.reduce((s, d) => s + d.amount, 0))}
        onCardClick={setEdit}
        renderCard={(d) => (
          <>
            <p className="text-sm font-medium">{d.title}</p>
            <p className="mt-0.5 text-[13px] text-muted">{d.client}</p>
            <div className="mt-3 flex items-center justify-between text-[13px]"><span className="tnum font-semibold">{money(d.amount)}</span><span className="text-muted">{relativeDay(d.due)}</span></div>
          </>
        )} />
      {edit && (
        <FormModal title={edit.id ? 'Modifier l’affaire' : 'Nouvelle affaire'} fields={dealFields} initial={edit} onClose={() => setEdit(null)}
          onSubmit={(v) => { edit.id ? deals.update(edit.id, v) : deals.add(v as Deal); toast(edit.id ? 'Affaire mise à jour' : 'Affaire créée') }}
          onDelete={edit.id ? () => { deals.remove(edit.id!); setEdit(null); toast('Affaire supprimée') } : undefined} />
      )}
    </>
  )
}

/* ---------- Clients ---------- */
const clientFields: FieldDef[] = [
  { name: 'name', label: 'Nom', required: true, half: true },
  { name: 'company', label: 'Société', half: true },
  { name: 'email', label: 'E-mail', type: 'email' },
  { name: 'phone', label: 'Téléphone', type: 'tel', half: true },
  { name: 'city', label: 'Ville', half: true },
  { name: 'status', label: 'Statut', type: 'select', required: true, options: ['Actif', 'Prospect', 'Inactif'] },
  { name: 'notes', label: 'Notes', type: 'textarea' },
]
function Clients({ openId }: { openId?: string }) {
  const clients = useCollection('clients', seed.clients)
  const [edit, setEdit] = useState<Partial<Client> | null>(null)
  const current = clients.get(openId)
  const columns: Column<Client>[] = [
    { key: 'name', label: 'Client', value: (c) => c.name, mobile: 'title', render: (c) => <span className="flex items-center gap-3"><Avatar name={c.name} size={32} /><span className="font-medium">{c.name}</span></span> },
    { key: 'company', label: 'Société', value: (c) => c.company, mobile: 'sub' },
    { key: 'city', label: 'Ville', value: (c) => c.city, mobile: 'sub' },
    { key: 'status', label: 'Statut', value: (c) => c.status, mobile: 'side', render: (c) => <Badge tone={statusTone[c.status]} dot>{c.status}</Badge> },
    { key: 'revenue', label: 'Chiffre d’affaires', value: (c) => c.revenue, align: 'right', mobile: 'side', render: (c) => money(c.revenue) },
  ]
  return (
    <>
      <PageHeader title="Clients" sub={`${clients.items.length} fiches`} actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ status: 'Prospect' })}>Nouveau client</Button>} />
      <DataTable rows={clients.items} columns={columns} exportName="clients.csv" searchPlaceholder="Rechercher un client…" onRowClick={(c) => go(`clients/${c.id}`)}
        filters={[
          { key: 'status', label: 'Tous les statuts', options: ['Actif', 'Prospect', 'Inactif'].map((s) => ({ value: s, label: s })), match: (c, v) => c.status === v },
          { key: 'city', label: 'Toutes les villes', options: [...new Set(clients.items.map((c) => c.city))].sort().map((s) => ({ value: s, label: s })), match: (c, v) => c.city === v },
        ]}
        toolbar={<CsvImport onRows={(rows) => {
          rows.forEach((r) => clients.add({ name: r['Client'] || r['Nom'] || 'Sans nom', company: r['Société'] ?? '', email: r['E-mail'] ?? '', phone: r['Téléphone'] ?? '', city: r['Ville'] ?? '', status: 'Prospect', revenue: 0, since: seed.events[0].date }))
          toast(`${rows.length} client${rows.length > 1 ? 's' : ''} importé${rows.length > 1 ? 's' : ''}`)
        }} />} />
      {current && (
        <Drawer title={current.name} sub={current.company} onClose={() => go('clients')} actions={<IconButton icon={Pencil} label="Modifier" onClick={() => setEdit(current)} />}>
          <div className="mb-5 flex items-center gap-4">
            <Avatar name={current.name} size={56} />
            <div><Badge tone={statusTone[current.status]} dot>{current.status}</Badge><p className="tnum mt-1.5 font-display text-2xl font-semibold">{money(current.revenue)}</p></div>
          </div>
          <DetailRow label="E-mail" icon={Mail}>{current.email || '—'}</DetailRow>
          <DetailRow label="Téléphone" icon={Phone}>{current.phone || '—'}</DetailRow>
          <DetailRow label="Ville" icon={MapPin}>{current.city || '—'}</DetailRow>
          <DetailRow label="Client depuis" icon={CalendarDays}>{dateFr(current.since)}</DetailRow>
          {current.notes && <p className="mt-4 rounded-ctl bg-ink/[0.04] p-3 text-sm">{current.notes}</p>}
        </Drawer>
      )}
      {edit && (
        <FormModal title={edit.id ? 'Modifier le client' : 'Nouveau client'} fields={clientFields} initial={edit} onClose={() => setEdit(null)}
          onSubmit={(v) => { edit.id ? clients.update(edit.id, v) : clients.add({ revenue: 0, since: seed.events[0].date, ...v } as Client); toast(edit.id ? 'Client mis à jour' : 'Client ajouté') }}
          onDelete={edit.id ? async () => { if (await confirm({ title: 'Supprimer ce client ?', danger: true, confirm: 'Supprimer' })) { clients.remove(edit.id!); setEdit(null); go('clients'); toast('Client supprimé') } } : undefined} />
      )}
    </>
  )
}

/* ---------- Planning ---------- */
function Planning() {
  const events = useCollection('events', seed.events)
  const [edit, setEdit] = useState<Record<string, any> | null>(null)
  return (
    <>
      <PageHeader title="Planning" actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ date: seed.events[0].date })}>Rendez-vous</Button>} />
      <Calendar events={events.items} onAdd={(date) => setEdit({ date })} onEventClick={setEdit} />
      {edit && (
        <FormModal title={edit.id ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous'} initial={edit} onClose={() => setEdit(null)}
          fields={[{ name: 'title', label: 'Objet', required: true }, { name: 'date', label: 'Date', type: 'date', required: true, half: true }, { name: 'time', label: 'Heure', type: 'time', half: true }, { name: 'sub', label: 'Précision' }]}
          onSubmit={(v) => { edit.id ? events.update(edit.id, v) : events.add({ tone: 'accent', ...v } as any); toast('Planning mis à jour') }}
          onDelete={edit.id ? () => { events.remove(edit.id); setEdit(null); toast('Rendez-vous supprimé') } : undefined} />
      )}
    </>
  )
}

/* ---------- Tâches ---------- */
function Tasks() {
  const tasks = useCollection('tasks', seed.tasks)
  const left = tasks.items.filter((t) => !t.done).length
  return (
    <>
      <PageHeader title="Tâches" sub={`${left} à faire · ${tasks.items.length - left} terminée${tasks.items.length - left > 1 ? 's' : ''}`} />
      <Card className="max-w-2xl">
        <TaskList tasks={tasks.items} onToggle={(id) => tasks.update(id, { done: !tasks.get(id)!.done })} onAdd={(title) => tasks.add({ title, done: false })} onRemove={tasks.remove} />
      </Card>
    </>
  )
}

/* ---------- Stock ---------- */
function Stock() {
  const products = useCollection('products', seed.products)
  const [edit, setEdit] = useState<Partial<Product> | null>(null)
  const low = products.items.filter((p) => p.qty <= p.min).length
  const columns: Column<Product>[] = [
    { key: 'name', label: 'Article', value: (p) => p.name, mobile: 'title', render: (p) => <span className="font-medium">{p.name}</span> },
    { key: 'ref', label: 'Référence', value: (p) => p.ref, mobile: 'sub' },
    { key: 'category', label: 'Catégorie', value: (p) => p.category, mobile: 'hide' },
    { key: 'state', label: 'État', value: (p) => (p.qty <= 0 ? 'Rupture' : p.qty <= p.min ? 'Stock bas' : 'En stock'), mobile: 'sub', render: (p) => <StockBadge qty={p.qty} min={p.min} /> },
    { key: 'qty', label: 'Quantité', value: (p) => p.qty, align: 'right', mobile: 'side', render: (p) => <Stepper value={p.qty} onChange={(qty) => products.update(p.id, { qty })} /> },
    { key: 'value', label: 'Valeur', value: (p) => p.qty * p.price, align: 'right', mobile: 'hide', render: (p) => money(p.qty * p.price) },
  ]
  return (
    <>
      <PageHeader title="Stock" sub={`${low} article${low > 1 ? 's' : ''} à réapprovisionner · valeur ${money(products.items.reduce((s, p) => s + p.qty * p.price, 0))}`}
        actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({})}>Article</Button>} />
      <DataTable rows={products.items} columns={columns} exportName="stock.csv" searchPlaceholder="Rechercher un article…" onRowClick={setEdit}
        filters={[{ key: 'cat', label: 'Toutes les catégories', options: [...new Set(products.items.map((p) => p.category))].map((c) => ({ value: c, label: c })), match: (p, v) => p.category === v }]} />
      {edit && (
        <FormModal title={edit.id ? 'Modifier l’article' : 'Nouvel article'} initial={edit} onClose={() => setEdit(null)}
          fields={[{ name: 'name', label: 'Désignation', required: true }, { name: 'ref', label: 'Référence', half: true }, { name: 'category', label: 'Catégorie', half: true }, { name: 'qty', label: 'Quantité', type: 'number', half: true }, { name: 'min', label: 'Seuil d’alerte', type: 'number', half: true }, { name: 'price', label: 'Prix unitaire', type: 'number', suffix: '€' }]}
          onSubmit={(v) => { edit.id ? products.update(edit.id, v) : products.add(v as Product); toast('Stock mis à jour') }}
          onDelete={edit.id ? () => { products.remove(edit.id!); setEdit(null); toast('Article supprimé') } : undefined} />
      )}
    </>
  )
}

/* ---------- Documents ---------- */
function Documents() {
  const docs = useCollection('docs', seed.docs)
  return (
    <>
      <PageHeader title="Documents" sub="Aperçus simulés, aucun fichier n’est envoyé" />
      <DocumentList docs={docs.items} onAdd={(d) => docs.add(d)} onRemove={docs.remove} />
    </>
  )
}

/* ---------- Simulateur ---------- */
function Simulator() {
  return (
    <>
      <PageHeader title="Simulateur de devis" sub="Le résultat se met à jour en direct" actions={<PrintButton />} />
      <Calculator
        inputs={[
          { name: 'days', label: 'Jours de prestation', min: 1, max: 60, value: 12, unit: 'j' },
          { name: 'rate', label: 'Tarif journalier', min: 300, max: 1500, step: 10, value: 650, unit: '€' },
          { name: 'discount', label: 'Remise', min: 0, max: 30, value: 5, unit: '%' },
          { name: 'vat', label: 'TVA', type: 'select', value: '20', options: [{ value: '20', label: '20 %' }, { value: '10', label: '10 %' }, { value: '0', label: 'Exonéré' }] },
        ]}
        compute={(v) => {
          const base = v.days * v.rate, disc = base * (v.discount / 100), ht = base - disc, tva = ht * (Number(v.vat) / 100)
          return [
            { label: 'Total TTC', value: money(ht + tva), strong: true },
            { label: 'Montant brut', value: money(base) },
            { label: 'Remise', value: `− ${money(disc)}` },
            { label: 'Total HT', value: money(ht) },
            { label: 'TVA', value: money(tva) },
          ]
        }}
      />
    </>
  )
}
