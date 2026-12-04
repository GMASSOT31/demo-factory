// Données fictives : entreprise de plomberie-chauffage (un patron, deux ouvriers). Dates relatives à aujourd'hui.
import { day, type CalEvent } from './kit'

export type Statut = 'À démarrer' | 'En cours' | 'En attente' | 'Terminé'
export const STATUTS: Statut[] = ['À démarrer', 'En cours', 'En attente', 'Terminé']
export const EQUIPE = ['Gaby', 'Kévin', 'Mathis']
export const FOURNISSEURS = ['Cedeo', 'Point P', 'Richardson', 'Atlantic Pro', 'Leroy Merlin']
export const MODES = ['Virement', 'Chèque', 'Espèces', 'Carte']
export const ETATS = ['À commander', 'Commandé', 'Reçu'] as const
export type Etat = (typeof ETATS)[number]

export type Chantier = { id: string; titre: string; client: string; tel: string; adresse: string; ville: string; statut: Statut; devis: number; debut: string; fin: string; resp: string; notes?: string }
export type Tache = { id: string; chantierId: string; title: string; done: boolean; due?: string; who?: string }
export type Article = { id: string; chantierId: string; nom: string; qte: number; prix: number; fournisseur: string; etat: Etat }
export type Paiement = { id: string; chantierId: string; date: string; montant: number; mode: string; libelle: string }
export type Passage = CalEvent & { chantierId?: string }

export const chantiers: Chantier[] = [
  { id: 'ch1', titre: 'Salle de bain complète', client: 'Hélène Vasseur', tel: '06 12 00 21 01', adresse: '14 rue des Tilleuls', ville: 'Balma', statut: 'En cours', devis: 11840, debut: day(-12), fin: day(9), resp: 'Kévin', notes: 'Clé chez la voisine du 16. Carrelage posé par le client, attendre son feu vert avant la robinetterie.' },
  { id: 'ch2', titre: 'Pompe à chaleur air/eau', client: 'Bruno Castaing', tel: '06 12 00 21 02', adresse: '3 impasse du Touch', ville: 'Tournefeuille', statut: 'En cours', devis: 14600, debut: day(-6), fin: day(6), resp: 'Mathis', notes: 'Dossier d’aide en cours côté client. Dalle béton de l’unité extérieure déjà coulée.' },
  { id: 'ch3', titre: 'Chaudière gaz à condensation', client: 'Odile Ferrand', tel: '06 12 00 21 03', adresse: '27 avenue de Lombez', ville: 'Toulouse', statut: 'En cours', devis: 4980, debut: day(-2), fin: day(2), resp: 'Gaby' },
  { id: 'ch4', titre: 'Plancher chauffant, rénovation', client: 'Famille Delmas', tel: '06 12 00 21 04', adresse: '8 chemin de la Salvetat', ville: 'Colomiers', statut: 'En cours', devis: 18350, debut: day(-20), fin: day(18), resp: 'Kévin', notes: 'Chape prévue par le maçon dans 8 jours : la mise en eau doit être faite avant.' },
  { id: 'ch5', titre: 'Chauffe-eau thermodynamique', client: 'Yanis Hamdi', tel: '06 12 00 21 05', adresse: '51 rue de la Croix', ville: 'Blagnac', statut: 'À démarrer', devis: 3290, debut: day(5), fin: day(6), resp: 'Mathis' },
  { id: 'ch6', titre: 'WC suspendu et lave-mains', client: 'Claire Aubert', tel: '06 12 00 21 06', adresse: '6 allée des Acacias', ville: 'L’Union', statut: 'En cours', devis: 2760, debut: day(-3), fin: day(1), resp: 'Kévin' },
  { id: 'ch7', titre: 'Radiateurs et réseau cuivre, étage', client: 'SCI Les Glycines', tel: '06 12 00 21 07', adresse: '19 rue du Languedoc', ville: 'Muret', statut: 'En attente', devis: 9420, debut: day(-15), fin: day(14), resp: 'Gaby', notes: 'En attente du choix des radiateurs par le propriétaire (relancé deux fois).' },
  { id: 'ch8', titre: 'Douche à l’italienne', client: 'Roger Pujol', tel: '06 12 00 21 08', adresse: '2 place du Marché', ville: 'Ramonville', statut: 'En cours', devis: 6150, debut: day(-8), fin: day(4), resp: 'Kévin', notes: 'Accès de plain-pied demandé : receveur extra-plat, barre d’appui et siège rabattable.' },
  { id: 'ch9', titre: 'Adoucisseur et filtration', client: 'Lucie Bernat', tel: '06 12 00 21 09', adresse: '33 rue des Fontaines', ville: 'Toulouse', statut: 'Terminé', devis: 2180, debut: day(-16), fin: day(-14), resp: 'Mathis' },
  { id: 'ch10', titre: 'Remplacement collecteur après fuite', client: 'Boulangerie Maurel', tel: '06 12 00 21 10', adresse: '72 route de Revel', ville: 'Toulouse', statut: 'Terminé', devis: 1340, debut: day(-24), fin: day(-23), resp: 'Gaby' },
]

