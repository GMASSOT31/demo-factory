// Carte d'Ākāzha (reprise de la carte en ligne du restaurant) + types et règles de prix.

export type Variant = { label: string; price: number }
export type Item = {
  id: string; cat: string; name: string; desc?: string
  price?: number; variants?: Variant[]
  available: boolean; star?: boolean
  /** Happy hour : 'all' = tout l'article, 'pinte' = seulement la pinte. */
  hh?: 'all' | 'pinte'
}
export type Category = { id: string; name: string; group: 'boire' | 'manger'; note?: string }
export type Line = { itemId: string; name: string; variant?: string; unit: number; qty: number; note?: string }
export type Order = { id: string; num: number; table: string; lines: Line[]; total: number; status: 'nouvelle' | 'preparation' | 'servie'; at: number; who?: string; mine?: boolean }
export type Call = { id: string; table: string; kind: 'serveur' | 'addition'; at: number; done: boolean }
export type Settings = {
  announce: string; ordering: boolean
  hhOn: boolean; hhPct: number; hhFrom: number; hhTo: number; hhForce: boolean
  tables: number
}

export const defaultSettings: Settings = {
  announce: 'DJ set ce soir à partir de 22 h',
  ordering: true, hhOn: true, hhPct: 20, hhFrom: 17, hhTo: 19, hhForce: false, tables: 14,
}

export const categories: Category[] = [
  { id: 'cocktails', name: 'Cocktails', group: 'boire' },
  { id: 'creations', name: 'Créations', group: 'boire', note: 'Les cocktails signés Ākāzha' },
  { id: 'virgins', name: 'Sans alcool', group: 'boire', note: 'Virgin cocktails' },
  { id: 'bieres', name: 'Bières', group: 'boire' },
  { id: 'rouges', name: 'Vins rouges', group: 'boire' },
  { id: 'blancs', name: 'Vins blancs', group: 'boire' },
  { id: 'roses', name: 'Rosés', group: 'boire' },
  { id: 'bulles', name: 'Bulles', group: 'boire', note: 'Champagnes et effervescents' },
  { id: 'aperitifs', name: 'Apéritifs', group: 'boire' },
  { id: 'gins', name: 'Gins', group: 'boire', note: 'Gins premium, 4 cl' },
  { id: 'rhums', name: 'Rhums', group: 'boire' },
  { id: 'whiskies', name: 'Whiskies', group: 'boire' },
  { id: 'digestifs', name: 'Digestifs', group: 'boire', note: '4 cl' },
  { id: 'softs', name: 'Softs & eaux', group: 'boire' },
  { id: 'cafes', name: 'Cafés', group: 'boire' },
  { id: 'tapas', name: 'Tapas', group: 'manger', note: 'À partager, ou pas' },
  { id: 'plats', name: 'Plats', group: 'manger' },
  { id: 'desserts', name: 'Desserts', group: 'manger' },
]

const out: Item[] = []
const count: Record<string, number> = {}
function add(cat: string, name: string, price: number | Variant[], desc?: string, extra: Partial<Item> = {}) {
  count[cat] = (count[cat] ?? 0) + 1
  out.push({ id: `${cat}-${count[cat]}`, cat, name, desc, available: true, ...(typeof price === 'number' ? { price } : { variants: price }), ...extra })
}
const wine = (cat: string, name: string, desc: string, glass: number | null, bottle: number) =>
  add(cat, name, glass ? [{ label: 'Verre 12 cl', price: glass }, { label: 'Bouteille 75 cl', price: bottle }] : [{ label: 'Bouteille 75 cl', price: bottle }], desc)
const beer = (name: string, demi: number, pinte: number, pichet: number) =>
  add('bieres', name, [{ label: 'Demi 25 cl', price: demi }, { label: 'Pinte 50 cl', price: pinte }, { label: 'Pichet 1 L', price: pichet }], undefined, { hh: 'pinte' })
const shot = (cat: string, name: string, p2: number, p4: number) => add(cat, name, [{ label: '2 cl', price: p2 }, { label: '4 cl', price: p4 }])

