// Shared product dataset for catalogue and product detail pages
// Data model:
// - id: stable unique identifier (used in URL)
// - cat: category key used by catalogue chips
// - name: product title
// - desc: short marketing description
// - ficheTechnique: array of strings (technical/spec entries)
// - sorts: array of strings (types/variants group, per your selection)
//
// NOTE: WhatsApp commander uses name.

const PRODUCTS = [

  // Soins de la peau
  {
    id: 'creme-hydratante-visage',
    cat: 'soins',
    name: 'Crème Hydratante Visage',
    desc: 'Hydratation longue durée pour une peau douce.',
    ficheTechnique: [
      'Hydratation longue durée',
      'Texture légère (confort quotidien)',
      'Convient à un usage régulier',
      'Peut aider à réduire la sensation de sécheresse'
    ],
    sorts: ['Peau sèche', 'Peau normale', 'Peau mixte']
  },
  {
    id: 'serum-vitamine-c',
    cat: 'soins',
    name: 'Sérum Vitamine C',
    desc: 'Éclat et uniformité du teint au quotidien.',
    ficheTechnique: [
      'Soutien à l’éclat du teint',
      'Aide à uniformiser l’apparence du teint',
      'Usage quotidien (matin ou soir selon tolérance)',
      'Facile à intégrer dans une routine skincare'
    ],
    sorts: ['Pour tous types de peau', 'Routine anti-ternissement']
  },
  {
    id: 'creme-anti-imperfections',
    cat: 'soins',
    name: 'Crème Anti-Imperfections',
    desc: 'Aide à réduire l’apparence des boutons.',
    ficheTechnique: [
      'Contribue à limiter l’apparence des imperfections',
      'Favorise une peau plus nette',
      'Peut s’intégrer à une routine de soins ciblés',
      'Usage régulier pour résultats progressifs'
    ],
    sorts: ['Peau à imperfections', 'Zones ciblées']
  },

  // Bébé & enfant
  {
    id: 'lotion-nettoyante-bebe',
    cat: 'bebe',
    name: 'Lotion Nettoyante Bébé',
    desc: 'Nettoyage doux, idéal pour peau sensible.',
    ficheTechnique: [
      'Nettoyage doux',
      'Conçu pour peau sensible',
      'Idéal pour le quotidien',
      'Aide à préserver le confort cutané'
    ],
    sorts: ['Peau sensible', 'Soins bébé quotidien']
  },
  {
    id: 'creme-change',
    cat: 'bebe',
    name: 'Crème Change',
    desc: 'Protège et apaise la peau délicate.',
    ficheTechnique: [
      'Protège la zone du change',
      'Apaise la peau délicate',
      'Convient à un usage fréquent',
      'Contribue au confort cutané'
    ],
    sorts: ['Prévention rougeurs', 'Peau irritée']
  },
  {
    id: 'baume-hydratant-enfant',
    cat: 'bebe',
    name: 'Baume Hydratant Enfant',
    desc: 'Hydrate en profondeur sans agresser.',
    ficheTechnique: [
      'Hydratation en profondeur',
      'Texture apaisante',
      'Adapté au quotidien',
      'Aide à limiter la sécheresse'
    ],
    sorts: ['Hydratation intense', 'Peau sèche']
  },

  // Vitamines & compléments
  {
    id: 'vitamine-c-1000mg',
    cat: 'vitamines',
    name: 'Vitamine C 1000mg',
    desc: 'Soutien immunitaire au quotidien.',
    ficheTechnique: [
      'Soutien immunitaire',
      'Contribue au fonctionnement normal de l’organisme',
      'Usage selon recommandations',
      'Résultats progressifs'
    ],
    sorts: ['Saison froide', 'Cure quotidienne']
  },
  {
    id: 'magnesium',
    cat: 'vitamines',
    name: 'Magnésium',
    desc: 'Contribue au confort musculaire et nerveux.',
    ficheTechnique: [
      'Contribue au bon fonctionnement musculaire',
      'Soutien du système nerveux',
      'Usage selon besoin',
      'À intégrer dans une routine wellness'
    ],
    sorts: ['Confort musculaire', 'Confort nerveux']
  },
  {
    id: 'omega-3',
    cat: 'vitamines',
    name: 'Oméga-3',
    desc: 'Soutien cardio-vasculaire et bien-être.',
    ficheTechnique: [
      'Soutien du bien-être général',
      'Contribue à la santé cardio-vasculaire (selon formulation)',
      'Usage régulier',
      'Résultats variables selon l’hygiène de vie'
    ],
    sorts: ['Bien-être', 'Soutien cardio-vasculaire']
  },

  // Produits médicaux
  {
    id: 'gel-desinfectant',
    cat: 'medicaux',
    name: 'Gel Désinfectant',
    desc: 'Nettoie rapidement mains et surfaces.',
    ficheTechnique: [
      'Nettoyage & désinfection (selon formulation)',
      'Format pratique',
      'Usage fréquent',
      'Aide à réduire la contamination'
    ],
    sorts: ['Mains', 'Surfaces']
  },
  {
    id: 'thermometre-digital',
    cat: 'medicaux',
    name: 'Thermomètre Digital',
    desc: 'Mesure rapide et précise.',
    ficheTechnique: [
      'Mesure rapide',
      'Affichage digital',
      'Utilisation quotidienne',
      'Lecture claire'
    ],
    sorts: ['Famille', 'Usage maison']
  },
  {
    id: 'masques-medicaux',
    cat: 'medicaux',
    name: 'Masques Médicaux',
    desc: 'Protection quotidienne selon disponibilité.',
    ficheTechnique: [
      'Protection respiratoire',
      'Confort d’utilisation',
      'Usage selon recommandations',
      'Disponibilité variable en boutique'
    ],
    sorts: ['Usage quotidien', 'Renouvellement selon besoin']
  },

  // Hygiène & beauté
  {
    id: 'dentifrice-fraicheur',
    cat: 'hygiene',
    name: 'Dentifrice Fraîcheur',
    desc: 'Hygiène bucco-dentaire complète.',
    ficheTechnique: [
      'Hygiène bucco-dentaire',
      'Sensation de fraîcheur',
      'Usage quotidien',
      'Contribue à une routine complète'
    ],
    sorts: ['Fraîcheur longue durée', 'Usage quotidien']
  },
  {
    id: 'gel-douche-tonifiant',
    cat: 'hygiene',
    name: 'Gel Douche Tonifiant',
    desc: 'Nettoyage doux avec une sensation fraîche.',
    ficheTechnique: [
      'Nettoyage doux',
      'Sensation fraîche',
      'Conçu pour la douche quotidienne',
      'Contribue au confort cutané'
    ],
    sorts: ['Tonifiant', 'Daily shower']
  },
  {
    id: 'deodorant-48h',
    cat: 'hygiene',
    name: 'Déodorant 48h',
    desc: 'Protection longue durée contre la transpiration.',
    ficheTechnique: [
      'Protection longue durée',
      'Contribue à limiter les odeurs',
      'Usage quotidien',
      'Résultats selon peau & conditions'
    ],
    sorts: ['48h', 'Protection longue durée']
  }
]; 

// Expose for non-module usage (catalogue.html uses window.PRODUCTS)
window.PRODUCTS = PRODUCTS;


