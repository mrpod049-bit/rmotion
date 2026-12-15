// Attribution des leads web (origine du visiteur) : capture le gclid et les
// paramètres de campagne (utm_*) à l'arrivée du visiteur et les conserve
// (localStorage) le temps qu'il navigue jusqu'au formulaire de devis.
// Donnée first-party : elle ne quitte le navigateur qu'au moment où le
// visiteur soumet volontairement sa demande.

const KEY = "rm-attr-v1";

export type Attribution = {
  gclid?: string; gbraid?: string; wbraid?: string;
  fbclid?: string; // identifiant de clic Meta (Facebook/Instagram Ads)
  utm_source?: string; utm_medium?: string; utm_campaign?: string;
  utm_term?: string; utm_content?: string;
  landing_page?: string; referrer?: string;
};

// Paramètres d'URL reconnus (identiques aux clés de colonnes).
const PARAMS = [
  "gclid", "gbraid", "wbraid", "fbclid",
  "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
] as const;

// Référent externe uniquement (une navigation interne au site n'est pas une origine).
function externalReferrer(): string {
  const ref = document.referrer || "";
  if (!ref) return "";
  try {
    const host = new URL(ref).hostname.replace(/^www\./, "");
    const self = window.location.hostname.replace(/^www\./, "");
    return host === self ? "" : ref.slice(0, 300);
  } catch {
    return "";
  }
}

// À appeler une fois au chargement.
// - Arrivée avec un identifiant de clic / des UTM (pub, campagne) : on mémorise,
//   en remplaçant l'origine connue — le dernier clic publicitaire est celui que
//   Google Ads / Meta attribuent, et le gclid le plus récent est le seul valable
//   pour réimporter une vente.
// - Arrivée sans paramètre (Google naturel, site référent, direct) : mémorisée
//   seulement si aucune origine n'est encore connue (on n'écrase jamais un clic
//   publicitaire par une visite naturelle).
export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    const url = new URL(window.location.href);
    const attr: Attribution = {};
    let hasParams = false;
    for (const p of PARAMS) {
      const v = url.searchParams.get(p);
      if (v) { (attr as Record<string, string>)[p] = v.slice(0, 300); hasParams = true; }
    }
    const ref = externalReferrer();
    if (!hasParams) {
      if (localStorage.getItem(KEY)) return; // origine déjà connue
      // Rechargement / navigation interne sans origine connue : rien à apprendre.
      if (!ref && document.referrer) return;
    }
    attr.landing_page = url.pathname.slice(0, 300);
    attr.referrer = ref;
    localStorage.setItem(KEY, JSON.stringify(attr));
  } catch {
    /* localStorage indisponible (mode privé, etc.) : on ignore silencieusement */
  }
}

// Renvoie l'attribution mémorisée (objet vide si aucune / indisponible).
export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}

// Récupère les identifiants navigateur du Pixel Meta (cookies _fbc / _fbp),
// à joindre à l'événement serveur (Conversions API) pour maximiser la qualité
// de matching. Si _fbc est absent (Pixel bloqué, ou consentement accordé après
// l'arrivée) mais qu'un fbclid a été mémorisé à l'atterrissage, on reconstruit
// _fbc au format attendu par Meta : fb.1.<timestamp_ms>.<fbclid>.
export function getFbData(): { fbc?: string; fbp?: string } {
  if (typeof document === "undefined") return {};
  const read = (name: string): string | undefined => {
    const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : undefined;
  };
  let fbc = read("_fbc");
  const fbp = read("_fbp");
  if (!fbc) {
    const fbclid = getAttribution().fbclid;
    if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;
  }
  return { fbc, fbp };
}
