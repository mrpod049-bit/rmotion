"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { localeFromPathname, localizeHref } from "@/i18n/config";
import { CONSENT_KEY, denyPixel, loadPixel, pixelTrack } from "@/lib/pixel";
import { updateGtagConsent } from "@/lib/gtag";
import { setClarityConsent } from "@/lib/clarity";
import { OPEN_CONSENT_EVENT, clearAdCookies } from "@/lib/consent";

type Consent = "granted" | "denied";

// `title` : titre affiché en tête du bandeau.
const TXT = {
  fr: {
    title: "Consentement cookies",
    text: "Nous utilisons des cookies publicitaires (Google Ads, Meta et Clarity) pour mesurer et améliorer nos campagnes. Vous pouvez accepter ou refuser.",
    accept: "Accepter",
    refuse: "Refuser",
    more: "En savoir plus",
  },
  en: {
    title: "Cookie consent",
    text: "We use advertising cookies (Google Ads, Meta and Clarity) to measure and improve our campaigns. You can accept or decline.",
    accept: "Accept",
    refuse: "Decline",
    more: "Learn more",
  },
} as const;

export default function MetaPixel() {
  const pathname = usePathname();
  const locale = localeFromPathname(pathname);
  const [consent, setConsent] = useState<Consent | null>(null);
  const [mounted, setMounted] = useState(false);
  // Bandeau rouvert via le lien « Gérer les cookies » du pied de page.
  const [reopened, setReopened] = useState(false);

  // Lecture du choix stocké après montage : le setState en effet est volontaire ici
  // (valeur client-only, évite tout écart d'hydratation SSR et le flash du bandeau).
  useEffect(() => {
    const stored = window.localStorage.getItem(CONSENT_KEY);
    if (stored === "granted" || stored === "denied") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConsent(stored);
    }
    setMounted(true);
  }, []);

  // Le lien « Gérer les cookies » rouvre le bandeau ; le choix précédent reste
  // appliqué tant que le visiteur n'en a pas fait un nouveau.
  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  // Applique le choix : au chargement s'il est mémorisé, puis à chaque changement.
  useEffect(() => {
    if (consent === "granted") {
      loadPixel();
      updateGtagConsent(true);
      setClarityConsent(true);
    } else if (consent === "denied") {
      denyPixel();
      updateGtagConsent(false);
    }
  }, [consent]);

  // PageView au montage et à chaque navigation interne (si consenti).
  useEffect(() => {
    if (consent === "granted") pixelTrack("PageView");
  }, [consent, pathname]);

  const choose = (value: Consent) => {
    window.localStorage.setItem(CONSENT_KEY, value);
    setReopened(false);
    if (value === consent) return; // même choix qu'avant : rien à changer
    if (value === "denied") {
      // Refus explicite : Clarity efface ses cookies éventuels et reste sans cookies.
      // (Sans choix, il est déjà sans cookies par défaut : inutile de le lui redire.)
      setClarityConsent(false);
      // Retrait d'un accord donné auparavant : on efface aussi les cookies publicitaires.
      if (consent === "granted") clearAdCookies();
    }
    setConsent(value);
  };

  if (!mounted || (consent !== null && !reopened)) return null;

  const t = TXT[locale];
  return (
    // Carte bien visible en bas de l'écran ; le site reste visible et utilisable
    // derrière (pas de mur de cookies). « Refuser » et « Accepter » ont la même
    // taille et le même emplacement (exigence CNIL : refuser aussi simple qu'accepter).
    <div
      role="dialog"
      aria-live="polite"
      aria-label={t.title}
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-xl border border-gray-300 bg-white p-5 shadow-2xl sm:bottom-6 sm:p-6"
    >
      <p className="mb-2 text-lg font-medium text-gray-900">{t.title}</p>
      <p className="text-sm leading-relaxed text-gray-700 sm:text-base">
        {t.text}{" "}
        <Link
          href={localizeHref("/confidentialite", locale)}
          className="underline underline-offset-2 hover:text-gray-900"
        >
          {t.more}
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="border border-rm-blue px-4 py-3 text-base text-rm-blue hover:bg-rm-blue/5"
        >
          {t.refuse}
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          className="bg-rm-blue px-4 py-3 text-base text-white hover:bg-rm-blue/85"
        >
          {t.accept}
        </button>
      </div>
    </div>
  );
}
