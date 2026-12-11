// Coordonnées publiques de Rmotion, partagées par le header, le footer et l'accueil.
export const CONTACT = {
  phoneDisplay: "07 81 49 26 85",
  phoneHref: "tel:+33781492685",
  email: "contact@rmotion.fr",
  emailHref: "mailto:contact@rmotion.fr",
  instagram: "https://www.instagram.com/rmotion.fr/",
  linkedin: "https://www.linkedin.com/company/rmotion/",
} as const;

// Contenus en attente. Tant qu'une valeur est vide (ou null), l'élément qui en
// dépend n'est PAS affiché : aucun texte provisoire ne part en production.
export const PENDING = {
  // Ville de l'atelier : active la ligne « Démonstration possible… » et la FAQ « voir une machine ».
  workshopCity: "Brissac Loire Aubance",
  // Adresse complète de l'atelier (pied de page).
  workshopAddress: "",
  // Carte fondateur de la section Philosophie (photo 120×150 dans /public).
  founder: null as null | { name: string; photo: string; bio: { fr: string; en: string } },
};

// Hero : vidéos de démonstration (4:3, sans son, dans /public/videos) et machines
// présentées à tour de rôle dans le cartouche. Nom, catégorie et prix sont lus en
// base via le slug ; une machine absente ou non publiée est simplement ignorée.
// Chaque machine reste affichée le temps d'une lecture de sa vidéo, rejouée si besoin
// pour atteindre HERO_MIN_SLIDE_SECONDS (le clip laser de 3,6 s passe donc deux fois).
export const HERO_MIN_SLIDE_SECONDS = 6;
export const HERO_VIDEOS = {
  cn: { src: "/videos/hero-cn.mp4", poster: "/videos/hero-cn.jpg" },
  laser: { src: "/videos/hero-laser.mp4", poster: "/videos/hero-laser.jpg" },
} as const;
export type HeroVideoKey = keyof typeof HERO_VIDEOS;

export const HERO_SLIDES: { slug: string; video: HeroVideoKey }[] = [
  { slug: "mcs-series", video: "cn" },
  { slug: "ol-series", video: "laser" },
  { slug: "bcl-series", video: "laser" },
  { slug: "new-slc-series", video: "laser" },
];

// Nombre minimal de questions avec réponse pour afficher la FAQ de l'accueil
// (et son lien dans le pied de page).
export const FAQ_MIN_ITEMS = 3;
