// Données fictives de l'agence Pierre & Clefs (Angers). Les dates sont relatives à aujourd'hui (day(n)).
import { day, type CalEvent } from './kit'

export type Note = { id: string; date: string; texte: string }
export type Mandat = {
  id: string; ref: string; titre: string; type: 'Maison' | 'Appartement' | 'Terrain' | 'Local'; adresse: string; ville: string
  prix: number; surface: number; pieces: number; vendeur: string; vendeurTel: string
  exclusivite: 'Exclusif' | 'Simple'; statut: 'Actif' | 'Sous offre' | 'Sous compromis' | 'Vendu'
  nego: string; debut: string; fin: string; honoraires: number; notes?: string
}
export type Acquereur = {
  id: string; name: string; phone: string; email: string; budget: number; recherche?: string; source: string
  mandatId?: string; stage: string; nego: string; relance?: string; relanceMotif?: string; historique: Note[]
}

export const NEGOS = ['Hélène Vasseur', 'Bastien Roche', 'Clémence Aubert', 'Yanis Delmas']
export const SOURCES = ['Portail d’annonces', 'Vitrine', 'Recommandation', 'Site de l’agence', 'Panneau', 'Ancien client']
export const STAGES = [
  { id: 'contact', label: 'Contact', tone: 'neutral' as const },
  { id: 'visite', label: 'Visite', tone: 'info' as const },
  { id: 'offre', label: 'Offre', tone: 'warn' as const },
  { id: 'compromis', label: 'Compromis', tone: 'accent' as const },
  { id: 'acte', label: 'Acte signé', tone: 'ok' as const },
]

