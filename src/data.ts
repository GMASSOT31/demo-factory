// Données fictives de Maison Valcourt. Les dates sont relatives à aujourd'hui (day(n)).
import { day } from './kit'

export const BIENS = ['Appartement', 'Échoppe', 'Maison', 'Commerce ou bureaux'] as const
export const PRESTATIONS = ['Conception complète', 'Rénovation de l’ancien', 'Mobilier sur mesure', 'Décoration et ameublement', 'Espace professionnel', 'Je ne sais pas encore'] as const
export const BUDGETS = ['Moins de 30 000 €', '30 000 à 80 000 €', '80 000 à 150 000 €', 'Plus de 150 000 €', 'À définir ensemble'] as const
export const CRENEAUX = ['En semaine, le matin', 'En semaine, l’après-midi', 'En fin de journée', 'Le samedi matin'] as const
export const STATUTS = ['Nouvelle', 'Contactée', 'Rendez-vous fixé', 'Projet signé', 'Sans suite'] as const
export const SCENES = ['Salon', 'Cuisine', 'Chambre', 'Bureau', 'Salle de bain', 'Boutique'] as const
export const AMBIANCES = ['Pierre et chêne', 'Vert sauge', 'Terracotta', 'Bleu nuit', 'Noir et laiton', 'Lin et ocre'] as const

export type Statut = (typeof STATUTS)[number]
export type Scene = (typeof SCENES)[number]
export type Ambiance = (typeof AMBIANCES)[number]

export type Realisation = {
  id: string; titre: string; lieu: string; type: string; surface: number; annee: number; duree: number
  scene: Scene; ambiance: Ambiance; resume: string; detail: string; visible: boolean
}
export type Demande = {
  id: string; date: string; nom: string; email: string; tel: string; ville: string; bien: string; prestation: string
  surface: number; budget: string; creneau: string; message: string; statut: Statut; note?: string
}
export type Avis = { id: string; quote: string; name: string; role: string; visible: boolean }

export const realisations: Realisation[] = [
  { id: 'r1', titre: 'L’échoppe aux deux lumières', lieu: 'Saint-Genès, Bordeaux', type: 'Échoppe', surface: 142, annee: 2026, duree: 7, scene: 'Salon', ambiance: 'Pierre et chêne', visible: true,
    resume: 'Une échoppe double ouverte sur son jardin, sans rien perdre de ses moulures.',
    detail: 'Le couloir central a été supprimé pour relier la rue au jardin d’un seul regard. Parquet en chêne posé à l’anglaise, bibliothèque dessinée sur mesure autour de la cheminée en pierre, verrière en acier côté cuisine. Les moulures d’origine ont été relevées, restaurées puis reposées.' },
  { id: 'r2', titre: 'Un balcon sur les quais', lieu: 'Chartrons, Bordeaux', type: 'Appartement', surface: 96, annee: 2026, duree: 5, scene: 'Cuisine', ambiance: 'Vert sauge', visible: true,
    resume: 'La cuisine devient le cœur d’un appartement XVIIIᵉ longtemps cloisonné.',
    detail: 'Trois petites pièces réunies en une seule, organisée autour d’un îlot en pierre de Bourgogne. Façades laquées vert sauge, crédence en zellige, suspensions en verre soufflé. Les rangements montent jusqu’aux 3,40 m de plafond et dissimulent l’électroménager.' },
  { id: 'r3', titre: 'La maison sous les pins', lieu: 'Le Bouscat', type: 'Maison', surface: 210, annee: 2025, duree: 9, scene: 'Chambre', ambiance: 'Lin et ocre', visible: true,
    resume: 'Une maison des années 1930 repensée pour une famille de cinq.',
    detail: 'Création d’une suite parentale sous les combles, avec dressing traversant et salle d’eau en tadelakt. Au rez-de-chaussée, les circulations ont été redessinées pour que chacun trouve sa place : coin lecture, bureau fermé, grande table familiale.' },
  { id: 'r4', titre: 'Cabinet d’avocats Lestrade', lieu: 'Triangle d’or, Bordeaux', type: 'Commerce ou bureaux', surface: 180, annee: 2025, duree: 4, scene: 'Bureau', ambiance: 'Bleu nuit', visible: true,
    resume: 'Recevoir avec discrétion, travailler au calme : huit bureaux et une bibliothèque.',
    detail: 'Les salles de réunion sont isolées par des cloisons acoustiques habillées de noyer. La bibliothèque juridique court sur douze mètres et sert de fil conducteur. Chantier mené en quatre mois, sans interruption de l’activité du cabinet.' },
  { id: 'r5', titre: 'Le bain de pierre', lieu: 'Caudéran, Bordeaux', type: 'Maison', surface: 18, annee: 2025, duree: 2, scene: 'Salle de bain', ambiance: 'Terracotta', visible: true,
    resume: 'Une salle de bain pensée comme une pièce à vivre, baignée de lumière du matin.',
    detail: 'Vasque taillée dans un bloc de travertin, miroir en arche, enduit à la chaux teinté dans la masse. La douche à l’italienne remplace une ancienne lingerie ; le chauffage par le sol a permis de libérer tous les murs.' },
  { id: 'r6', titre: 'Librairie Les Heures claires', lieu: 'Saint-Pierre, Bordeaux', type: 'Commerce ou bureaux', surface: 74, annee: 2024, duree: 3, scene: 'Boutique', ambiance: 'Noir et laiton', visible: true,
    resume: 'Une librairie de quartier où l’on a envie de s’attarder.',
    detail: 'Trois arches en enfilade rythment la boutique, du comptoir jusqu’au salon de lecture. Rayonnages en chêne teinté, éclairage en laiton à hauteur de regard, banquette sous la vitrine. Ouverture maintenue pendant les travaux, réalisés par tranches.' },
  { id: 'r7', titre: 'Le pied-à-terre du Jardin public', lieu: 'Jardin public, Bordeaux', type: 'Appartement', surface: 58, annee: 2024, duree: 3, scene: 'Salon', ambiance: 'Terracotta', visible: false,
    resume: 'Cinquante-huit mètres carrés qui en paraissent le double.',
    detail: 'Un meuble unique, dessiné sur toute la longueur du séjour, réunit bibliothèque, bureau escamotable et rangements. Les teintes chaudes répondent aux arbres du jardin, visibles depuis chaque fenêtre.' },
  { id: 'r8', titre: 'La cuisine d’été', lieu: 'Pessac', type: 'Maison', surface: 34, annee: 2024, duree: 2, scene: 'Cuisine', ambiance: 'Pierre et chêne', visible: false,
    resume: 'Une extension vitrée pour cuisiner face au jardin.',
    detail: 'Extension à ossature bois, plan de travail en pierre de Frontenac, grandes baies coulissantes à galandage.' },
]

