"use client";
import { useEffect } from "react";
import { initClarity } from "@/lib/clarity";

// Charge Microsoft Clarity pour TOUS les visiteurs, une seule fois, en mode
// « sans cookies » par défaut. Le consentement est transmis par le bandeau
// cookies (MetaPixel) via setClarityConsent(). Ne rend rien.
export default function ClarityTag() {
  useEffect(() => {
    initClarity();
  }, []);
  return null;
}