const [H, B, C, Y] = NEGOS
export const mandats: Mandat[] = [
  { id: 'm1', ref: 'PC-2417', titre: 'Maison de ville 5 pièces avec jardin', type: 'Maison', adresse: '14 rue des Lices', ville: 'Angers', prix: 468000, surface: 132, pieces: 5, vendeur: 'Odile Carpentier', vendeurTel: '06 12 00 21 01', exclusivite: 'Exclusif', statut: 'Sous offre', nego: H, debut: day(-48), fin: day(42), honoraires: 4.5 },
  { id: 'm2', ref: 'PC-2421', titre: 'Appartement T3 vue Maine', type: 'Appartement', adresse: '8 quai Félix Faure', ville: 'Angers', prix: 289000, surface: 68, pieces: 3, vendeur: 'Marc Tessier', vendeurTel: '06 12 00 21 02', exclusivite: 'Exclusif', statut: 'Sous compromis', nego: B, debut: day(-75), fin: day(15), honoraires: 5 },
  { id: 'm3', ref: 'PC-2426', titre: 'Longère rénovée sur 2 400 m²', type: 'Maison', adresse: 'Chemin des Vignes', ville: 'Savennières', prix: 595000, surface: 185, pieces: 7, vendeur: 'Famille Gaudin', vendeurTel: '06 12 00 21 03', exclusivite: 'Simple', statut: 'Actif', nego: C, debut: day(-30), fin: day(60), honoraires: 4 },
  { id: 'm4', ref: 'PC-2430', titre: 'Studio meublé proche université', type: 'Appartement', adresse: '31 rue Saint-Léonard', ville: 'Angers', prix: 118000, surface: 24, pieces: 1, vendeur: 'Régis Aumont', vendeurTel: '06 12 00 21 04', exclusivite: 'Simple', statut: 'Actif', nego: Y, debut: day(-21), fin: day(69), honoraires: 6 },
  { id: 'm5', ref: 'PC-2433', titre: 'Pavillon 4 pièces, garage double', type: 'Maison', adresse: '5 allée des Tilleuls', ville: 'Avrillé', prix: 342000, surface: 104, pieces: 4, vendeur: 'Sylvie et Paul Morin', vendeurTel: '06 12 00 21 05', exclusivite: 'Exclusif', statut: 'Sous compromis', nego: C, debut: day(-92), fin: day(-2), honoraires: 4.5 },
  { id: 'm6', ref: 'PC-2438', titre: 'Appartement T4 dernier étage, terrasse', type: 'Appartement', adresse: '22 boulevard Foch', ville: 'Angers', prix: 415000, surface: 96, pieces: 4, vendeur: 'Anne Lebreton', vendeurTel: '06 12 00 21 06', exclusivite: 'Exclusif', statut: 'Actif', nego: H, debut: day(-12), fin: day(78), honoraires: 4.5 },
  { id: 'm7', ref: 'PC-2440', titre: 'Terrain constructible 820 m²', type: 'Terrain', adresse: 'Rue du Moulin', ville: 'Bouchemaine', prix: 149000, surface: 820, pieces: 0, vendeur: 'Indivision Praud', vendeurTel: '06 12 00 21 07', exclusivite: 'Simple', statut: 'Actif', nego: Y, debut: day(-55), fin: day(35), honoraires: 7 },
  { id: 'm8', ref: 'PC-2444', titre: 'Maison d’architecte, piscine', type: 'Maison', adresse: '3 impasse des Ardoisières', ville: 'Trélazé', prix: 649000, surface: 198, pieces: 6, vendeur: 'Julien Rivoal', vendeurTel: '06 12 00 21 08', exclusivite: 'Exclusif', statut: 'Actif', nego: B, debut: day(-8), fin: day(82), honoraires: 4 },
  { id: 'm9', ref: 'PC-2409', titre: 'Appartement T2 avec balcon', type: 'Appartement', adresse: '17 rue Bressigny', ville: 'Angers', prix: 176000, surface: 45, pieces: 2, vendeur: 'Colette Hamon', vendeurTel: '06 12 00 21 09', exclusivite: 'Simple', statut: 'Vendu', nego: Y, debut: day(-140), fin: day(-50), honoraires: 5.5 },
  { id: 'm10', ref: 'PC-2447', titre: 'Maison de bourg à rafraîchir', type: 'Maison', adresse: '9 place de l’Église', ville: 'Les Ponts-de-Cé', prix: 228000, surface: 88, pieces: 4, vendeur: 'Bernard Lucas', vendeurTel: '06 12 00 21 10', exclusivite: 'Simple', statut: 'Actif', nego: C, debut: day(-4), fin: day(86), honoraires: 5 },
  { id: 'm11', ref: 'PC-2449', titre: 'Local commercial 60 m², angle de rue', type: 'Local', adresse: '2 rue Plantagenêt', ville: 'Angers', prix: 195000, surface: 60, pieces: 2, vendeur: 'SCI Les Halles', vendeurTel: '06 12 00 21 11', exclusivite: 'Exclusif', statut: 'Actif', nego: B, debut: day(-17), fin: day(73), honoraires: 6 },
  { id: 'm12', ref: 'PC-2415', titre: 'Appartement T3 avec parking', type: 'Appartement', adresse: '40 avenue Pasteur', ville: 'Angers', prix: 232000, surface: 64, pieces: 3, vendeur: 'Nadia Ferrand', vendeurTel: '06 12 00 21 12', exclusivite: 'Simple', statut: 'Actif', nego: H, debut: day(-83), fin: day(7), honoraires: 5 },
]

