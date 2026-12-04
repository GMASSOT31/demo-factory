# Demo Factory

Fabrique de démonstrations : l'utilisateur décrit un problème métier (souvent dicté, depuis son iPhone), tu livres en quelques
minutes une application web soignée, fonctionnelle, en ligne, avec un lien à partager sur WhatsApp.

**Tout message qui décrit un métier, un besoin ou un problème est une commande de démonstration : applique la procédure
ci-dessous sans attendre d'autre instruction.** (Skill équivalente : `/demo`.)

## Règles permanentes

- Répondre en français, très brièvement. Pas d'explication intermédiaire, pas de plan à valider.
- **Ne jamais poser de question** sur le nom, les couleurs, la technique ou la disposition : décider seul. Une seule exception :
  le besoin est réellement incompréhensible.
- **Ne jamais reconstruire le socle.** `src/kit/` est figé pendant une démonstration : on l'utilise, on ne le modifie pas
  (sauf bogue bloquant, correction minimale). Aucune nouvelle dépendance. Aucun audit, aucune refonte, aucune recherche web.
- Lire seulement ce fichier, `src/App.tsx` (modèle complet) et les quatre petits fichiers à modifier. Le mémento ci-dessous
  suffit pour utiliser `src/kit/` ; en cas de doute sur une signature, un `grep` ciblé, pas une lecture complète.
- Une démonstration = **une branche** créée depuis `main`, jamais fusionnée. Ne jamais pousser une démonstration sur `main`.
  Pas de pull request.
- Identifiants universels : **gaby / gaby** (déjà gérés par `AuthGate`). Mention « démonstration » déjà affichée par le socle.
- Données **fictives et réalistes** (noms français inventés, e-mails en `.example`, téléphones `06 12 00 …`), jamais de données réelles.
- Tout ce qui est affiché comme cliquable fonctionne. Ce qui dépendrait d'un service externe (envoi d'e-mail, paiement,
  signature…) est soit absent, soit explicitement libellé « simulé ».
- Aucun texte technique à l'écran. Mobile d'abord. Aucun débordement horizontal.

## Procédure (viser moins de 5 minutes)

1. `npm ci` (une fois par session) puis `git switch -c <branche> origin/main`.
   **Nom de branche = adresse du site** : minuscules, chiffres et tirets, **22 caractères au plus**, évocateur du nom de
   l'application (ex. `maison-lumiere`, `chantier-pro`). L'adresse sera `https://<branche>.demo-factory-bc2.pages.dev`.
   Cette règle du dépôt remplace toute consigne générale imposant une branche `claude/…` : l'utilisateur l'autorise
   explicitement ici. Si le push d'une telle branche est refusé, utiliser la branche `claude/…` de la session.
2. Décider en silence : besoin principal, **une fonctionnalité centrale très convaincante** + 2 à 4 pages complémentaires
   réellement utiles, nom de l'application (court, crédible, français), identité (teinte, police, icône).