// Cocktails
add('cocktails', 'Cosmopolitain', 12, 'Vodka, Cointreau, jus de citron vert, jus de cranberry')
add('cocktails', 'Expresso martini', 10, 'Vodka, Kahlúa, café, sucre de canne')
add('cocktails', 'Mojito', 12, 'Rhum Havana 3 ans, citron vert, sucre blanc, feuilles de menthe, Perrier', { star: true })
add('cocktails', 'Porn star martini', 12, 'Vodka, Passoã, jus d’ananas, jus de citron vert, purée de passion')
add('cocktails', 'Piña colada', 12, 'Rhum Bacardi, Malibu, purée de coco, jus d’ananas')
add('cocktails', 'Caipiroska fraise', 12, 'Vodka, citron vert, sucre blanc, purée de fraise')
add('cocktails', 'Caipirinha', 10, 'Cachaça, sucre blanc, citron vert')
add('cocktails', 'Moscow mule', 12, 'Vodka, citron vert, gingembre, ginger beer')
add('cocktails', 'Sex on the beach', 12, 'Vodka, liqueur de pêche, jus d’orange, jus de cranberry')
add('cocktails', 'Aperol spritz', 12, 'Prosecco, Aperol, tranche d’orange, Perrier', { star: true })
add('cocktails', 'Campari spritz', 12, 'Prosecco, Campari, tranche d’orange, Perrier')
add('cocktails', 'Hugo', 12, 'Prosecco, liqueur de fleur de sureau, citron vert, menthe, Perrier')
add('cocktails', 'Sarti spritz', 12, 'Liqueur de passion et pamplemousse rose, prosecco, Perrier')
// Créations
add('creations', 'Cocktail du mois', 12, 'Demandez-le à l’équipe : il change chaque mois', { hh: 'all' })
add('creations', 'Mango chill', 12, 'Rhum Bacardi, jus d’orange, jus de mangue, jus de citron vert, purée de coco, gingembre', { hh: 'all', star: true })
add('creations', 'Sunny side', 12, 'Gin Bombay, purée de passion, jus de citron vert, ginger beer', { hh: 'all' })
add('creations', 'Sunset lovers', 12, 'Vodka, triple sec, jus d’ananas, purée de fraise, jus de citron vert', { hh: 'all', star: true })
add('creations', 'Pink Lillet', 9, 'Lillet rosé, tranche d’orange et citron, Schweppes', { hh: 'all' })
add('creations', 'Sangria maison pétillante', 35, 'Le pichet d’un litre, à partager', { hh: 'all' })
add('creations', 'Pink lova (pour 2)', 20, 'Vodka, Cointreau, citron vert, purée de passion, jus de cranberry, prosecco', { hh: 'all' })
add('creations', 'Le point G', 12, 'Vodka, St-Germain, citron vert, menthe, limonade', { hh: 'all' })
// Sans alcool
add('virgins', 'Virgin mojito', [{ label: 'Nature', price: 7.5 }, { label: 'Fraise', price: 8.5 }, { label: 'Passion', price: 8.5 }], 'Citron vert, menthe fraîche, eau pétillante', { hh: 'all' })
add('virgins', 'Virgin mule', 7.5, 'Citron vert, gingembre, ginger beer', { hh: 'all' })
add('virgins', 'Virgin colada', 7.5, 'Purée de coco, jus d’ananas', { hh: 'all' })
add('virgins', 'Virgin sex on the beach', 7.5, 'Pêche, jus d’orange, jus de cranberry', { hh: 'all' })
// Bières
beer('Bud', 5, 9.5, 18)
beer('Leffe', 6, 11, 20)
beer('Ginette blanche', 6, 11, 18)
beer('Triple Karmeliet', 6, 11, 18)
beer('Leffe de saison', 6, 11, 18)
beer('IPA Goose Island', 6, 11, 18)
add('bieres', 'Corona', 6.5, 'Bouteille 33 cl')
add('bieres', 'Desperados', 6.5, 'Bouteille 33 cl')
// Vins rouges
wine('rouges', 'Côtes du Rhône — Vieux Truffier Réserve', 'Grenache, syrah, cinsault, carignan. Nez riche, fruits rouges et épices.', 5, 24)
wine('rouges', 'Domaine Sainte Lucie d’Aussou — Corbières', 'Carignan, syrah, grenache. Belle bouche tout en rondeur.', 5, 25)
wine('rouges', 'Domaine Olivier — Saint-Nicolas de Bourgueil', 'Cabernet franc, cabernet sauvignon. Fruits rouges frais, framboise et groseille.', null, 28)
wine('rouges', 'Brumont, Torus — Madiran', 'Tannat, cabernet franc, cabernet sauvignon. Rond et doux.', null, 30)
wine('rouges', 'Ramón Bilbao — Rioja', 'Tempranillo. Notes épicées et poivrées.', 6, 35)
wine('rouges', 'Gérard Bertrand, Héritage « An 1189 » — Pic Saint-Loup', 'Syrah, grenache, mourvèdre. Bouquet intense, fruits rouges et épices douces.', 7, 36)
wine('rouges', 'Maison Latour, Les Pierres Dorées — Bourgogne', 'Pinot noir. Bouche généreuse aux arômes de réglisse.', null, 38)
wine('rouges', 'Pierre Amadieu, Romane Machotte — Gigondas', 'Grenache noir, syrah. Tanins souples et puissants.', null, 38)
wine('rouges', 'Château la Sauvageonne — Terrasses du Larzac', 'Syrah, mourvèdre, grenache. Nez épicé, garrigue et fruits confiturés.', null, 45)
wine('rouges', 'Château Grézan — Faugères', 'Syrah, mourvèdre, grenache, carignan. Fruité, tannique, épicé.', null, 35)
// Vins blancs
wine('blancs', 'Domaine Joy, Enjoy — Gascogne sec', 'Colombard, ugni blanc, gros manseng, sauvignon. Frais et fruité, notes d’agrumes.', 5, 24)
wine('blancs', 'Domaine Joy, Enjoy — Gascogne doux', 'Gros manseng. Un vin frais, aéré et gourmand.', 5, 26)
wine('blancs', 'Anne de Joyeuse, Rhabdodon Priscus — Languedoc', 'Mauzac. Arômes de pomme et de poire, finale florale.', null, 26)
wine('blancs', 'Domaine Brescou — Pays d’Oc', 'Chardonnay. Frais et savoureux.', null, 35)
wine('blancs', 'Les Amours de la Reine — Jurançon', 'Gros manseng, petit manseng. Fruits exotiques, abricot et miel.', null, 34)
wine('blancs', 'Albariño, Laurent Miquel — Aude', 'Albariño. Généreux, sec, minéral.', 6, 34)
// Rosés
wine('roses', 'Domaine La Différence, La Racine Carrée — Languedoc', 'Syrah, grenache. Nez intense de fraise et de petits fruits rouges.', 5, 30)
wine('roses', 'Domaine Clos Réal, Régal — Côtes de Provence', 'Grenache, cinsault, tibouren. Fruits exotiques, fruits blancs, finale florale.', 6.5, 34)
wine('roses', 'Château Grézan — Faugères', 'Syrah, mourvèdre. Robe légère, notes de rhubarbe et de coco.', null, 29)
add('roses', 'Château Grézan — Faugères, magnum', 55, 'Le magnum de 1,5 L')
// Bulles
wine('bulles', 'La Vieille Ferme — Sparkling', 'Chardonnay. Nez floral, arômes de fruits blancs.', 5, 25)
wine('bulles', 'Mercier Brut — Champagne', 'Pinot noir, chardonnay, pinot meunier. Saveurs de pomme et de poire.', 12, 90)
wine('bulles', 'Moët & Chandon Impérial — Champagne', 'Pêche, agrumes et notes florales.', null, 120)
add('bulles', 'Coupe de champagne', 14)
// Apéritifs
add('aperitifs', 'Martini rosso ou bianco', 6, '5 cl')
add('aperitifs', 'Porto rouge ou blanc', 6, '5 cl')
add('aperitifs', 'Americano', 10, '8 cl')
add('aperitifs', 'Campari', 6, '5 cl')
add('aperitifs', 'Suze', 6, '5 cl')
add('aperitifs', 'Muscat', 6, '5 cl')
add('aperitifs', 'Ricard', 5, '2 cl')
// Gins
for (const [n, p] of [['Belle Rive', 12], ['Citadelle', 12], ['G’Vine', 10], ['Gin Mare', 10], ['Tanqueray', 10], ['Bombay Sapphire', 10], ['Monkey 47', 12], ['Santa Ana', 12], ['Hendrick’s', 12]] as const) add('gins', n, p)
// Rhums, whiskies
shot('rhums', 'Santa Teresa', 7, 12); shot('rhums', 'Gouverneur', 7, 12); shot('rhums', 'Eminente', 7, 12); shot('rhums', 'Diplomático', 7.5, 12)
shot('whiskies', 'J&B ou Jameson', 5, 10); shot('whiskies', 'Chivas', 6, 12); shot('whiskies', 'Jack Daniel’s', 6, 12); shot('whiskies', 'Glenmorangie', 6, 12)
// Digestifs
for (const [n, p] of [['Cognac', 10], ['Armagnac', 10], ['Calvados', 10], ['Eau de vie', 10], ['Vodka', 10], ['Bailey’s', 10], ['Cointreau', 10], ['Malibu', 8], ['Rhum brun ou blanc', 8], ['Manzana', 6], ['Get', 8]] as const) add('digestifs', n, p)
shot('digestifs', 'Grey Goose', 6, 12); shot('digestifs', 'Belvédère', 7, 14)
// Softs, eaux, cafés
for (const n of ['Perrier', 'Jus de fruit', 'Schweppes', 'Coca-Cola ou Coca zéro', 'Fuze Tea', 'Red Bull']) add('softs', n, 5)
add('softs', 'San Pellegrino', [{ label: '50 cl', price: 5 }, { label: '1 L', price: 7 }])
add('softs', 'Vittel', [{ label: '50 cl', price: 5 }, { label: '1 L', price: 7 }])
add('cafes', 'Café', 2); add('cafes', 'Décaféiné', 2); add('cafes', 'Cappuccino', 4)

