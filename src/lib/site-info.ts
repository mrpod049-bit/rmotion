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
  workshopCity: "",
  // Adresse complète de l'atelier (pied de page).
  workshopAddress: "",
  // Carte fondateur de la section Philosophie (photo 120×150 dans /public).
  founder: null as null | { name: string; photo: string; bio: { fr: string; en: string } },
  // Visuel du hero : vidéo en boucle (mp4 + poster) ou photo, dans /public ou sur Vercel Blob.
  heroMedia: null as
    | null
    | { type: "video"; src: string; poster: string; alt: { fr: string; en: string } }
    | { type: "image"; src: string; alt: { fr: string; en: string } },
};

// Nombre minimal de questions avec réponse pour afficher la FAQ de l'accueil
// (et son lien dans le pied de page).
export const FAQ_MIN_ITEMS = 3;
