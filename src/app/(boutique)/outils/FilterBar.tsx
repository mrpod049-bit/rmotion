"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MATERIAL_GROUPS, selectionParams, toggleValue, type Facet, type Selection } from "@/lib/shop/facets";

// Barre de filtres au-dessus des produits : une liste déroulante à cocher par
// caractéristique de la catégorie. Chaque case cochée met l'URL à jour (le serveur
// recalcule les produits et les compteurs) ; la liste reste ouverte pour pouvoir
// cocher plusieurs valeurs. Fermeture : clic à l'extérieur ou touche Échap.

function selectionOf(facets: Facet[]): Selection {
  const sel: Selection = new Map();
  for (const f of facets) {
    const vals = f.values.filter((v) => v.selected).map((v) => v.value);
    if (vals.length) sel.set(f.id, new Set(vals));
  }
  return sel;
}

const valueText = (f: Facet, value: string) => (f.kind === "mat" ? (MATERIAL_GROUPS[value]?.label ?? value) : value);

export default function FilterBar({ facets, cat, q }: { facets: Facet[]; cat: string; q: string | null }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [open, setOpen] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Sélection affichée : celle renvoyée par le serveur, devancée localement dès
  // qu'on coche (des clics rapides ne se perdent pas en attendant la réponse).
  const serverKey = JSON.stringify(facets.map((f) => [f.id, f.values.filter((v) => v.selected).map((v) => v.value)]));
  const [sel, setSel] = useState<Selection>(() => selectionOf(facets));
  const [syncedKey, setSyncedKey] = useState(serverKey);
  if (serverKey !== syncedKey) {
    setSyncedKey(serverKey);
    setSel(selectionOf(facets));
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const apply = (next: Selection) => {
    setSel(next);
    const p = new URLSearchParams({ cat });
    if (q) p.set("q", q);
    for (const [k, v] of selectionParams(next)) p.append(k, v);
    startTransition(() => router.push(`/outils?${p}`, { scroll: false }));
  };

  const chips = facets.flatMap((f) => [...(sel.get(f.id) ?? [])].map((value) => ({ f, value })));

  return (
    <div ref={barRef} className="mb-4">
      <div className="relative flex flex-wrap items-center gap-2">
        {facets.map((f) => {
          const n = sel.get(f.id)?.size ?? 0;
          const isOpen = open === f.id;
          return (
            <div key={f.id} className="sm:relative">
              <button
                type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : f.id)}
                className={`flex items-center gap-1.5 border bg-white px-3 py-1.5 text-sm ${n > 0 || isOpen ? "border-rm-blue text-rm-blue" : "border-gray-300 text-gray-700 hover:border-gray-500"}`}
              >
                <span>{f.label}</span>
                {n > 0 && <span className="bg-rm-blue px-1.5 text-xs leading-5 text-white">{n}</span>}
                <svg viewBox="0 0 12 12" aria-hidden className={`h-3 w-3 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
                </svg>
              </button>
              {isOpen && <FacetPanel facet={f} selected={sel.get(f.id)} onToggle={(value) => apply(toggleValue(sel, f.id, value))} />}
            </div>
          );
        })}
      </div>
      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {chips.map(({ f, value }) => (
            <button
              key={`${f.id}=${value}`} type="button" onClick={() => apply(toggleValue(sel, f.id, value))}
              className="border border-gray-300 px-2 py-1 text-gray-700 hover:border-rm-blue hover:text-rm-blue"
            >
              {f.label} : {f.kind === "mat" ? `${value} — ${valueText(f, value)}` : value} <span aria-hidden>✕</span>
              <span className="sr-only">(retirer ce filtre)</span>
            </button>
          ))}
          <button type="button" onClick={() => { setOpen(null); apply(new Map()); }} className="px-1 text-gray-500 underline">
            Tout effacer
          </button>
        </div>
      )}
    </div>
  );
}

function FacetPanel({ facet: f, selected, onToggle }: { facet: Facet; selected?: Set<string>; onToggle: (value: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // Sur grand écran, la liste s'ouvre sous son bouton ; si elle sort de l'écran à droite, on l'aligne à droite du bouton.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || window.innerWidth < 640) return;
    if (el.getBoundingClientRect().right > window.innerWidth - 8) {
      el.style.left = "auto";
      el.style.right = "0";
    }
  }, []);

  return (
    <div ref={ref} className="absolute left-0 right-0 top-full z-30 mt-1 border border-gray-200 bg-white shadow-rm-card sm:right-auto sm:w-max sm:min-w-56 sm:max-w-sm">
      <ul className="max-h-72 overflow-y-auto py-1">
        {f.values.map((v) => {
          const checked = selected?.has(v.value) ?? false;
          const disabled = v.count === 0 && !checked;
          return (
            <li key={v.value}>
              <label className={`flex items-start gap-2 px-3 py-1.5 text-sm ${disabled ? "cursor-default text-gray-400 opacity-50" : "cursor-pointer text-gray-700 hover:bg-gray-50"}`}>
                <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={() => onToggle(v.value)} />
                <span aria-hidden className={`mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border peer-focus-visible:ring-2 peer-focus-visible:ring-rm-blue ${checked ? "border-rm-blue bg-rm-blue text-white" : "border-gray-400 bg-white"}`}>
                  {checked && (
                    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 6.5 5 9l5-6" /></svg>
                  )}
                </span>
                {f.kind === "mat" && (
                  <span className={`px-1 text-[10px] leading-4 text-white ${MATERIAL_GROUPS[v.value]?.color ?? "bg-gray-400"}`}>{v.value}</span>
                )}
                <span className="min-w-0 flex-1">{valueText(f, v.value)}</span>
                <span className="pl-3 text-xs text-gray-400">{v.count}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