// Tapas
const tapas: [string, number, string?, boolean?][] = [
  ['Croquetas de jambon ×6', 12, 'Serrano reserva 20 mois', true], ['Jambon Serrano reserva 20 mois', 16, 'Pan cristal con tomate'],
  ['Jambon Cebo Ibérico', 19, 'Pan cristal con tomate'], ['Patatas bravas', 7, 'Salsa romesco', true], ['Aubergine rôtie et panée', 10, 'Sauce crème de champignons'],
  ['Pimientos de Padrón', 8], ['Quesadillas champignons et cheddar', 9], ['Gnocchis roquefort parmesan', 11],
  ['Queues de gambas décortiquées', 15, 'Sauce crème persillée'], ['Poitrine de porc marinée', 15, 'Au soja, ail et sésame'], ['Cœurs d’artichauts frits', 9],
  ['Chipirons à l’andalouse', 10, 'Aïoli maison'], ['Frites de patates douces', 8, 'Mayonnaise kimchi'], ['3 fromages AOP', 10],
  ['Croquetas crevette, crabe ×6', 12], ['Aubergine gratinée, tomate, parmesan', 10], ['Pilons de poulet churrasco', 12], ['Manchego reserva 12 mois', 10],
  ['Calamars persillade', 12], ['Planche de charcuteries', 16, 'Jambon Serrano 20 mois, saucisson Bellota, chorizo Bellota', true], ['Camembert rôti miel et thym', 12],
  ['Stracciatella, tomates au pesto', 12, 'Cœur de burrata'], ['Onglet sauce échalotes', 16], ['Guacamole maison', 10, 'Chips de tortilla'], ['Bol de frites', 6],
  ['Pan cristal con tomate ×4', 5], ['Nems au porc ×4', 10, 'Maison Tuktuk'], ['Raviolis chèvre miel', 12, 'Beurre noisette et crème poivrée'],
  ['Burrata, salsa romesco et pesto', 12], ['Tataki de thon', 15, undefined, true], ['Houmous ail, poivrons piquillos', 9], ['Porc pané au panko', 15, 'Sauce tonkatsu'],
]
for (const [n, p, d, s] of tapas) add('tapas', n, p, d, s ? { star: true } : {})
// Plats
add('plats', 'Burger Akazha', 18, 'Pain bun, steak 150 g, comté, sucrine, oignon frais, tomate, sauce bacon fumé, frites maison', { star: true })
add('plats', 'Salade César', 16, 'Filet de poulet rôti, parmesan, tomates, salade, sauce César maison')
add('plats', 'Poke bowl saumon', 16, 'Riz vinaigré, concombre, saumon gravlax, fèves de soja, carottes, guacamole, sauce passion thaï')
add('plats', 'Magret de canard', 21, '200 g, sauce aux figues et risotto crémeux')
add('plats', 'Seiche à la plancha', 19.9, '200 g, sauce vierge aux olives, salade, pommes de terre grenaille')
// Desserts
add('desserts', 'Tiramisu au spéculoos', 7.5, 'Caramel beurre salé')
add('desserts', 'Panna cotta', 7, 'Coulis de fruits rouges')
add('desserts', 'Moelleux au chocolat', 7.5, 'Cœur fondant, glace praliné', { star: true })
add('desserts', 'Sundae vanille, chocolat, granola', 6)
add('desserts', 'Brioche perdue', 7.5, 'Caramel beurre salé, glace pop-corn')
add('desserts', 'Sundae vanille, Daim, caramel', 7)

