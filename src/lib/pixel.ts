// Pixel Meta — chargé uniquement après consentement (voir MetaPixel.tsx).
// L'ID de pixel n'est pas un secret : il est de toute façon visible côté navigateur.
// DÉSACTIVÉ (2026-12-08) : l'ancien pixel 3760686240780257 appartient à un compte
// publicitaire Meta piraté. Vide = aucun script Meta chargé, aucun événement envoyé.
// Remettre ici l'ID du nouveau pixel (nouveau portefeuille business) pour réactiver.
export const META_PIXEL_ID = "";
export const CONSENT_KEY = "rm-consent-v1";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let ready = false;
let denied = false;
// Événements émis avant que le pixel soit prêt (ex. ViewContent, dont l'effet enfant
// se déclenche avant l'effet parent qui charge le pixel). Envoyés au chargement.
// [event, params, options] — options porte l'eventID (déduplication avec le CAPI).
type PixelOptions = { eventID?: string };
const pending: Array<[string, Record<string, unknown> | undefined, PixelOptions | undefined]> = [];

function flush(): void {
  if (!ready || typeof window === "undefined" || typeof window.fbq !== "function") return;
  while (pending.length) {
    const item = pending.shift();
    if (item) window.fbq("track", item[0], item[1], item[2]);
  }
}

// Consentement refusé (ou retiré via « Gérer les cookies ») : on abandonne les
// événements en attente et, si le pixel était déjà chargé, on lui signale le retrait.
export function denyPixel(): void {
  denied = true;
  pending.length = 0;
  if (typeof window !== "undefined" && typeof window.fbq === "function") window.fbq("consent", "revoke");
}

// Injecte le code de base du pixel, l'initialise, puis vide la file d'attente (idempotent).
export function loadPixel(): void {
  if (typeof window === "undefined") return;
  if (!META_PIXEL_ID) {
    denyPixel(); // pixel désactivé : on vide et on bloque la file d'attente
    return;
  }
  denied = false; // nouvel accord après un éventuel retrait
  if (window.fbq) window.fbq("consent", "grant");
  if (!window.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    window.fbq = fbq;
    if (!window._fbq) window._fbq = fbq;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);

    window.fbq("init", META_PIXEL_ID);
  }
  ready = true;
  flush();
}

// Déclenche un événement. Mis en file si le pixel n'est pas encore prêt ;
// no-op tant que le consentement est refusé. `eventId` (optionnel) doit
// être identique à celui envoyé au serveur (CAPI) pour la déduplication Meta.
export function pixelTrack(event: string, params?: Record<string, unknown>, eventId?: string): void {
  if (typeof window === "undefined" || denied || !META_PIXEL_ID) return;
  const opts: PixelOptions | undefined = eventId ? { eventID: eventId } : undefined;
  if (ready && typeof window.fbq === "function") window.fbq("track", event, params, opts);
  else pending.push([event, params, opts]);
}
