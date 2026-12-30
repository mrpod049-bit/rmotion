// Microsoft Clarity (enregistrements de sessions + cartes de clics).
// Chargé pour TOUS les visiteurs (choix de l'utilisateur, déc. 2026) :
// - sans consentement, Clarity fonctionne en mode « sans cookies » (consentement
//   refusé par défaut en Europe ; chaque page vue = une session distincte) ;
// - au clic « Accepter », on lui transmet le consentement (cookies autorisés,
//   sessions reliées sur plusieurs pages) ;
// - au clic « Refuser », il efface ses cookies et repasse en mode sans cookies.
// Côté tableau de bord Clarity : Settings → Setup → Cookies = OFF, pour qu'aucun
// cookie ne soit posé sans consentement, quel que soit le pays du visiteur.
// L'ID de projet n'est pas un secret (visible dans le navigateur).
// Vide = Clarity désactivé (aucun script chargé).
export const CLARITY_ID = "10123x19p8u";

// Uniquement sur le site en ligne : le serveur de dev local (next dev) ne doit
// pas enregistrer de sessions dans le projet Clarity.
const ENABLED = !!CLARITY_ID && process.env.NODE_ENV === "production";

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };

declare global {
  interface Window {
    clarity?: ClarityFn;
  }
}

// File d'attente identique au code officiel Clarity : les appels faits avant le
// chargement du script sont mis en file et rejoués par Clarity à son chargement.
function ensureClarity(): ClarityFn {
  if (!window.clarity) {
    const fn = function (...args: unknown[]) {
      (fn.q = fn.q || []).push(args);
    } as ClarityFn;
    window.clarity = fn;
  }
  return window.clarity;
}

let initialized = false;

// À appeler une fois au chargement (composant ClarityTag), pour tous les visiteurs.
export function initClarity(): void {
  if (typeof window === "undefined" || initialized || !ENABLED) return;
  initialized = true;
  ensureClarity();
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  document.head.appendChild(script);
}

// Transmet le choix du visiteur (clic Accepter / Refuser, ou choix déjà mémorisé).
export function setClarityConsent(granted: boolean): void {
  if (typeof window === "undefined" || !ENABLED) return;
  const v = granted ? "granted" : "denied";
  ensureClarity()("consentv2", { ad_Storage: "denied", analytics_Storage: v });
}