export const items: Item[] = out

/* ---------- Prix et happy hour ---------- */
export const euro = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')} €`
export function happyNow(s: Settings, now = new Date()) {
  if (!s.hhOn) return false
  if (s.hhForce) return true
  const d = now.getDay(), h = now.getHours() + now.getMinutes() / 60
  return d >= 2 && d <= 5 && h >= s.hhFrom && h < s.hhTo
}
export const basePrice = (it: Item, v = 0) => (it.variants ? it.variants[Math.min(v, it.variants.length - 1)].price : it.price ?? 0)
export const hhEligible = (it: Item, v = 0) => it.hh === 'all' || (it.hh === 'pinte' && !!it.variants?.[v]?.label.startsWith('Pinte'))
export function priceOf(it: Item, v: number, s: Settings, hh: boolean) {
  const b = basePrice(it, v)
  return hh && hhEligible(it, v) ? Math.round(b * (100 - s.hhPct)) / 100 : b
}
export const fromPrice = (it: Item) => (it.variants ? Math.min(...it.variants.map((v) => v.price)) : it.price ?? 0)

/* ---------- Guide « Trouver mon verre » ---------- */
export const guide = {
  q1: [
    { id: 'cocktail', label: 'Un cocktail', sub: 'Classiques et créations' },
    { id: 'virgin', label: 'Sans alcool', sub: 'Tout le plaisir, zéro degré' },
    { id: 'vin', label: 'Un verre de vin', sub: 'Rouge, blanc, rosé, bulles' },
    { id: 'biere', label: 'Une bière', sub: 'Pression ou bouteille' },
  ],
  q2: {
    cocktail: [['fruite', 'Fruité et solaire'], ['frais', 'Frais et mentholé'], ['corse', 'Du caractère'], ['bulles', 'Léger et pétillant']],
    virgin: [['fruite', 'Fruité'], ['frais', 'Frais et mentholé'], ['corse', 'Épicé, gingembre'], ['bulles', 'Doux et crémeux']],
    vin: [['fruite', 'Rouge'], ['frais', 'Blanc'], ['corse', 'Rosé'], ['bulles', 'Des bulles']],
    biere: [['fruite', 'Blonde légère'], ['frais', 'Blanche, fraîche'], ['corse', 'De caractère'], ['bulles', 'En bouteille']],
  } as Record<string, [string, string][]>,
  q3: [['verre', 'Juste un verre'], ['grignoter', 'De quoi grignoter'], ['partager', 'On partage à plusieurs'], ['faim', 'J’ai vraiment faim']] as [string, string][],
  drinks: {
    cocktail: { fruite: ['creations-2', 'creations-4', 'cocktails-4'], frais: ['cocktails-3', 'cocktails-12', 'creations-8'], corse: ['cocktails-8', 'cocktails-2', 'creations-3'], bulles: ['cocktails-10', 'cocktails-13', 'creations-5'] },
    virgin: { fruite: ['virgins-4', 'virgins-1'], frais: ['virgins-1'], corse: ['virgins-2'], bulles: ['virgins-3'] },
    vin: { fruite: ['rouges-6', 'rouges-5', 'rouges-1'], frais: ['blancs-6', 'blancs-1'], corse: ['roses-2', 'roses-1'], bulles: ['bulles-4', 'bulles-1'] },
    biere: { fruite: ['bieres-1', 'bieres-2'], frais: ['bieres-3'], corse: ['bieres-4', 'bieres-6'], bulles: ['bieres-7', 'bieres-8'] },
  } as Record<string, Record<string, string[]>>,
  food: {
    verre: [], grignoter: ['tapas-4', 'tapas-24', 'tapas-6'], partager: ['tapas-20', 'tapas-1', 'tapas-21'], faim: ['plats-1', 'plats-4', 'plats-3'],
  } as Record<string, string[]>,
}

