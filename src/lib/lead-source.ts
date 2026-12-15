// Origine lisible d'un lead à partir de son attribution (gclid, UTM, référent).
// Utilisable côté serveur (admin, e-mails de notification) : aucune API navigateur.

export type LeadAttribution = {
  gclid?: string | null; gbraid?: string | null; wbraid?: string | null;
  fbclid?: string | null;
  utm_source?: string | null; utm_medium?: string | null; utm_campaign?: string | null;
  utm_term?: string | null; utm_content?: string | null;
  landing_page?: string | null; referrer?: string | null;
};

export type LeadSource = { label: string; detail: string; paid: boolean };

function refHost(referrer?: string | null): string {
  if (!referrer) return "";
  try {
    return new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

// Ordre de priorité : clic Google Ads > clic Meta > campagne UTM > référent > direct.
export function leadSource(a: LeadAttribution): LeadSource {
  const campaign = [a.utm_campaign, a.utm_term].filter(Boolean).join(" · ");
  if (a.gclid || a.gbraid || a.wbraid) {
    return { label: "Google Ads", detail: campaign || "clic payant", paid: true };
  }
  const src = (a.utm_source || "").toLowerCase();
  if (a.fbclid || ["fb", "facebook", "ig", "instagram", "meta"].includes(src)) {
    const paid = !!a.fbclid || /paid|cpc|ads?/.test((a.utm_medium || "").toLowerCase()) || !!a.utm_campaign;
    return { label: paid ? "Meta Ads" : "Facebook / Instagram", detail: campaign, paid };
  }
  if (a.utm_source) {
    return { label: a.utm_source, detail: [a.utm_medium, a.utm_campaign].filter(Boolean).join(" · "), paid: false };
  }
  const host = refHost(a.referrer);
  if (host) {
    // Clients mail avant Google : « com.google.android.gm » = appli Gmail.
    if (/^com\.google\.android\.gm$|^mail\.google\.com$|outlook\.|^mail\./.test(host)) {
      return { label: "E-mail", detail: host, paid: false };
    }
    if (/(^|\.)google\./.test(host)) return { label: "Google (naturel)", detail: "", paid: false };
    if (/(^|\.)bing\.com$/.test(host)) return { label: "Bing (naturel)", detail: "", paid: false };
    if (/(^|\.)(duckduckgo\.com|qwant\.com|ecosia\.org|yahoo\.com)$/.test(host)) {
      return { label: "Moteur de recherche", detail: host, paid: false };
    }
    if (/(^|\.)(facebook\.com|instagram\.com|fb\.com)$/.test(host)) {
      return { label: "Facebook / Instagram", detail: "", paid: false };
    }
    if (/(^|\.)linkedin\.com$|lnkd\.in$/.test(host)) return { label: "LinkedIn", detail: "", paid: false };
    if (/(^|\.)youtube\.com$/.test(host)) return { label: "YouTube", detail: "", paid: false };
    return { label: "Site référent", detail: host, paid: false };
  }
  if (a.landing_page) return { label: "Direct", detail: "", paid: false };
  return { label: "Non tracée", detail: "", paid: false };
}

// Texte d'une ligne pour les e-mails de notification.
export function leadSourceText(a: LeadAttribution): string {
  const s = leadSource(a);
  const parts = [s.label + (s.detail ? ` (${s.detail})` : "")];
  if (a.landing_page) parts.push(`arrivé sur ${a.landing_page}`);
  return parts.join(" — ");
}
