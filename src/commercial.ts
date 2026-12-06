// Paramètres de la présentation commerciale (#/decouvrir). Pour un autre établissement :
// dupliquer la branche, remplacer ce fichier, src/data.ts (carte), src/theme.css (couleurs) et public/images/commercial/.
export const commercial = {
  restaurant: 'Ākāzha',
  ville: 'Plaisance-du-Touch',
  site: 'akazha.fr',
  table: '12',
  contact: { prenom: 'Gabriel', mail: 'boostymarket@gmail.com', tel: '06 46 47 88 13', telHref: '+33646478813' },
  photos: { ambiance: './images/commercial/ambiance.webp', cocktail: './images/commercial/cocktail.webp', experience: './images/commercial/experience.webp', bar: './images/commercial/bar.webp' },
  captures: { avant: './images/commercial/carte-actuelle.webp', apres: './images/commercial/nouvelle-carte.webp', dateAvant: '6 décembre 2026' },
  finLancement: '31 décembre 2026',
  dateTarifFutur: '1ᵉʳ janvier 2027',
  offres: {
    autonomie: {
      nom: 'Autonomie', accroche: 'Vous conservez votre prestataire.', prix: 359, prixFutur: 629, cta: 'Je souhaite recevoir les sources',
      inclus: ['Carte numérique personnalisée', 'Vos véritables produits et tarifs', 'Espace de gestion patron', 'Modification des prix et des disponibilités', 'Gestion du happy hour', 'Module de commande facultatif, dans le périmètre convenu', 'Livraison du code source', 'Documentation technique', 'Intégration assurée par votre prestataire'],
    },
    serenite: {
      nom: 'Sérénité', accroche: 'Nous nous occupons de tout.', prix: 799, prixFutur: 1299, cta: 'Je souhaite une solution clé en main',
      inclus: ['Toutes les fonctionnalités de l’offre Autonomie', 'Installation et configuration', 'Mise en production du périmètre convenu', 'Intégration à votre environnement existant', 'Configuration de vos tables', 'Module de commande facultatif', 'Tests', 'Formation à l’utilisation', 'Accompagnement pendant les 30 premiers jours'],
    },
  },
  maintenance: { nom: 'Sérénité continue', prixMois: 39, inclus: ['Hébergement standard', 'Surveillance du fonctionnement', 'Sauvegardes, selon l’architecture retenue', 'Mises à jour de sécurité', 'Correction des anomalies couvertes', 'Assistance raisonnable'] },
  // Articles réels de la carte utilisés dans les démonstrations.
  demo: {
    prix: { nom: 'Mojito', prix: 12 },
    rupture: { nom: 'Expresso martini', prix: 10 },
    happy: { nom: 'Mango chill', prix: 12, remise: 20, famille: 'cocktails création' },
    commande: [{ id: 'mojito', nom: 'Mojito', prix: 12 }, { id: 'mango', nom: 'Mango chill', prix: 12 }, { id: 'croquetas', nom: 'Croquetas de jambon ×6', prix: 12 }, { id: 'bravas', nom: 'Patatas bravas', prix: 7 }],
  },
  // Hypothèses de départ du simulateur : illustratives, jamais présentées comme les chiffres de l'établissement.
  simulateur: { modifs: 4, avant: 30, apres: 2, commandes: 60, panier: 25, soirees: 5, semaines: 46, hausse: 1, marge: 65, minutes: 3, adoption: 50 },
} as const
export type OffreId = keyof typeof commercial.offres
