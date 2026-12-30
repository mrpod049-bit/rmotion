// Outils communs au bandeau de consentement (MetaPixel.tsx) et au lien
// « Gérer les cookies » du pied de page (CookieSettingsLink.tsx).

// Événement envoyé par le lien du pied de page pour rouvrir le bandeau.
export const OPEN_CONSENT_EVENT = "rm:open-consent";

export function openConsentBanner(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

// Cookies publicitaires posés après un accord : Google Ads (_gcl_*) et Meta
// (_fbp, _fbc). Supprimés quand le visiteur retire son accord. (Ceux de Clarity
// sont effacés par Clarity lui-même, voir setClarityConsent.)
const AD_COOKIE = /^(_gcl_|_fbp$|_fbc$)/;

export function clearAdCookies(): void {
  if (typeof document === "undefined") return;
  // Un cookie ne s'efface qu'avec le même domaine que celui utilisé pour le poser :
  // on essaie l'hôte exact et chacun de ses domaines parents (ex. .rmotion.fr).
  const parts = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const pair of document.cookie.split(";")) {
    const name = pair.split("=")[0].trim();
    if (!AD_COOKIE.test(name)) continue;
    for (const d of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
    }
  }
}