const n = (id: string, d: number, texte: string): Note => ({ id, date: day(d), texte })
export const acquereurs: Acquereur[] = [
  { id: 'a1', name: 'Élodie et Romain Chevalier', phone: '06 12 00 31 01', email: 'chevalier@courriel.example', budget: 480000, recherche: 'Maison avec jardin, centre ou Doutre, 4 chambres', source: 'Portail d’annonces', mandatId: 'm1', stage: 'offre', nego: H, relance: day(-1), relanceMotif: 'Réponse des vendeurs à l’offre à 455 000 €', historique: [n('h1', -3, 'Offre écrite à 455 000 €, financement validé'), n('h2', -9, 'Seconde visite avec leur architecte'), n('h3', -16, 'Première visite, coup de cœur pour le jardin')] },
  { id: 'a2', name: 'Thomas Guérin', phone: '06 12 00 31 02', email: 'thomas.guerin@courriel.example', budget: 295000, recherche: 'T3 lumineux, bords de Maine', source: 'Vitrine', mandatId: 'm2', stage: 'compromis', nego: B, relance: day(2), relanceMotif: 'Vérifier le dépôt du dossier de prêt', historique: [n('h1', -12, 'Compromis signé chez Me Hervouet'), n('h2', -24, 'Offre au prix acceptée')] },
  { id: 'a3', name: 'Margaux Leclerc', phone: '06 12 00 31 03', email: 'margaux.leclerc@courriel.example', budget: 620000, recherche: 'Maison de caractère, grand terrain, 20 min d’Angers', source: 'Recommandation', mandatId: 'm3', stage: 'visite', nego: C, relance: day(0), relanceMotif: 'Recueillir son avis après la visite de samedi', historique: [n('h1', -2, 'Visite de la longère, hésite sur les travaux de toiture')] },
  { id: 'a4', name: 'Karim Bensaïd', phone: '06 12 00 31 04', email: 'karim.bensaid@courriel.example', budget: 125000, recherche: 'Studio ou T1 pour investissement locatif', source: 'Site de l’agence', mandatId: 'm4', stage: 'visite', nego: Y, relance: day(-3), relanceMotif: 'Envoyer l’estimation de rendement locatif', historique: [n('h1', -5, 'Visite du studio, demande les charges de copropriété')] },
  { id: 'a5', name: 'Pauline et Maxime Royer', phone: '06 12 00 31 05', email: 'royer@courriel.example', budget: 350000, recherche: 'Pavillon 3 chambres, Avrillé ou Beaucouzé', source: 'Panneau', mandatId: 'm5', stage: 'compromis', nego: C, relance: day(4), relanceMotif: 'Fixer la date de signature chez le notaire', historique: [n('h1', -20, 'Compromis signé, prêt accordé sous 10 jours'), n('h2', -34, 'Offre à 338 000 € acceptée')] },
  { id: 'a6', name: 'Agnès Dumoulin', phone: '06 12 00 31 06', email: 'agnes.dumoulin@courriel.example', budget: 430000, recherche: 'T4 avec extérieur, ascenseur indispensable', source: 'Ancien client', mandatId: 'm6', stage: 'visite', nego: H, relance: day(1), relanceMotif: 'Proposer une contre-visite en fin de journée', historique: [n('h1', -1, 'Visite de l’appartement, très intéressée par la terrasse')] },
  { id: 'a7', name: 'Lucas Perrot', phone: '06 12 00 31 07', email: 'lucas.perrot@courriel.example', budget: 160000, recherche: 'Terrain pour maison individuelle, sud Loire', source: 'Portail d’annonces', mandatId: 'm7', stage: 'contact', nego: Y, relance: day(0), relanceMotif: 'Rappeler pour fixer une visite du terrain', historique: [n('h1', -1, 'Demande reçue par le portail, souhaite construire en 2027')] },
  { id: 'a8', name: 'Isabelle et Denis Faure', phone: '06 12 00 31 08', email: 'faure@courriel.example', budget: 680000, recherche: 'Maison contemporaine avec piscine', source: 'Recommandation', mandatId: 'm8', stage: 'contact', nego: B, relance: day(-2), relanceMotif: 'Confirmer leur capacité de financement', historique: [n('h1', -4, 'Premier échange téléphonique, vendent leur maison à Nantes')] },
  { id: 'a9', name: 'Sophie Marin', phone: '06 12 00 31 09', email: 'sophie.marin@courriel.example', budget: 180000, recherche: 'T2 en centre-ville', source: 'Vitrine', mandatId: 'm9', stage: 'acte', nego: Y, historique: [n('h1', -6, 'Acte authentique signé, remise des clefs'), n('h2', -70, 'Compromis signé')] },
  { id: 'a10', name: 'Antoine Brunet', phone: '06 12 00 31 10', email: 'antoine.brunet@courriel.example', budget: 240000, recherche: 'Maison à rénover, budget travaux 40 000 €', source: 'Site de l’agence', mandatId: 'm10', stage: 'contact', nego: C, relance: day(3), relanceMotif: 'Envoyer le dossier de diagnostics', historique: [n('h1', 0, 'Demande de renseignements reçue ce matin')] },
  { id: 'a11', name: 'Nathalie Collin', phone: '06 12 00 31 11', email: 'nathalie.collin@courriel.example', budget: 200000, recherche: 'Local pour cabinet de kinésithérapie', source: 'Panneau', mandatId: 'm11', stage: 'offre', nego: B, relance: day(0), relanceMotif: 'Transmettre la contre-proposition à 190 000 €', historique: [n('h1', -2, 'Offre à 182 000 € transmise à la SCI'), n('h2', -8, 'Visite avec son associé')] },
  { id: 'a12', name: 'Julie et Sami Haddad', phone: '06 12 00 31 12', email: 'haddad@courriel.example', budget: 245000, recherche: 'T3 avec stationnement, premier achat', source: 'Portail d’annonces', mandatId: 'm12', stage: 'visite', nego: H, relance: day(-5), relanceMotif: 'Relancer après la simulation bancaire', historique: [n('h1', -8, 'Visite, attendent le retour de leur banque')] },
  { id: 'a13', name: 'Gérard Pineau', phone: '06 12 00 31 13', email: 'gerard.pineau@courriel.example', budget: 470000, recherche: 'Maison de ville, plain-pied apprécié', source: 'Ancien client', mandatId: 'm1', stage: 'visite', nego: H, relance: day(2), relanceMotif: 'L’informer de l’offre en cours', historique: [n('h1', -6, 'Visite, se positionne en second rang')] },
  { id: 'a14', name: 'Camille Tanguy', phone: '06 12 00 31 14', email: 'camille.tanguy@courriel.example', budget: 300000, recherche: 'T3 ou T4, quartier La Fayette', source: 'Site de l’agence', stage: 'contact', nego: B, relance: day(1), relanceMotif: 'Préciser ses critères et proposer une sélection', historique: [n('h1', -1, 'Inscription à l’alerte « nouveaux biens »')] },
  { id: 'a15', name: 'Hugo et Léa Masson', phone: '06 12 00 31 15', email: 'masson@courriel.example', budget: 410000, recherche: 'T4 avec terrasse ou maison de ville', source: 'Recommandation', mandatId: 'm6', stage: 'contact', nego: H, relance: day(5), relanceMotif: 'Visite à organiser à leur retour de congés', historique: [n('h1', -3, 'Appel entrant, recommandés par Mme Dumoulin')] },
  { id: 'a16', name: 'Véronique Jolivet', phone: '06 12 00 31 16', email: 'veronique.jolivet@courriel.example', budget: 600000, recherche: 'Propriété avec dépendance pour chambres d’hôtes', source: 'Portail d’annonces', mandatId: 'm3', stage: 'offre', nego: C, relance: day(-1), relanceMotif: 'Obtenir l’accord de principe de sa banque', historique: [n('h1', -4, 'Offre à 570 000 € sous condition de prêt'), n('h2', -11, 'Visite longue, projet de chambres d’hôtes')] },
]