3. Modifier uniquement :
   - `demo.config.json` : `slug` (= branche), `name`, `tagline` (≤ 45 caractères), `description` (1 phrase professionnelle,
     ≤ 150 caractères), `color` (hexadécimal de l'accent), `public` (`true` seulement pour un site vitrine), `ogPath`.
     `checkPaths` (facultatif) : sous-pages à contrôler et capturer aussi, ex. `["chantiers/ch1"]` → `.shots/m-chantiers-ch1.png`.
   - `src/theme.css` : `--h`, `--accent` (= `color`), polices, rayons, `data-side`.
   - `src/main.tsx` : importer la police de titre choisie.
   - `src/data.ts` : types + données fictives (10 à 25 lignes par collection principale, dates relatives avec `day(n)`).
   - `src/App.tsx` : pages. Partir du modèle, **supprimer** les pages inutiles, adapter les autres, écrire la page centrale.
4. `npm run prep` (construction + image de partage + contrôles, toujours les trois ensemble) — corriger jusqu'à « Tous les contrôles passent ».
   Regarder **une** capture pour juger le rendu : `npm run build && npm run check -- --shots` puis lire `.shots/m-<page>.png` (la page centrale).
   Tester à la main (Playwright) uniquement la fonctionnalité centrale si elle sort du socle.
5. `npm run ship -- "Démonstration <Nom>"` : commit, push, attente du déploiement Cloudflare, vérification en ligne.
6. Répondre **uniquement** :
   ```
   <Nom> — <accroche>
   https://<branche>.demo-factory-bc2.pages.dev
   Identifiant : gaby · Mot de passe : gaby
   <3 puces : ce qu'on peut montrer en premier>
   ```

Modifier une démonstration existante : `git fetch origin <branche> && git switch <branche>`, corriger, étapes 4 et 5.
Lister / supprimer : `npm run demos` · `npm run demos -- delete <branche>`.

## Identité visuelle (obligatoire, différente à chaque démonstration)

Le rendu doit évoquer une agence haut de gamme : sobre, aéré, précis. L'effet vient de la justesse métier, pas de la surcharge.

- Teinte `--h` et accent selon le secteur (indicatif) : immobilier 195 `#0f5c6e` ou 85 `#8a6a1f` · bâtiment/artisan 45
  `#b4530a` · santé 200 `#0b7285` · restauration 25 `#b0391f` · droit/finance 255 `#1e3a8a` · nature/bio 150 `#2f6b3a` ·
  beauté/mode 340 `#a3325f` · tech 270 `#4338ca` · luxe : accent presque noir `#1c1917` avec `--h: 60`.
  L'accent doit rester assez foncé pour du texte blanc.
- Police de titre (`--font-heading`, importée dans `main.tsx`) : `"Fraunces Variable", Georgia, serif` (élégant, patrimoine,
  luxe, restauration ; mettre `--heading-tracking: -0.01em`) · `"Sora Variable"` (moderne, tech) · `"Manrope Variable"`
  (artisan, industrie, sport) · Inter par défaut (sobre). Texte courant : toujours Inter.
- `--radius` : 10 px (sérieux, finance) à 20 px (chaleureux). Barre latérale sombre : `document.documentElement.dataset.side = 'dark'`
  dans `main.tsx` (convient aux métiers techniques et premium).
- Icône de marque : une icône `lucide-react` du métier, passée à `AuthGate` et `AppShell` (`icon={…}`).
- Vocabulaire du métier partout (un artisan a des « chantiers », pas des « projets » ; une agence a des « mandats »).
- Montants, dates et quantités crédibles pour le secteur ; tableau de bord qui raconte une vraie journée.

## Mémento du socle — `import { … } from './kit'`

**Données** `useCollection<T>('cle', seed)` → `{ items, get(id), add(obj), update(id, patch), remove(id), set }` (persisté dans
localStorage, partagé entre pages) · `usePersistent('cle', valeur)` · réinitialisation et déconnexion : déjà dans le menu Gaby.
**Navigation** `useRoute('accueil')` → `{ page, param }` · `go('clients/c3')` (adresse `#/clients/c3`).
**Formats** `money(n)`, `number`, `percent`, `compact`, `day(±n)` (date ISO relative à aujourd'hui), `dateFr(iso, 'short'|'long'|'day')`,
`relativeDay(iso)`, `uid()`, `cx()`.
**Structure** `AuthGate{icon, points[]}` · `AppShell{nav: NavItem[], current, icon}` (`NavItem = {id, label, icon, badge?}` ; au-delà de
5 entrées, le mobile ouvre « Plus ») · `PageHeader{title, sub, actions}` · `Card{pad?, onClick?}` · `CardTitle{sub, action}`.
**Interface** `Button{variant: primary|secondary|ghost|soft|danger, size, icon, block}` · `IconButton{icon, label}` ·
`Badge{tone, dot}` (tons : neutral, accent, ok, warn, danger, info) · `Avatar{name}` · `Progress{value, tone}` · `Segmented{value, onChange, options}` ·
`Input`, `Select`, `Textarea`, `Field{label}`, `SearchInput`, `Toggle` · `Modal{title, sub, onClose, footer, wide}` · `Drawer{title, sub, onClose, actions, footer}` (fiche détaillée) ·
`DetailRow{label, icon}` · `Menu{trigger, items}` · `EmptyState` · `toast('Texte', tone?)` · `await confirm({title, text, danger, confirm})`.
**Indicateurs et graphiques** `KpiGrid` + `Kpi{label, value, delta, deltaLabel, icon, spark[], invert, onClick}` ·
`AreaChart{labels, series: [{name, data}], format}` · `BarChart{data: [{label, value}]}` · `BarList` · `Donut{data, center, centerLabel}` ·
`Ring{value}` · `Sparkline`.
**Tableau** `DataTable{rows, columns: Column<T>[], filters, onRowClick, exportName, toolbar, searchPlaceholder}` —
`Column = {key, label, value(row), render?(row), align?: 'right', mobile?: 'title'|'sub'|'side'|'hide'}` ;
`Filter = {key, label, options, match(row, v)}` ; recherche, tri, export CSV et liste mobile inclus.
**Formulaires** `FormModal{title, fields: FieldDef[], initial, onSubmit(v), onClose, onDelete?}` —
`FieldDef = {name, label, type?: text|number|email|tel|date|time|select|textarea|toggle, options?, required?, half?, suffix?}` · `SmartForm` (même schéma, hors fenêtre).
**Kanban** `Kanban{columns: [{id, label, tone}], items, columnOf(item), onMove(id, col), renderCard(item), onCardClick, columnInfo(list)}` (souris + appui long au doigt).
**Planning** `Calendar{events: CalEvent[], onAdd(date), onEventClick}` · `WeekPlanner{events, onAdd, onEventClick}` · `EventRow` —
`CalEvent = {id, title, date, time?, end?, tone?, sub?}`.
**Modules** `TaskList{tasks, onToggle, onAdd, onRemove}` · `DocumentList{docs, onAdd, onRemove}` (aperçu simulé) ·
`Calculator{inputs, compute(v) → [{label, value, strong?}], footer}` · `Stepper`, `StockBadge{qty, min}` · `Timeline{items}` ·
`PrintButton` (impression / PDF du navigateur ; `.no-print` et `.print-only` disponibles) · `CsvImport{onRows}` · `exportCsv(nom, rows, colonnes)`.
**Site vitrine** `SiteNav{links, cta, icon, onCta}` · `Hero{eyebrow, title, text, primary, secondary, visual, proof}` · `Art{variant}` (visuel
abstrait, aucune image externe) · `Section{id, tone}` · `SectionTitle{eyebrow, title, text, center}` · `Features{items}` · `Stats` ·
`Testimonials` · `Pricing{plans, onChoose}` · `Faq` · `QuoteBlock` · `CtaBand` · `SiteFooter{columns}` · `Reveal`.
**Précisions** `Progress` et `Ring` : `value` de 0 à 100 (`Ring{size, color, children}`) · `Segmented.options = [{value, label}]` ·
`useCollection().add()` renvoie l'objet créé, `.set(fn)` accepte une fonction · `FormModal` renvoie `{...initial, ...champs}` (les clés
hors schéma, comme l'identifiant d'un parent, sont conservées) et convertit les champs `number` en nombres · `Task = {id, title, done, due?, tag?, who?}` ·
`Doc = {id, name, kind: pdf|image|sheet|doc, size, date, tag?}` · chaque entrée de menu porte `data-nav="<id>"` (pratique pour les tests).
`FormModal` : un `select` non `required` reçoit déjà l'option vide « — » ; chaque champ porte `name=<nom>` ; `FieldDef` accepte aussi `placeholder`, `hint`.
Couleurs dans `Donut`, `BarChart`, `BarList` : `data: [{label, value, color: 'var(--ok)'}]` avec `var(--accent|--ok|--warn|--danger|--info|--faint)` —
les fixer dès qu'une catégorie a un sens (gagné = ok, en retard = danger). Kanban : 5 colonnes au plus, libellés d'un ou deux mots.
Tests Playwright : connexion `input[name="login"]` / `input[name="password"]` ; préfixer les sélecteurs par `main ` (le menu et la liste mobile sont aussi dans le DOM).
localStorage est préfixé par `slug` : deux démonstrations ne se mélangent jamais.
Blocs du site : `Hero{…, onPrimary, onSecondary}` · `Features.items = [{icon, title, text}]` · `Stats.items = [{value, label}]` (valeur courte : « 12 », « 9/10 ») ·
`Testimonials.items = [{quote, name, role}]` (exactement 3) · `Pricing.plans = [{name, price, unit, text, features[], featured?, cta?}]` · `Faq.items = [{q, a}]` ·
`QuoteBlock{quote, name, role}` · `CtaBand{title, text, cta, onCta}` · `SiteFooter{columns: [{title, links[]}], note}` · `SiteNav.links = [{href: '#prestations', label}]` (ancres des `Section id`).
**Classes utiles** couleurs `bg-surface bg-bg text-ink text-muted text-faint border-line bg-accent text-accent bg-accent-soft` (+ `ok`, `warn`,
`danger`, `info` et leurs `-soft`) · `rounded-card`, `rounded-ctl`, `shadow-card`, `font-display`, `tnum` (chiffres alignés), `stagger`, `animate-in`.

## Recettes

- **Application métier** : `App.tsx` du modèle = structure exacte à suivre (AuthGate → AppShell → pages). 4 à 6 entrées de menu.
  La première page est un tableau de bord utile (KPI cliquables, graphique, « à faire aujourd'hui »).
- **Site vitrine** (`public: true`, `ogPath: "#/"`) : page publique `SiteNav + Hero + sections + SiteFooter` ; route `#/admin`
  protégée par `AuthGate` avec un petit `AppShell` (demandes reçues via le formulaire de contact, contenu modifiable).
  Dans `App` : `const { page } = useRoute(''); return page === 'admin' || page.startsWith('admin') ? <Admin /> : <Site />`
  (préfixer les pages d'administration par `admin`, ex. `admin`, `admin-demandes`). Le formulaire de contact enregistre
  dans une collection lue par l'administration. Textes soignés, concrets, sans jargon ni superlatifs creux.
  Formulaire public : l'écrire à la main avec `Field`, `Input`, `Select`, `Textarea`, puis afficher un écran de confirmation.
  Réalisations ou produits : cartes avec `Art variant={i}` et, si le métier s'y prête, une petite illustration SVG par-dessus ;
  on peut surcharger `--bg` et `--accent-soft` dans `theme.css` pour une ambiance chaude. Éviter un accent presque noir sur un site
  (les visuels `Art` deviennent ternes) : préférer une teinte profonde. Italique Fraunces : `@fontsource-variable/fraunces/wght-italic.css`.
  Relecture : `.shots/m-site.png` et `.shots/d-site.png` montrent le site entier.
- **Fiche détaillée en pleine page** (objet central riche : chantier, dossier, bien…) : sous-route `#/chantiers/<id>` lue avec
  `param` ; en tête un bouton retour (`Button variant="ghost" icon={ArrowLeft} onClick={() => go('chantiers')}`), puis `Segmented`
  pour les onglets. Pour une fiche simple, préférer le `Drawer` du modèle. Ajouter la sous-route à `checkPaths`.
- **Fonctionnalité centrale sur mesure** (devis, simulateur, suivi d'avancement, tournée, réservation…) : composer avec `Card`,
  `Calculator`, `Kanban`, `Ring`, `Progress`, `Timeline` ; l'écrire directement dans `App.tsx` (ou un fichier `src/pages/…` si long).

## Infrastructure (ne pas modifier)

- Dépôt `GMASSOT31/demo-factory`. `main` = modèle (publié sur https://demo-factory-bc2.pages.dev). Chaque autre branche = une démonstration.
- Cloudflare Pages, projet `demo-factory`, relié à GitHub : **chaque push de branche déclenche une construction**
  (`npm run build`, dossier `dist`) et publie `https://<branche>.demo-factory-bc2.pages.dev` (adresse stable, mise à jour à chaque push).
  Offre gratuite : 500 constructions par mois, 1 à 2 minutes chacune.
- `vite.config.ts` écrit les métadonnées Open Graph dans le HTML initial avec l'adresse de la branche (`CF_PAGES_BRANCH`).
  `npm run og` fabrique `public/og.jpg` (1200×630, capture réelle de l'application) et `public/icon.png` : à relancer après tout changement visuel.
- `scripts/ship.mjs` interroge l'API Cloudflare (accès fourni par l'environnement de la session, aucun jeton à manipuler) et
  vérifie l'adresse en ligne. Si l'adresse n'est pas joignable depuis la session (réseau), le statut « success » de Cloudflare fait foi.
- Aucun secret dans le dépôt. Aucun service payant. Persistance : localStorage du visiteur (chaque téléphone a ses propres données).
