"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { localizeHref, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pixelTrack } from "@/lib/pixel";
import { gtagConversion } from "@/lib/gtag";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Mêmes clés localStorage que la popup newsletter (components/NewsletterPopup.tsx).
const FBCLID = "rm_fbclid";
const DONE = "rm_newsletter_done";

// Formulaire « Être prévenu de l'ouverture » de la boutique. Il réutilise
// l'inscription newsletter existante (/api/newsletter → base Neon + Brevo),
// avec la case de consentement obligatoire (RGPD) et une source dédiée.
export default function ShopSignup({ locale }: { locale: Locale }) {
  const d = getDictionary(locale);
  const t = d.home.shop;
  const n = d.newsletter;
  const id = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const value = email.trim();
    if (!EMAIL_RE.test(value)) return setError(n.emailInvalid);
    if (!consent) return setError(n.consentRequired);
    setSending(true);
    let fbclid: string | null = null;
    try {
      fbclid = localStorage.getItem(FBCLID);
    } catch {}
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: value, consent, source: "accueil-boutique", productSlug: null, fbclid }),
    }).catch(() => null);
    setSending(false);
    if (res && res.ok) {
      setDone(true);
      try {
        localStorage.setItem(DONE, "1"); // plus de popup newsletter pour ce visiteur
      } catch {}
      pixelTrack("Lead", { source: "newsletter" });
      gtagConversion("newsletter", { value: 1.0, currency: "EUR" });
    } else {
      setError(n.error);
    }
  };

  if (done) {
    return (
      <div role="status" className="rounded-[10px] border border-rm-line bg-white px-5 py-4">
        <p className="font-semibold text-rm-navy">{t.successTitle}</p>
        <p className="mt-1 text-sm text-rm-muted">{t.successText}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={`${id}-email`} className="block text-sm text-rm-ink mb-1.5">
        {t.label}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.placeholder}
          required
          aria-describedby={error ? `${id}-error` : undefined}
          className="flex-[1_1_200px] min-w-0 h-12 px-3.5 rounded-md border border-[#B8C4D2] bg-white text-rm-navy text-[15px] placeholder:text-[#7A8899] focus:outline-none focus:ring-2 focus:ring-rm-steel/40 focus:border-rm-steel"
        />
        <button
          type="submit"
          disabled={sending}
          className="h-12 px-5 rounded-md bg-rm-accent hover:bg-rm-accent-hover text-white font-semibold text-[15px] cursor-pointer transition-colors disabled:opacity-60"
        >
          {sending ? n.sending : t.submit}
        </button>
      </div>
      <label className="mt-3 flex items-start gap-2 text-[13px] leading-snug text-rm-ink cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 size-4 shrink-0 accent-rm-accent"
        />
        <span>{n.consent}</span>
      </label>
      <p className="mt-2 text-xs text-rm-muted">
        {n.privacyBefore}
        <Link href={localizeHref("/confidentialite", locale)} className="underline hover:text-rm-accent">
          {n.privacyLink}
        </Link>
        {n.privacyAfter}
      </p>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[#B42318]">
          {error}
        </p>
      )}
    </form>
  );
}
