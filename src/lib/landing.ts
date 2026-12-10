import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { FAQ_MIN_ITEMS, PENDING } from "@/lib/site-info";

// Remplace {city} par la ville de l'atelier ; renvoie "" si elle n'est pas encore
// connue, ce qui masque l'élément (aucun texte provisoire visible).
function withCity(text: string): string {
  if (!text.includes("{city}")) return text;
  return PENDING.workshopCity ? text.replaceAll("{city}", PENDING.workshopCity) : "";
}

// Points de la liste « Pourquoi nous choisir ? » réellement affichables.
export function whyItems(d: Dictionary): string[] {
  return d.home.why.items.map(withCity).filter(Boolean);
}

// Questions de la FAQ dont la réponse est connue.
export function faqItems(d: Dictionary): { q: string; a: string }[] {
  return d.home.faq.items.map((i) => ({ q: i.q, a: withCity(i.a) })).filter((i) => i.a);
}

// La FAQ (et son lien dans le pied de page) n'apparaît qu'à partir de FAQ_MIN_ITEMS réponses.
export function faqVisible(d: Dictionary): boolean {
  return faqItems(d).length >= FAQ_MIN_ITEMS;
}

// Montant en euros sans décimales : « 2 099 € » (fr) / « €2,099 » (en).
// null si price_range est vide ou non numérique.
export function formatEuro(raw: string | null | undefined, locale: Locale): string | null {
  const n = Number(raw);
  if (raw == null || String(raw).trim() === "" || !Number.isFinite(n) || n <= 0) return null;
  return new Intl.NumberFormat(locale === "en" ? "en-GB" : "fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
}