export const demandes: Demande[] = [
  { id: 'd1', date: day(0), nom: 'Clémence Aubry', email: 'clemence.aubry@courriel.example', tel: '06 12 00 21 01', ville: 'Bordeaux, Nansouty', bien: 'Échoppe', prestation: 'Rénovation de l’ancien', surface: 118, budget: '80 000 à 150 000 €', creneau: 'Le samedi matin', statut: 'Nouvelle',
    message: 'Nous venons d’acheter une échoppe simple à rénover entièrement. Nous aimerions ouvrir la cuisine sur le jardin et créer une troisième chambre.' },
  { id: 'd2', date: day(0), nom: 'Antoine Delmas', email: 'a.delmas@courriel.example', tel: '06 12 00 21 02', ville: 'Bordeaux, Chartrons', bien: 'Appartement', prestation: 'Mobilier sur mesure', surface: 82, budget: 'Moins de 30 000 €', creneau: 'En fin de journée', statut: 'Nouvelle',
    message: 'Je cherche une bibliothèque sur mesure pour un séjour avec 3,20 m sous plafond, et un dressing pour la chambre.' },
  { id: 'd3', date: day(-1), nom: 'Margaux Teyssier', email: 'margaux@teyssier-conseil.example', tel: '06 12 00 21 03', ville: 'Mérignac', bien: 'Commerce ou bureaux', prestation: 'Espace professionnel', surface: 240, budget: 'Plus de 150 000 €', creneau: 'En semaine, le matin', statut: 'Nouvelle',
    message: 'Nous emménageons dans de nouveaux bureaux en mars. Douze postes, deux salles de réunion et un espace d’accueil à imaginer.' },
  { id: 'd4', date: day(-2), nom: 'Julien et Sophie Carrère', email: 'famille.carrere@courriel.example', tel: '06 12 00 21 04', ville: 'Le Bouscat', bien: 'Maison', prestation: 'Conception complète', surface: 190, budget: 'Plus de 150 000 €', creneau: 'Le samedi matin', statut: 'Contactée', note: 'Rappelés mardi. Souhaitent une visite avant la signature chez le notaire, le 18.',
    message: 'Maison des années 1950 en cours d’acquisition. Tout est à revoir : distribution, cuisine, deux salles de bain.' },
  { id: 'd5', date: day(-3), nom: 'Élodie Vasseur', email: 'elodie.vasseur@courriel.example', tel: '06 12 00 21 05', ville: 'Bordeaux, Saint-Michel', bien: 'Appartement', prestation: 'Décoration et ameublement', surface: 64, budget: 'Moins de 30 000 €', creneau: 'En semaine, l’après-midi', statut: 'Contactée',
    message: 'Appartement refait à neuf mais sans âme. J’aimerais des conseils pour les couleurs, les luminaires et le mobilier.' },
  { id: 'd6', date: day(-4), nom: 'Bertrand Lacoste', email: 'b.lacoste@courriel.example', tel: '06 12 00 21 06', ville: 'Bordeaux, Caudéran', bien: 'Maison', prestation: 'Rénovation de l’ancien', surface: 160, budget: '80 000 à 150 000 €', creneau: 'En semaine, le matin', statut: 'Rendez-vous fixé', note: 'Première rencontre sur place jeudi à 9 h 30. Apporter le carnet de références « maisons ».',
    message: 'Rénovation du rez-de-chaussée d’une maison bourgeoise : cuisine, salle à manger et entrée.' },
  { id: 'd7', date: day(-6), nom: 'Nadia Belkacem', email: 'nadia@maison-belkacem.example', tel: '06 12 00 21 07', ville: 'Bordeaux, Saint-Pierre', bien: 'Commerce ou bureaux', prestation: 'Espace professionnel', surface: 55, budget: '30 000 à 80 000 €', creneau: 'En semaine, le matin', statut: 'Rendez-vous fixé',
    message: 'Ouverture d’un salon de thé au printemps. Local brut, belle hauteur, vitrine sur rue piétonne.' },
  { id: 'd8', date: day(-9), nom: 'Pierre-Yves Morin', email: 'py.morin@courriel.example', tel: '06 12 00 21 08', ville: 'Talence', bien: 'Échoppe', prestation: 'Conception complète', surface: 135, budget: '80 000 à 150 000 €', creneau: 'En fin de journée', statut: 'Projet signé', note: 'Lettre de mission signée. Relevé des existants prévu la semaine prochaine.',
    message: 'Échoppe double avec jardin. Nous voulons une extension et une suite parentale à l’étage.' },
  { id: 'd9', date: day(-12), nom: 'Camille Roumégous', email: 'camille.r@courriel.example', tel: '06 12 00 21 09', ville: 'Bordeaux, Jardin public', bien: 'Appartement', prestation: 'Rénovation de l’ancien', surface: 110, budget: '80 000 à 150 000 €', creneau: 'En semaine, l’après-midi', statut: 'Projet signé',
    message: 'Appartement haussmannien à redistribuer, avec conservation des parquets et des cheminées.' },
  { id: 'd10', date: day(-15), nom: 'Hugo Fabre', email: 'hugo.fabre@courriel.example', tel: '06 12 00 21 10', ville: 'Arcachon', bien: 'Maison', prestation: 'Décoration et ameublement', surface: 95, budget: '30 000 à 80 000 €', creneau: 'Le samedi matin', statut: 'Sans suite', note: 'Projet reporté à l’an prochain. Recontacter en septembre.',
    message: 'Villa de vacances à meubler entièrement avant l’été.' },
  { id: 'd11', date: day(-18), nom: 'Isabelle Peyrat', email: 'isabelle.peyrat@courriel.example', tel: '06 12 00 21 11', ville: 'Bordeaux, Bastide', bien: 'Appartement', prestation: 'Mobilier sur mesure', surface: 70, budget: 'Moins de 30 000 €', creneau: 'En fin de journée', statut: 'Contactée',
    message: 'Besoin d’un bureau intégré et de rangements dans une entrée étroite.' },
  { id: 'd12', date: day(-23), nom: 'Marc Dulong', email: 'marc@dulong-vins.example', tel: '06 12 00 21 12', ville: 'Saint-Émilion', bien: 'Commerce ou bureaux', prestation: 'Espace professionnel', surface: 120, budget: 'Plus de 150 000 €', creneau: 'En semaine, le matin', statut: 'Rendez-vous fixé',
    message: 'Création d’un espace de dégustation dans un ancien chai. Pierre apparente, charpente à conserver.' },
]

export const avis: Avis[] = [
  { id: 'a1', quote: 'Hélène a compris notre façon de vivre avant de dessiner le moindre trait. Le chantier a été livré avec trois jours d’avance, au centime près.', name: 'Anne et Thomas Rivière', role: 'Échoppe à Saint-Genès', visible: true },
  { id: 'a2', quote: 'Chaque vendredi, un compte rendu illustré et un point budget. Nous vivions à Lyon pendant les travaux et n’avons jamais eu la moindre inquiétude.', name: 'Mathilde Sarrazin', role: 'Appartement aux Chartrons', visible: true },
  { id: 'a3', quote: 'Nos clients nous parlent de la bibliothèque avant de nous parler de leur dossier. Le cabinet nous ressemble enfin.', name: 'Maître Paul Lestrade', role: 'Cabinet d’avocats, Triangle d’or', visible: true },
  { id: 'a4', quote: 'Un regard très sûr sur les matières et beaucoup d’écoute. Nous avons gardé la librairie ouverte pendant tout le chantier.', name: 'Lucie Ferran', role: 'Librairie Les Heures claires', visible: false },
]