/* ---------- Commandes d'exemple (écran du bar) ---------- */
const ago = (min: number) => Date.now() - min * 60000
export const seedOrders: Order[] = [
  { id: 'o1', num: 41, table: '7', status: 'nouvelle', at: ago(2), total: 43, lines: [{ itemId: 'cocktails-3', name: 'Mojito', unit: 12, qty: 2 }, { itemId: 'tapas-1', name: 'Croquetas de jambon ×6', unit: 12, qty: 1 }, { itemId: 'tapas-4', name: 'Patatas bravas', unit: 7, qty: 1 }] },
  { id: 'o2', num: 40, table: '3', status: 'preparation', at: ago(9), total: 50, lines: [{ itemId: 'bieres-2', name: 'Leffe', variant: 'Pinte 50 cl', unit: 11, qty: 2 }, { itemId: 'tapas-20', name: 'Planche de charcuteries', unit: 16, qty: 1 }, { itemId: 'tapas-21', name: 'Camembert rôti miel et thym', unit: 12, qty: 1, note: 'Sans thym' }] },
  { id: 'o3', num: 39, table: '11', status: 'servie', at: ago(24), total: 66, lines: [{ itemId: 'creations-7', name: 'Pink lova (pour 2)', unit: 20, qty: 1 }, { itemId: 'plats-1', name: 'Burger Akazha', unit: 18, qty: 1 }, { itemId: 'plats-4', name: 'Magret de canard', unit: 21, qty: 1 }, { itemId: 'desserts-2', name: 'Panna cotta', unit: 7, qty: 1 }] },
  { id: 'o4', num: 38, table: '5', status: 'servie', at: ago(41), total: 60, lines: [{ itemId: 'cocktails-10', name: 'Aperol spritz', unit: 12, qty: 3 }, { itemId: 'tapas-30', name: 'Tataki de thon', unit: 15, qty: 1 }, { itemId: 'tapas-11', name: 'Cœurs d’artichauts frits', unit: 9, qty: 1 }] },
  { id: 'o5', num: 37, table: '9', status: 'servie', at: ago(58), total: 46, lines: [{ itemId: 'creations-2', name: 'Mango chill', unit: 12, qty: 2 }, { itemId: 'tapas-24', name: 'Guacamole maison', unit: 10, qty: 1 }, { itemId: 'cocktails-3', name: 'Mojito', unit: 12, qty: 1, note: 'Peu de sucre' }] },
]
export const seedCalls: Call[] = [{ id: 'c1', table: '5', kind: 'addition', at: ago(1), done: false }]
