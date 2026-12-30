"use client";
import { openConsentBanner } from "@/lib/consent";

// Lien du pied de page qui rouvre le bandeau cookies : le visiteur peut changer
// d'avis ou retirer son accord à tout moment (exigence CNIL).
export default function CookieSettingsLink({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" onClick={openConsentBanner} className={className}>
      {label}
    </button>
  );
}
