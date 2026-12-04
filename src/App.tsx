// Chantier Clair : suivi de chantiers pour un plombier-chauffagiste (patron + deux ouvriers).
import { useState } from 'react'
import { ArrowLeft, Banknote, CalendarDays, ChevronRight, CircleCheck, ClipboardList, HardHat, LayoutDashboard, MapPin, NotebookPen, Package, Pencil, Phone, Plus, ShoppingCart, Trash2, TriangleAlert, User, Wallet, Wrench } from 'lucide-react'
import {
  AppShell, AuthGate, Avatar, Badge, BarList, Button, Card, CardTitle, confirm, DataTable, dateFr, day, DetailRow, EmptyState, FormModal, go, IconButton, Kpi, KpiGrid, Menu, money,
  PageHeader, Progress, relativeDay, Ring, SearchInput, Segmented, TaskList, toast, useCollection, useRoute, WeekPlanner,
  type Column, type FieldDef, type NavItem, type Tone,
} from './kit'
import * as seed from './data'
import type { Article, Chantier, Etat, Paiement, Passage, Statut, Tache } from './data'

const ICON = Wrench
const statutTone: Record<Statut, Tone> = { 'À démarrer': 'info', 'En cours': 'accent', 'En attente': 'warn', 'Terminé': 'ok' }
const etatTone: Record<Etat, Tone> = { 'À commander': 'danger', 'Commandé': 'warn', 'Reçu': 'ok' }
const sum = <T,>(list: T[], f: (x: T) => number) => list.reduce((s, x) => s + f(x), 0)
const pl = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`
const cout = (a: Article) => a.qte * a.prix

function useData() {
  const chantiers = useCollection<Chantier>('chantiers', seed.chantiers)
  const taches = useCollection<Tache>('taches', seed.taches)
  const articles = useCollection<Article>('articles', seed.articles)
  const paiements = useCollection<Paiement>('paiements', seed.paiements)
  const passages = useCollection<Passage>('passages', seed.passages)
  const bilan = (c: Chantier) => {
    const t = taches.items.filter((x) => x.chantierId === c.id)
    const faites = t.filter((x) => x.done).length
    const encaisse = sum(paiements.items.filter((x) => x.chantierId === c.id), (x) => x.montant)
    const aCommander = articles.items.filter((x) => x.chantierId === c.id && x.etat === 'À commander')
    return { total: t.length, faites, restantes: t.length - faites, avancement: t.length ? Math.round((faites / t.length) * 100) : 0, encaisse, reste: c.devis - encaisse, aCommander }
  }
  const nom = (id?: string) => { const c = chantiers.get(id); return c ? `${c.client} · ${c.titre}` : 'Chantier supprimé' }
  const options = chantiers.items.map((c) => ({ value: c.id, label: `${c.client} · ${c.titre}` }))
  return { chantiers, taches, articles, paiements, passages, bilan, nom, options }
}
type Data = ReturnType<typeof useData>

export default function App() {
  return (
    <AuthGate icon={ICON} points={['Où en est chaque chantier, d’un coup d’œil', 'Ce qui est commandé, ce qui reste à commander', 'Ce que le client a payé, ce qu’il vous doit']}>
      <Main />
    </AuthGate>
  )
}

function Main() {
  const { page, param } = useRoute('accueil')
  const d = useData()
  const nav: NavItem[] = [
    { id: 'accueil', label: 'Accueil', icon: LayoutDashboard },
    { id: 'chantiers', label: 'Chantiers', icon: HardHat },
    { id: 'materiel', label: 'Matériel', icon: Package, badge: d.articles.items.filter((a) => a.etat === 'À commander').length },
    { id: 'paiements', label: 'Paiements', icon: Wallet },
    { id: 'planning', label: 'Planning', icon: CalendarDays },
  ]
  return (
    <AppShell nav={nav} current={page} icon={ICON}>
      {page === 'accueil' && <Accueil d={d} />}
      {page === 'chantiers' && (param ? <Fiche d={d} id={param} /> : <Chantiers d={d} />)}
      {page === 'materiel' && <Materiel d={d} />}
      {page === 'paiements' && <Paiements d={d} />}
      {page === 'planning' && <Planning d={d} />}
    </AppShell>
  )
}

/* ---------- Accueil ---------- */
function Accueil({ d }: { d: Data }) {
  const actifs = d.chantiers.items.filter((c) => c.statut !== 'Terminé')
  const reste = sum(d.chantiers.items, (c) => Math.max(0, d.bilan(c).reste))
  const aCommander = d.articles.items.filter((a) => a.etat === 'À commander')
  const today = day()
  const duJour = d.taches.items.filter((t) => !t.done && t.due != null && t.due <= today)
  const retard = duJour.filter((t) => t.due! < today).length
  const client = (id: string) => d.chantiers.get(id)?.client.split(' ').slice(-1)[0]
  return (
    <>
      <PageHeader title="Bonjour Gaby" sub={`${dateFr(today, 'long')} · ${pl(d.passages.items.filter((e) => e.date === today).length, 'intervention')} aujourd’hui`}
        actions={<Button variant="primary" icon={Plus} onClick={() => go('chantiers/nouveau')}>Nouveau chantier</Button>} />
      <KpiGrid>
        <Kpi label="Chantiers en cours" value={actifs.length} deltaLabel={`${actifs.filter((c) => c.statut === 'En attente').length} en attente`} icon={HardHat} onClick={() => go('chantiers')} />
        <Kpi label="Reste à encaisser" value={money(reste)} deltaLabel="tous chantiers" icon={Wallet} onClick={() => go('paiements')} />
        <Kpi label="À commander" value={aCommander.length} deltaLabel={money(sum(aCommander, cout))} icon={ShoppingCart} onClick={() => go('materiel')} />
        <Kpi label="Tâches en retard" value={retard} deltaLabel={`${duJour.length - retard} prévues aujourd’hui`} icon={TriangleAlert} />
      </KpiGrid>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Card>
          <CardTitle sub="Touchez un chantier pour ouvrir sa fiche" action={<Button size="sm" variant="ghost" onClick={() => go('chantiers')}>Tout voir</Button>}>Mes chantiers</CardTitle>
          <ul className="-my-1 divide-y divide-line/70">
            {actifs.map((c) => {
              const b = d.bilan(c)
              return (
                <li key={c.id}>
                  <button onClick={() => go(`chantiers/${c.id}`)} className="flex w-full items-center gap-3 py-3 text-left transition active:opacity-70">
                    <Ring value={b.avancement} size={44} stroke={5}><span className="tnum text-[11px] font-semibold">{b.avancement}</span></Ring>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{c.client}</span>
                      <span className="block truncate text-[13px] text-muted">{c.titre}</span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="tnum block text-sm font-semibold">{money(b.reste)}</span>
                      <span className="block text-xs text-muted">reste dû</span>
                    </span>
                    <ChevronRight size={16} className="shrink-0 text-faint" />
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>
        <div className="grid content-start gap-4">
          <Card>
            <CardTitle sub={retard ? `${pl(retard, 'tâche')} en retard` : 'Rien en retard'}>À faire aujourd’hui</CardTitle>
            {duJour.length === 0
              ? <p className="py-6 text-center text-sm text-muted">Tout est fait pour aujourd’hui.</p>
              : <TaskList tasks={duJour.map((t) => ({ ...t, tag: client(t.chantierId) }))} onToggle={(id) => { d.taches.update(id, { done: true }); toast('Tâche terminée', 'ok') }} />}
          </Card>
          <Card>
            <CardTitle sub="Fournitures pas encore commandées">À commander par chantier</CardTitle>
            <BarList format={(n) => money(n)} data={actifs.map((c) => ({ label: c.client, value: sum(d.bilan(c).aCommander, cout) })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value)} />
          </Card>
        </div>
      </div>
    </>
  )
}

/* ---------- Liste des chantiers ---------- */
const chantierFields: FieldDef[] = [
  { name: 'titre', label: 'Nature des travaux', required: true, placeholder: 'Salle de bain complète' },
  { name: 'client', label: 'Client', required: true, half: true },
  { name: 'tel', label: 'Téléphone', type: 'tel', half: true },
  { name: 'adresse', label: 'Adresse du chantier' },
  { name: 'ville', label: 'Ville', half: true },
  { name: 'devis', label: 'Montant du devis TTC', type: 'number', suffix: '€', required: true, half: true },
  { name: 'debut', label: 'Début', type: 'date', half: true },
  { name: 'fin', label: 'Fin prévue', type: 'date', half: true },
  { name: 'statut', label: 'Statut', type: 'select', options: seed.STATUTS, required: true, half: true },
  { name: 'resp', label: 'Sur le chantier', type: 'select', options: seed.EQUIPE, half: true },
  { name: 'notes', label: 'Notes', type: 'textarea' },
]
function ChantierForm({ d, initial, onClose }: { d: Data; initial: Partial<Chantier>; onClose: () => void }) {
  return (
    <FormModal title={initial.id ? 'Modifier le chantier' : 'Nouveau chantier'} fields={chantierFields} initial={initial} onClose={onClose}
      onSubmit={(v) => {
        const data = { ...v, devis: Number(v.devis) || 0 }
        if (initial.id) { d.chantiers.update(initial.id, data); toast('Chantier mis à jour', 'ok') }
        else { const c = d.chantiers.add({ tel: '', adresse: '', ville: '', ...data } as Chantier); toast('Chantier créé', 'ok'); go(`chantiers/${c.id}`) }
      }} />
  )
}

function Chantiers({ d }: { d: Data }) {
  const [q, setQ] = useState('')
  const [vue, setVue] = useState<'actifs' | 'attente' | 'termines' | 'tous'>('actifs')
  const [creer, setCreer] = useState(false)
  const n = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const liste = d.chantiers.items
    .filter((c) => (vue === 'tous' ? true : vue === 'actifs' ? c.statut !== 'Terminé' : vue === 'attente' ? c.statut === 'En attente' : c.statut === 'Terminé'))
    .filter((c) => n(`${c.titre} ${c.client} ${c.ville} ${c.resp}`).includes(n(q)))
  const count = (f: (c: Chantier) => boolean) => d.chantiers.items.filter(f).length
  return (
    <>
      <PageHeader title="Chantiers" sub={`${count((c) => c.statut !== 'Terminé')} en cours · ${count((c) => c.statut === 'Terminé')} terminés`}
        actions={<Button variant="primary" icon={Plus} onClick={() => setCreer(true)}>Nouveau chantier</Button>} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Client, travaux, ville…" className="sm:w-72" />
        <Segmented value={vue} onChange={setVue} options={[{ value: 'actifs', label: 'En cours' }, { value: 'attente', label: 'En attente' }, { value: 'termines', label: 'Terminés' }, { value: 'tous', label: 'Tous' }]} />
      </div>
      {liste.length === 0
        ? <Card><EmptyState icon={HardHat} title="Aucun chantier ici" text="Modifiez la recherche ou créez un nouveau chantier." action={<Button variant="primary" icon={Plus} onClick={() => setCreer(true)}>Nouveau chantier</Button>} /></Card>
        : (
          <div className="stagger grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {liste.map((c) => {
              const b = d.bilan(c)
              return (
                <Card key={c.id} onClick={() => go(`chantiers/${c.id}`)}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-[16px] font-semibold">{c.client}</p>
                      <p className="truncate text-[13px] text-muted">{c.titre}</p>
                    </div>
                    <Badge tone={statutTone[c.statut]} dot>{c.statut}</Badge>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <Progress value={b.avancement} tone={c.statut === 'Terminé' ? 'ok' : 'accent'} />
                    <span className="tnum w-10 shrink-0 text-right text-sm font-semibold">{b.avancement} %</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-line/70 pt-3 text-[13px]">
                    <div><p className="tnum font-semibold">{b.restantes}</p><p className="text-xs text-muted">à faire</p></div>
                    <div><p className={`tnum font-semibold ${b.aCommander.length ? 'text-danger' : ''}`}>{b.aCommander.length}</p><p className="text-xs text-muted">à commander</p></div>
                    <div className="text-right"><p className="tnum font-semibold">{money(b.reste)}</p><p className="text-xs text-muted">reste dû</p></div>
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 truncate text-xs text-muted"><MapPin size={13} className="shrink-0" />{c.ville || 'Adresse à préciser'} · {c.resp} · fin {relativeDay(c.fin).toLowerCase()}</p>
                </Card>
              )
            })}
          </div>
        )}
      {creer && <ChantierForm d={d} initial={{ statut: 'À démarrer', resp: 'Gaby', debut: day(0), fin: day(7) }} onClose={() => setCreer(false)} />}
    </>
  )
}

/* ---------- Fiche chantier (fonctionnalité centrale) ---------- */
const articleFields = (options?: { value: string; label: string }[]): FieldDef[] => [
  ...(options ? [{ name: 'chantierId', label: 'Chantier', type: 'select' as const, options, required: true }] : []),
  { name: 'nom', label: 'Désignation', required: true, placeholder: 'Mitigeur thermostatique' },
  { name: 'qte', label: 'Quantité', type: 'number', half: true, required: true },
  { name: 'prix', label: 'Prix unitaire', type: 'number', suffix: '€', half: true },
  { name: 'fournisseur', label: 'Fournisseur', type: 'select', options: seed.FOURNISSEURS, half: true },
  { name: 'etat', label: 'État', type: 'select', options: [...seed.ETATS], half: true, required: true },
]
const paiementFields = (options?: { value: string; label: string }[]): FieldDef[] => [
  ...(options ? [{ name: 'chantierId', label: 'Chantier', type: 'select' as const, options, required: true }] : []),
  { name: 'libelle', label: 'Objet', required: true, placeholder: 'Acompte, situation, solde…' },
  { name: 'montant', label: 'Montant reçu', type: 'number', suffix: '€', required: true, half: true },
  { name: 'date', label: 'Date', type: 'date', required: true, half: true },
  { name: 'mode', label: 'Moyen de paiement', type: 'select', options: seed.MODES, required: true },
]
function ArticleForm({ d, initial, global, onClose }: { d: Data; initial: Partial<Article>; global?: boolean; onClose: () => void }) {
  return (
    <FormModal title={initial.id ? 'Modifier l’article' : 'Ajouter du matériel'} fields={articleFields(global ? d.options : undefined)} initial={initial} onClose={onClose}
      onSubmit={(v) => { const data = { ...initial, ...v, qte: Number(v.qte) || 1, prix: Number(v.prix) || 0 }; initial.id ? d.articles.update(initial.id, data) : d.articles.add(data as Article); toast(initial.id ? 'Article mis à jour' : 'Article ajouté', 'ok') }}
      onDelete={initial.id ? () => { d.articles.remove(initial.id!); onClose(); toast('Article supprimé') } : undefined} />
  )
}
function PaiementForm({ d, initial, global, onClose }: { d: Data; initial: Partial<Paiement>; global?: boolean; onClose: () => void }) {
  return (
    <FormModal title={initial.id ? 'Modifier le paiement' : 'Paiement reçu'} sub="Le reste dû est recalculé aussitôt" fields={paiementFields(global ? d.options : undefined)} initial={initial} onClose={onClose}
      onSubmit={(v) => { const data = { ...initial, ...v, montant: Number(v.montant) || 0 }; initial.id ? d.paiements.update(initial.id, data) : d.paiements.add(data as Paiement); toast(initial.id ? 'Paiement mis à jour' : `${money(data.montant)} encaissés`, 'ok') }}
      onDelete={initial.id ? () => { d.paiements.remove(initial.id!); onClose(); toast('Paiement supprimé') } : undefined} />
  )
}
const suivant = (e: Etat): Etat => seed.ETATS[(seed.ETATS.indexOf(e) + 1) % seed.ETATS.length]

function Fiche({ d, id }: { d: Data; id: string }) {
  const c = d.chantiers.get(id)
  const [tab, setTab] = useState<'taches' | 'materiel' | 'paiements' | 'infos'>('taches')
  const [edit, setEdit] = useState(false)
  const [article, setArticle] = useState<Partial<Article> | null>(null)
  const [paiement, setPaiement] = useState<Partial<Paiement> | null>(null)
  if (id === 'nouveau') return <><Chantiers d={d} /><ChantierForm d={d} initial={{ statut: 'À démarrer', resp: 'Gaby', debut: day(0), fin: day(7) }} onClose={() => go('chantiers')} /></>
  if (!c) return <Card><EmptyState icon={HardHat} title="Chantier introuvable" action={<Button onClick={() => go('chantiers')}>Retour aux chantiers</Button>} /></Card>
  const b = d.bilan(c)
  const taches = d.taches.items.filter((t) => t.chantierId === id)
  const articles = d.articles.items.filter((a) => a.chantierId === id)
  const paiements = d.paiements.items.filter((p) => p.chantierId === id).sort((x, y) => y.date.localeCompare(x.date))
  const supprimer = async () => {
    if (!(await confirm({ title: 'Supprimer ce chantier ?', text: 'Ses tâches, son matériel et ses paiements seront aussi supprimés.', danger: true, confirm: 'Supprimer' }))) return
    d.taches.set((l) => l.filter((x) => x.chantierId !== id)); d.articles.set((l) => l.filter((x) => x.chantierId !== id))
    d.paiements.set((l) => l.filter((x) => x.chantierId !== id)); d.passages.set((l) => l.filter((x) => x.chantierId !== id))
    d.chantiers.remove(id); go('chantiers'); toast('Chantier supprimé')
  }
  const chiffre = 'tnum font-display text-[17px] font-semibold leading-tight'
  return (
    <div className="mx-auto max-w-3xl">
      <button onClick={() => go('chantiers')} className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-ink"><ArrowLeft size={16} />Chantiers</button>
      <Card className="mb-4">
        <div className="flex items-center gap-4">
          <Ring value={b.avancement} size={76} stroke={7} color={b.avancement === 100 ? 'var(--ok)' : 'var(--accent)'}>
            <span className="tnum font-display text-lg font-semibold">{b.avancement}<span className="text-xs font-medium text-muted"> %</span></span>
          </Ring>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-[21px] leading-tight font-semibold sm:text-2xl">{c.client}</h1>
            <p className="mt-0.5 text-sm text-muted">{c.titre}</p>
            <div className="mt-2">
              <Menu align="left" trigger={<Badge tone={statutTone[c.statut]} dot className="cursor-pointer py-1 pr-2.5">{c.statut} ▾</Badge>}
                items={seed.STATUTS.map((s) => ({ label: s, onClick: () => { d.chantiers.update(id, { statut: s }); toast(`Chantier « ${s.toLowerCase()} »`) } }))} />
            </div>
          </div>
          <IconButton icon={Pencil} label="Modifier le chantier" onClick={() => setEdit(true)} className="self-start" />
        </div>
        <div className="mt-5 grid grid-cols-3 divide-x divide-line/70 border-t border-line/70 pt-4 text-center">
          <button onClick={() => setTab('taches')}><p className={chiffre}>{b.faites}/{b.total}</p><p className="mt-0.5 text-xs text-muted">tâches faites</p></button>
          <button onClick={() => setTab('materiel')}><p className={`${chiffre} ${b.aCommander.length ? 'text-danger' : ''}`}>{b.aCommander.length}</p><p className="mt-0.5 text-xs text-muted">à commander</p></button>
          <button onClick={() => setTab('paiements')}><p className={chiffre}>{money(b.reste)}</p><p className="mt-0.5 text-xs text-muted">reste dû</p></button>
        </div>
      </Card>

      <Segmented className="mb-4 flex w-full [&>button]:flex-1" value={tab} onChange={setTab}
        options={[{ value: 'taches', label: 'Tâches' }, { value: 'materiel', label: 'Matériel' }, { value: 'paiements', label: 'Paiements' }, { value: 'infos', label: 'Infos' }]} />

      {tab === 'taches' && (
        <Card>
          <CardTitle sub={b.restantes ? `${pl(b.restantes, 'tâche')} à faire` : 'Tout est fait'}>Reste à faire</CardTitle>
          <TaskList tasks={taches} placeholder="Ajouter une tâche…"
            onToggle={(tid) => d.taches.update(tid, { done: !d.taches.get(tid)!.done })}
            onAdd={(title) => d.taches.add({ chantierId: id, title, done: false, who: c.resp })}
            onRemove={d.taches.remove} />
        </Card>
      )}

      {tab === 'materiel' && (
        <Card>
          <CardTitle sub="Touchez l’état pour le faire avancer" action={<Button size="sm" variant="soft" icon={Plus} onClick={() => setArticle({ chantierId: id, qte: 1, etat: 'À commander', fournisseur: 'Cedeo' })}>Ajouter</Button>}>Matériel</CardTitle>
          {articles.length === 0 ? <p className="py-8 text-center text-sm text-muted">Aucun matériel noté pour ce chantier</p> : (
            <ul className="divide-y divide-line/70">
              {articles.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-3">
                  <button className="min-w-0 flex-1 text-left" onClick={() => setArticle(a)}>
                    <span className="block truncate text-sm font-medium">{a.nom}</span>
                    <span className="block truncate text-xs text-muted">{a.qte} × {money(a.prix)} · {a.fournisseur}</span>
                  </button>
                  <button aria-label={`État de ${a.nom} : ${a.etat}`} onClick={() => { const e = suivant(a.etat); d.articles.update(a.id, { etat: e }); toast(`${a.nom} : ${e.toLowerCase()}`) }} className="shrink-0 transition active:scale-95">
                    <Badge tone={etatTone[a.etat]} dot className="py-1">{a.etat}</Badge>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 grid grid-cols-3 gap-2 rounded-ctl bg-ink/[0.04] p-3 text-center text-xs text-muted">
            {seed.ETATS.map((e) => <div key={e}><p className="tnum text-sm font-semibold text-ink">{money(sum(articles.filter((a) => a.etat === e), cout))}</p>{e.toLowerCase()}</div>)}
          </div>
        </Card>
      )}

      {tab === 'paiements' && (
        <Card>
          <CardTitle sub={`Devis de ${money(c.devis)} TTC`} action={<Button size="sm" variant="primary" icon={Plus} onClick={() => setPaiement({ chantierId: id, date: day(0), mode: 'Virement', montant: Math.max(0, b.reste), libelle: paiements.length ? 'Solde' : 'Acompte à la commande' })}>Paiement reçu</Button>}>Paiements</CardTitle>
          <div className="rounded-ctl bg-ink/[0.04] p-4">
            <div className="flex items-end justify-between gap-3">
              <div><p className="text-xs text-muted">Reste dû par le client</p><p className={`tnum font-display text-3xl font-semibold ${b.reste <= 0 ? 'text-ok' : ''}`} data-reste>{money(b.reste)}</p></div>
              <div className="text-right"><p className="text-xs text-muted">Déjà encaissé</p><p className="tnum text-base font-semibold">{money(b.encaisse)}</p></div>
            </div>
            <Progress className="mt-3" tone="ok" value={c.devis ? (b.encaisse / c.devis) * 100 : 0} />
            <p className="mt-2 text-xs text-muted">{b.reste <= 0 ? 'Chantier soldé' : `${c.devis ? Math.round((b.encaisse / c.devis) * 100) : 0} % du devis encaissé`}</p>
          </div>
          {paiements.length === 0 ? <p className="py-8 text-center text-sm text-muted">Aucun paiement reçu pour l’instant</p> : (
            <ul className="mt-2 divide-y divide-line/70">
              {paiements.map((p) => (
                <li key={p.id}>
                  <button className="flex w-full items-center gap-3 py-3 text-left" onClick={() => setPaiement(p)}>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok"><Banknote size={16} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.libelle}</span><span className="block text-xs text-muted">{dateFr(p.date)} · {p.mode}</span></span>
                    <span className="tnum shrink-0 text-sm font-semibold">{money(p.montant)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === 'infos' && (
        <Card>
          <DetailRow label="Client" icon={User}>{c.client}</DetailRow>
          <DetailRow label="Téléphone" icon={Phone}>{c.tel ? <a className="text-accent" href={`tel:${c.tel.replace(/\s/g, '')}`}>{c.tel}</a> : '—'}</DetailRow>
          <DetailRow label="Adresse" icon={MapPin}>{[c.adresse, c.ville].filter(Boolean).join(', ') || '—'}</DetailRow>
          <DetailRow label="Dates" icon={CalendarDays}>{c.debut ? dateFr(c.debut) : '—'} → {c.fin ? dateFr(c.fin) : '—'}</DetailRow>
          <DetailRow label="Sur le chantier" icon={HardHat}><span className="inline-flex items-center gap-2"><Avatar name={c.resp || '?'} size={22} />{c.resp || '—'}</span></DetailRow>
          <DetailRow label="Devis TTC" icon={ClipboardList}>{money(c.devis)}</DetailRow>
          {c.notes && <p className="mt-3 flex gap-2.5 rounded-ctl bg-warn-soft p-3 text-sm"><NotebookPen size={16} className="mt-0.5 shrink-0 text-warn" />{c.notes}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button icon={Pencil} onClick={() => setEdit(true)}>Modifier</Button>
            <Button variant="danger" icon={Trash2} onClick={supprimer}>Supprimer le chantier</Button>
          </div>
        </Card>
      )}

      {edit && <ChantierForm d={d} initial={c} onClose={() => setEdit(false)} />}
      {article && <ArticleForm d={d} initial={article} onClose={() => setArticle(null)} />}
      {paiement && <PaiementForm d={d} initial={paiement} onClose={() => setPaiement(null)} />}
    </div>
  )
}

/* ---------- Matériel (tous chantiers) ---------- */
function Materiel({ d }: { d: Data }) {
  const [edit, setEdit] = useState<Partial<Article> | null>(null)
  const aCommander = d.articles.items.filter((a) => a.etat === 'À commander')
  const fournisseurs = [...new Set(aCommander.map((a) => a.fournisseur))].sort()
  const columns: Column<Article>[] = [
    { key: 'nom', label: 'Article', value: (a) => a.nom, mobile: 'title', render: (a) => <span className="font-medium">{a.nom}</span> },
    { key: 'chantier', label: 'Chantier', value: (a) => d.nom(a.chantierId), mobile: 'sub', render: (a) => d.chantiers.get(a.chantierId)?.client ?? '—' },
    { key: 'fournisseur', label: 'Fournisseur', value: (a) => a.fournisseur, mobile: 'sub' },
    { key: 'qte', label: 'Qté', value: (a) => a.qte, align: 'right', mobile: 'hide' },
    { key: 'etat', label: 'État', value: (a) => a.etat, mobile: 'side', render: (a) => <Badge tone={etatTone[a.etat]} dot>{a.etat}</Badge> },
    { key: 'cout', label: 'Montant', value: cout, align: 'right', mobile: 'side', render: (a) => money(cout(a)) },
  ]
  return (
    <>
      <PageHeader title="Matériel" sub={`${pl(aCommander.length, 'article')} à commander · ${money(sum(aCommander, cout))}`}
        actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ chantierId: d.options[0]?.value, qte: 1, etat: 'À commander', fournisseur: 'Cedeo' })}>Ajouter</Button>} />
      {fournisseurs.length > 0 && (
        <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {fournisseurs.map((f) => {
            const l = aCommander.filter((a) => a.fournisseur === f)
            return (
              <Card key={f}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0"><p className="font-display text-[15px] font-semibold">{f}</p><p className="text-[13px] text-muted">{pl(l.length, 'article')} · {money(sum(l, cout))}</p></div>
                  <Button size="sm" variant="soft" icon={CircleCheck} onClick={() => { d.articles.set((all) => all.map((a) => (a.etat === 'À commander' && a.fournisseur === f ? { ...a, etat: 'Commandé' as Etat } : a))); toast(`Commande ${f} notée`, 'ok') }}>Commandé</Button>
                </div>
                <ul className="mt-3 space-y-1.5 text-[13px]">
                  {l.map((a) => <li key={a.id} className="flex justify-between gap-3"><span className="truncate">{a.qte} × {a.nom}</span><span className="shrink-0 text-muted">{d.chantiers.get(a.chantierId)?.client.split(' ').slice(-1)[0]}</span></li>)}
                </ul>
              </Card>
            )
          })}
        </div>
      )}
      <DataTable rows={d.articles.items} columns={columns} exportName="materiel.csv" searchPlaceholder="Rechercher un article…" onRowClick={setEdit}
        filters={[
          { key: 'etat', label: 'Tous les états', options: seed.ETATS.map((e) => ({ value: e, label: e })), match: (a, v) => a.etat === v },
          { key: 'chantier', label: 'Tous les chantiers', options: d.chantiers.items.map((c) => ({ value: c.id, label: c.client })), match: (a, v) => a.chantierId === v },
        ]} />
      {edit && <ArticleForm d={d} global initial={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

/* ---------- Paiements (tous chantiers) ---------- */
function Paiements({ d }: { d: Data }) {
  const [edit, setEdit] = useState<Partial<Paiement> | null>(null)
  const devis = sum(d.chantiers.items, (c) => c.devis)
  const encaisse = sum(d.paiements.items, (p) => p.montant)
  const dus = d.chantiers.items.map((c) => ({ c, reste: d.bilan(c).reste })).filter((x) => x.reste > 0).sort((a, b) => b.reste - a.reste)
  const columns: Column<Paiement>[] = [
    { key: 'client', label: 'Client', value: (p) => d.chantiers.get(p.chantierId)?.client ?? '—', mobile: 'title', render: (p) => <span className="font-medium">{d.chantiers.get(p.chantierId)?.client ?? '—'}</span> },
    { key: 'libelle', label: 'Objet', value: (p) => p.libelle, mobile: 'sub' },
    { key: 'date', label: 'Date', value: (p) => p.date, mobile: 'sub', render: (p) => dateFr(p.date) },
    { key: 'mode', label: 'Moyen', value: (p) => p.mode, mobile: 'hide' },
    { key: 'montant', label: 'Montant', value: (p) => p.montant, align: 'right', mobile: 'side', render: (p) => <span className="font-semibold">{money(p.montant)}</span> },
  ]
  return (
    <>
      <PageHeader title="Paiements" sub="Ce que les clients ont réglé, ce qu’ils doivent encore"
        actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ chantierId: dus[0]?.c.id ?? d.options[0]?.value, date: day(0), mode: 'Virement' })}>Paiement reçu</Button>} />
      <KpiGrid>
        <Kpi label="Total des devis" value={money(devis)} deltaLabel={pl(d.chantiers.items.length, 'chantier')} icon={ClipboardList} />
        <Kpi label="Encaissé" value={money(encaisse)} deltaLabel={`${devis ? Math.round((encaisse / devis) * 100) : 0} % des devis`} icon={Banknote} />
        <Kpi label="Reste dû" value={money(sum(dus, (x) => x.reste))} deltaLabel={pl(dus.length, 'client')} icon={Wallet} />
      </KpiGrid>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <Card className="self-start">
          <CardTitle sub="Du plus gros au plus petit">Reste dû par chantier</CardTitle>
          <ul className="-my-1 divide-y divide-line/70">
            {dus.map(({ c, reste }) => (
              <li key={c.id}>
                <button className="w-full py-3 text-left" onClick={() => go(`chantiers/${c.id}`)}>
                  <span className="flex items-baseline justify-between gap-3"><span className="truncate text-sm font-medium">{c.client}</span><span className="tnum shrink-0 text-sm font-semibold">{money(reste)}</span></span>
                  <span className="mt-1.5 flex items-center gap-3"><Progress tone="ok" value={c.devis ? ((c.devis - reste) / c.devis) * 100 : 0} /><span className="shrink-0 text-xs text-muted">sur {money(c.devis)}</span></span>
                </button>
              </li>
            ))}
            {dus.length === 0 && <li className="py-6 text-center text-sm text-muted">Tous les chantiers sont soldés.</li>}
          </ul>
        </Card>
        <DataTable rows={[...d.paiements.items].sort((a, b) => b.date.localeCompare(a.date))} columns={columns} exportName="paiements.csv" searchPlaceholder="Rechercher un paiement…" onRowClick={setEdit}
          filters={[{ key: 'mode', label: 'Tous les moyens', options: seed.MODES.map((m) => ({ value: m, label: m })), match: (p, v) => p.mode === v }]} />
      </div>
      {edit && <PaiementForm d={d} global initial={edit} onClose={() => setEdit(null)} />}
    </>
  )
}

/* ---------- Planning ---------- */
function Planning({ d }: { d: Data }) {
  const [edit, setEdit] = useState<Partial<Passage> & { who?: string } | null>(null)
  return (
    <>
      <PageHeader title="Planning" sub="Qui est sur quel chantier cette semaine" actions={<Button variant="primary" icon={Plus} onClick={() => setEdit({ date: day(0), time: '08:00', chantierId: d.options[0]?.value, who: 'Gaby' })}>Intervention</Button>} />
      <WeekPlanner events={d.passages.items} onAdd={(date) => setEdit({ date, time: '08:00', chantierId: d.options[0]?.value, who: 'Gaby' })}
        onEventClick={(e) => setEdit({ ...(e as Passage), who: e.sub?.split(' · ')[1] ?? 'Gaby' })} />
      {edit && (
        <FormModal title={edit.id ? 'Modifier l’intervention' : 'Nouvelle intervention'} initial={edit} onClose={() => setEdit(null)}
          fields={[
            { name: 'title', label: 'Travail prévu', required: true, placeholder: 'Pose du receveur' },
            { name: 'chantierId', label: 'Chantier', type: 'select', options: d.options, required: true },
            { name: 'date', label: 'Date', type: 'date', required: true },
            { name: 'time', label: 'Début', type: 'time', half: true }, { name: 'end', label: 'Fin', type: 'time', half: true },
            { name: 'who', label: 'Qui y va', type: 'select', options: seed.EQUIPE, required: true },
          ]}
          onSubmit={({ who, ...v }) => {
            const tone: Tone = who === 'Gaby' ? 'ok' : who === 'Mathis' ? 'info' : 'accent'
            const data = { ...v, tone, sub: `${d.chantiers.get(v.chantierId)?.client.split(' ').slice(-1)[0] ?? ''} · ${who}` }
            edit.id ? d.passages.update(edit.id, data) : d.passages.add(data as Passage); toast('Planning mis à jour', 'ok')
          }}
          onDelete={edit.id ? () => { d.passages.remove(edit.id!); setEdit(null); toast('Intervention supprimée') } : undefined} />
      )}
    </>
  )
}