type T = [string, boolean, number?, string?]
const t = (chantierId: string, list: T[]): Tache[] => list.map(([title, done, due, who], i) => ({ id: `${chantierId}-t${i + 1}`, chantierId, title, done, due: due == null ? undefined : day(due), who }))
export const taches: Tache[] = [
  ...t('ch1', [['Dépose baignoire et ancien meuble', true, -11, 'Kévin'], ['Reprise des évacuations en PVC 40', true, -9, 'Kévin'], ['Alimentations en multicouche', true, -7, 'Kévin'], ['Pose du bâti et du receveur', true, -3, 'Kévin'], ['Poser la colonne de douche thermostatique', false, 0, 'Kévin'], ['Raccorder le meuble double vasque', false, 2, 'Kévin'], ['Poser le sèche-serviettes', false, 4, 'Mathis'], ['Mise en eau et contrôle d’étanchéité', false, 8, 'Gaby']]),
  ...t('ch2', [['Dépose de l’ancienne chaudière fioul', true, -6, 'Mathis'], ['Fixer l’unité extérieure sur plots', true, -4, 'Mathis'], ['Poser le module hydraulique', true, -2, 'Mathis'], ['Tirer les liaisons frigorifiques', false, 0, 'Mathis'], ['Raccorder le ballon tampon', false, 1, 'Mathis'], ['Mise en service et réglage de la loi d’eau', false, 5, 'Gaby'], ['Remettre l’attestation au client', false, 6, 'Gaby']]),
  ...t('ch3', [['Vidange et dépose de l’ancienne chaudière', true, -2, 'Gaby'], ['Fixer la nouvelle chaudière', true, -1, 'Gaby'], ['Tuber le conduit de fumées', false, -1, 'Gaby'], ['Raccorder gaz, eau et évacuation des condensats', false, 0, 'Gaby'], ['Mise en service et certificat de conformité gaz', false, 2, 'Gaby']]),
  ...t('ch4', [['Poser l’isolant et la bande de rive', true, -18, 'Kévin'], ['Dérouler les tubes, zone séjour', true, -12, 'Kévin'], ['Dérouler les tubes, chambres', true, -6, 'Kévin'], ['Poser les deux collecteurs', false, -2, 'Kévin'], ['Mise en eau et épreuve sous pression', false, 3, 'Gaby'], ['Raccorder à la chaudière existante', false, 12, 'Kévin'], ['Équilibrer les boucles', false, 17, 'Gaby']]),
  ...t('ch5', [['Vérifier le volume du cellier et la ventilation', false, 1, 'Gaby'], ['Dépose du cumulus électrique', false, 5, 'Mathis'], ['Poser le ballon et le groupe de sécurité', false, 5, 'Mathis'], ['Raccordement et mise en service', false, 6, 'Mathis']]),
  ...t('ch6', [['Poser le bâti-support', true, -3, 'Kévin'], ['Créer l’évacuation en PVC 100', true, -2, 'Kévin'], ['Poser la cuvette et la plaque de commande', false, 0, 'Kévin'], ['Poser le lave-mains et son mitigeur', false, 1, 'Kévin']]),
  ...t('ch7', [['Tracer le passage du réseau', true, -15, 'Gaby'], ['Brasage du réseau cuivre, palier', true, -10, 'Gaby'], ['Relancer le propriétaire pour le choix des radiateurs', false, -1, 'Gaby'], ['Poser les 6 radiateurs', false, 8, 'Kévin'], ['Remplissage, purge et équilibrage', false, 13, 'Gaby']]),
  ...t('ch8', [['Dépose du bac et du carrelage', true, -8, 'Kévin'], ['Encastrer le siphon de sol', true, -6, 'Kévin'], ['Poser le receveur extra-plat', true, -4, 'Kévin'], ['Poser le mitigeur thermostatique', false, 1, 'Kévin'], ['Poser la paroi, la barre d’appui et le siège', false, 3, 'Kévin'], ['Joints et essai d’écoulement', false, 4, 'Kévin']]),
  ...t('ch9', [['Poser le filtre et le by-pass', true, -16, 'Mathis'], ['Poser l’adoucisseur', true, -15, 'Mathis'], ['Régler la dureté et expliquer l’entretien', true, -14, 'Mathis']]),
  ...t('ch10', [['Couper l’eau et déposer le collecteur', true, -24, 'Gaby'], ['Poser le nouveau collecteur', true, -24, 'Gaby'], ['Remise en eau et contrôle', true, -23, 'Gaby']]),
]