export const visites: CalEvent[] = [
  { id: 'v1', title: 'Visite · Agnès Dumoulin', date: day(0), time: '18:00', end: '18:45', tone: 'accent', sub: 'T4 boulevard Foch · Hélène' },
  { id: 'v2', title: 'Visite · Lucas Perrot', date: day(0), time: '11:00', end: '11:30', tone: 'accent', sub: 'Terrain à Bouchemaine · Yanis' },
  { id: 'v3', title: 'Estimation · Mme Bouvier', date: day(0), time: '14:30', end: '15:30', tone: 'info', sub: 'Maison rue Volney · Bastien' },
  { id: 'v4', title: 'Visite · Faure', date: day(1), time: '10:00', end: '11:00', tone: 'accent', sub: 'Maison d’architecte à Trélazé · Bastien' },
  { id: 'v5', title: 'Signature compromis · Chevalier', date: day(3), time: '16:00', tone: 'ok', sub: 'Étude Hervouet · Hélène' },
  { id: 'v6', title: 'Visite · Antoine Brunet', date: day(2), time: '17:30', tone: 'accent', sub: 'Maison aux Ponts-de-Cé · Clémence' },
  { id: 'v7', title: 'Rendez-vous vendeur · M. Tessier', date: day(1), time: '15:00', tone: 'neutral', sub: 'Point sur le dossier de prêt · Bastien' },
  { id: 'v8', title: 'Acte authentique · Royer', date: day(9), time: '11:00', tone: 'ok', sub: 'Étude Garreau · Clémence' },
  { id: 'v9', title: 'Visite · Margaux Leclerc', date: day(-2), time: '10:30', tone: 'accent', sub: 'Longère à Savennières · Clémence' },
  { id: 'v10', title: 'Contre-visite · Nathalie Collin', date: day(4), time: '12:15', tone: 'accent', sub: 'Local rue Plantagenêt · Bastien' },
  { id: 'v11', title: 'Réunion d’agence', date: day(5), time: '09:00', end: '10:00', tone: 'neutral', sub: 'Revue des mandats et des relances' },
]