type A = [string, number, number, string, Etat]
const a = (chantierId: string, list: A[]): Article[] => list.map(([nom, qte, prix, fournisseur, etat], i) => ({ id: `${chantierId}-a${i + 1}`, chantierId, nom, qte, prix, fournisseur, etat }))
export const articles: Article[] = [
  ...a('ch1', [['Receveur extra-plat 120 × 90', 1, 389, 'Cedeo', 'Reçu'], ['Colonne de douche thermostatique', 1, 462, 'Cedeo', 'Reçu'], ['Meuble double vasque 120 cm', 1, 1180, 'Richardson', 'Commandé'], ['Sèche-serviettes eau chaude 750 W', 1, 318, 'Richardson', 'À commander'], ['Tube multicouche 16, couronne 50 m', 2, 64, 'Point P', 'Reçu']]),
  ...a('ch2', [['Pompe à chaleur air/eau 11 kW', 1, 6240, 'Atlantic Pro', 'Reçu'], ['Ballon tampon 100 L', 1, 485, 'Atlantic Pro', 'Commandé'], ['Liaison frigorifique 3/8-5/8, 10 m', 1, 196, 'Richardson', 'Reçu'], ['Vase d’expansion 18 L', 1, 58, 'Cedeo', 'À commander'], ['Pot à boues magnétique', 1, 142, 'Cedeo', 'À commander']]),
  ...a('ch3', [['Chaudière gaz condensation 24 kW', 1, 1890, 'Richardson', 'Reçu'], ['Kit de tubage inox Ø 80, 8 m', 1, 274, 'Richardson', 'Commandé'], ['Thermostat d’ambiance programmable', 1, 129, 'Cedeo', 'À commander']]),
  ...a('ch4', [['Tube PER 16 avec barrière, 240 m', 4, 198, 'Point P', 'Reçu'], ['Plaques isolantes à plots, lot 10 m²', 9, 132, 'Point P', 'Reçu'], ['Collecteur 6 départs avec débitmètres', 2, 286, 'Cedeo', 'Commandé'], ['Têtes électrothermiques', 12, 24, 'Cedeo', 'À commander'], ['Régulation par zone, 4 thermostats', 1, 540, 'Richardson', 'À commander']]),
  ...a('ch5', [['Chauffe-eau thermodynamique 200 L', 1, 1640, 'Atlantic Pro', 'À commander'], ['Groupe de sécurité et siphon', 1, 46, 'Cedeo', 'À commander'], ['Réducteur de pression', 1, 52, 'Cedeo', 'À commander']]),
  ...a('ch6', [['Bâti-support autoportant', 1, 248, 'Cedeo', 'Reçu'], ['Cuvette suspendue sans bride', 1, 215, 'Cedeo', 'Reçu'], ['Lave-mains céramique 40 cm', 1, 96, 'Leroy Merlin', 'Commandé']]),
  ...a('ch7', [['Tube cuivre écroui 14/16, barre 4 m', 18, 21, 'Point P', 'Reçu'], ['Radiateur acier 1 200 W', 6, 187, 'Richardson', 'À commander'], ['Robinets thermostatiques', 6, 34, 'Cedeo', 'À commander']]),
  ...a('ch8', [['Receveur extra-plat antidérapant 140 × 90', 1, 468, 'Cedeo', 'Reçu'], ['Paroi fixe verre 8 mm', 1, 412, 'Richardson', 'Commandé'], ['Mitigeur thermostatique encastré', 1, 296, 'Cedeo', 'Reçu'], ['Barre d’appui et siège rabattable', 1, 174, 'Leroy Merlin', 'À commander']]),
  ...a('ch9', [['Adoucisseur 22 L', 1, 890, 'Cedeo', 'Reçu'], ['Filtre à sédiments et by-pass', 1, 118, 'Cedeo', 'Reçu']]),
  ...a('ch10', [['Collecteur laiton 5 départs', 1, 164, 'Point P', 'Reçu']]),
]

type P = [number, number, string, string]
const p = (chantierId: string, list: P[]): Paiement[] => list.map(([d, montant, mode, libelle], i) => ({ id: `${chantierId}-p${i + 1}`, chantierId, date: day(d), montant, mode, libelle }))
export const paiements: Paiement[] = [
  ...p('ch1', [[-14, 3552, 'Virement', 'Acompte à la commande (30 %)'], [-3, 3500, 'Chèque', 'Situation nº 1']]),
  ...p('ch2', [[-9, 4380, 'Virement', 'Acompte à la commande (30 %)']]),
  ...p('ch3', [[-5, 1494, 'Chèque', 'Acompte à la commande (30 %)']]),
  ...p('ch4', [[-23, 5505, 'Virement', 'Acompte à la commande (30 %)'], [-7, 5500, 'Virement', 'Situation nº 1']]),
  ...p('ch6', [[-4, 828, 'Carte', 'Acompte à la commande (30 %)']]),
  ...p('ch7', [[-17, 2826, 'Virement', 'Acompte à la commande (30 %)']]),
  ...p('ch8', [[-10, 1845, 'Chèque', 'Acompte à la commande (30 %)'], [-2, 2000, 'Espèces', 'Situation nº 1']]),
  ...p('ch9', [[-18, 654, 'Chèque', 'Acompte à la commande (30 %)'], [-14, 872, 'Chèque', 'Règlement en fin de chantier']]),
  ...p('ch10', [[-22, 1340, 'Carte', 'Règlement comptant']]),
]

export const passages: Passage[] = [
  { id: 'e1', title: 'Colonne de douche', sub: 'Vasseur · Kévin', date: day(0), time: '08:00', end: '12:00', tone: 'accent', chantierId: 'ch1' },
  { id: 'e2', title: 'Liaisons frigorifiques', sub: 'Castaing · Mathis', date: day(0), time: '08:00', end: '16:30', tone: 'info', chantierId: 'ch2' },
  { id: 'e3', title: 'Raccordement chaudière', sub: 'Ferrand · Gaby', date: day(0), time: '09:00', end: '12:30', tone: 'ok', chantierId: 'ch3' },
  { id: 'e4', title: 'Cuvette et plaque de commande', sub: 'Aubert · Kévin', date: day(0), time: '14:00', end: '17:00', tone: 'accent', chantierId: 'ch6' },
  { id: 'e5', title: 'Visite avant démarrage', sub: 'Hamdi · Gaby', date: day(1), time: '17:30', end: '18:15', tone: 'ok', chantierId: 'ch5' },
  { id: 'e6', title: 'Ballon tampon', sub: 'Castaing · Mathis', date: day(1), time: '08:00', end: '15:00', tone: 'info', chantierId: 'ch2' },
  { id: 'e7', title: 'Mitigeur thermostatique', sub: 'Pujol · Kévin', date: day(1), time: '08:30', end: '12:00', tone: 'accent', chantierId: 'ch8' },
  { id: 'e8', title: 'Mise en service chaudière', sub: 'Ferrand · Gaby', date: day(2), time: '09:00', end: '11:00', tone: 'ok', chantierId: 'ch3' },
  { id: 'e9', title: 'Meuble double vasque', sub: 'Vasseur · Kévin', date: day(2), time: '08:00', end: '12:00', tone: 'accent', chantierId: 'ch1' },
  { id: 'e10', title: 'Épreuve sous pression', sub: 'Delmas · Gaby', date: day(3), time: '08:00', end: '10:30', tone: 'ok', chantierId: 'ch4' },
  { id: 'e11', title: 'Paroi, barre d’appui et siège', sub: 'Pujol · Kévin', date: day(3), time: '13:30', end: '17:30', tone: 'accent', chantierId: 'ch8' },
  { id: 'e12', title: 'Pose du chauffe-eau', sub: 'Hamdi · Mathis', date: day(5), time: '08:00', end: '16:00', tone: 'info', chantierId: 'ch5' },
  { id: 'e13', title: 'Collecteurs', sub: 'Delmas · Kévin', date: day(-1), time: '08:00', end: '16:00', tone: 'accent', chantierId: 'ch4' },
]
