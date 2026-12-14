import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  getCategories, getCategoryCatalog, getCategoryProductCounts, searchPublishedProducts, MATERIAL_GROUPS,
} from "@/lib/shop/catalog";
import {
  filterByText, filterCatalog, parseSelection, selectionParams, selectionSize, toggleValue,
  type Facet, type Selection,
} from "@/lib/shop/facets";
import { eur } from "@/lib/shop/core";
import { getCurrentUser } from "@/lib/shop/auth";
import { netPrice } from "@/lib/shop/pricing";

export const metadata: Metadata = {
  title: "Outils de coupe — plaquettes, fraises, forets",
  description: "Boutique professionnelle Rmotion : plaquettes carbure, fraises, forets et porte-outils. Prix HT, stock en temps réel, livraison rapide.",
  alternates: { canonical: "/outils" },
};

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

/** URL du catalogue : catégorie, recherche, filtres cochés. */
function catalogHref(cat: string | null, q: string | null, sel?: Selection) {
  const p = new URLSearchParams();
  if (cat) p.set("cat", cat);
  if (q) p.set("q", q);
  for (const [k, v] of selectionParams(sel ?? new Map())) p.append(k, v);
  const s = p.toString();
  return s ? `/outils?${s}` : "/outils";
}

type Card = {
  id: number; name: string; slug: string; brand: string | null; images: string[];
  minPrice: number | null; count: number; href: string;
};

export default async function ToolsCatalog({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = (one(sp.q) || "").trim().slice(0, 80) || null;
  const [categories, user] = await Promise.all([getCategories(), getCurrentUser()]);
  const current = categories.find((c) => c.slug === one(sp.cat)) ?? null;
  const cat = current?.slug ?? null;
  const roots = categories.filter((c) => !c.parent_id);
  const discount = user?.status === "approved" ? user.discount_pct : 0;

  // Trois cas : une catégorie (avec ses filtres), une recherche sans catégorie,
  // ou l'entrée de la boutique (choix de la catégorie).
  let facets: Facet[] = [];
  let selection: Selection = new Map();
  let cards: Card[] | null = null;
  let counts: Record<number, number> = {};
  if (current) {
    const products = filterByText(await getCategoryCatalog(current.slug), q);
    const r = filterCatalog(products, parseSelection(sp));
    facets = r.facets;
    selection = r.selection;
    const productQuery = new URLSearchParams(selectionParams(selection)).toString();
    cards = r.results.map(({ product: p, variants }) => ({
      id: p.id, name: p.name, slug: p.slug, brand: p.brand, images: p.images,
      minPrice: Math.min(...variants.map((v) => v.price_ht)), count: variants.length,
      href: `/outils/${p.slug}${productQuery ? `?${productQuery}` : ""}`,
    }));
  } else if (q) {
    cards = (await searchPublishedProducts(q)).map((p) => ({
      id: p.id, name: p.name, slug: p.slug, brand: p.brand, images: p.images,
      minPrice: p.min_price, count: p.variant_count, href: `/outils/${p.slug}`,
    }));
  } else {
    counts = await getCategoryProductCounts();
  }
  const active = selectionSize(selection);
  const hrefFor = (sel: Selection) => catalogHref(cat, q, sel);
  const productCount = (id: number) =>
    (counts[id] ?? 0) + categories.filter((c) => c.parent_id === id).reduce((n, c) => n + (counts[c.id] ?? 0), 0);

  const filters = <FacetFilters facets={facets} selection={selection} hrefFor={hrefFor} />;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 grid gap-8 md:grid-cols-[240px_1fr]">
      <aside className="min-w-0 space-y-6 text-sm">
        <div>
          <h2 className="mb-2 font-normal text-rm-blue">Catégories</h2>
          <ul className="space-y-1">
            {roots.map((r) => (
              <li key={r.id}>
                <Link href={catalogHref(r.slug, q)} className={cat === r.slug ? "text-rm-blue underline underline-offset-4" : "text-gray-600 hover:underline"}>{r.name}</Link>
                <ul className="ml-3 mt-1 space-y-1">
                  {categories.filter((c) => c.parent_id === r.id).map((c) => (
                    <li key={c.id}><Link href={catalogHref(c.slug, q)} className={cat === c.slug ? "text-rm-blue underline underline-offset-4" : "text-gray-500 hover:underline"}>{c.name}</Link></li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
        {facets.length > 0 && (
          <>
            {/* Mobile : filtres repliables ; ordinateur : toujours visibles */}
            <details className="border border-gray-200 md:hidden" open={active > 0}>
              <summary className="cursor-pointer px-3 py-2 text-rm-blue">Filtrer{active > 0 && ` (${active})`}</summary>
              <div className="border-t border-gray-200 px-3 py-3">{filters}</div>
            </details>
            <div className="hidden md:block">
              <h2 className="mb-3 font-normal text-rm-blue">Filtrer</h2>
              {filters}
            </div>
          </>
        )}
        {!user && (
          <div className="border border-gray-200 p-3 text-xs text-gray-600">
            Boutique réservée aux professionnels. <Link href="/compte/inscription" className="underline">Ouvrir un compte</Link> pour commander et bénéficier de vos conditions.
          </div>
        )}
      </aside>

      <section className="min-w-0">
        <h1 className="text-2xl font-normal mb-1 text-rm-blue">{current?.name ?? "Outils de coupe"}</h1>
        {current?.description && <p className="text-gray-500 mb-4">{current.description}</p>}
        {q && <p className="text-sm text-gray-500 mb-4">Résultats pour « {q} » — <Link className="underline" href={catalogHref(cat, null, selection)}>effacer</Link></p>}

        {cards === null ? (
          // Entrée de la boutique : choix de la catégorie
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {roots.map((r) => {
              const n = productCount(r.id);
              return (
                <Link key={r.id} href={catalogHref(r.slug, null)} className="group border border-gray-200 p-4 hover:shadow-sm">
                  <div className="text-rm-blue group-hover:underline">{r.name}</div>
                  {r.description && <p className="mt-1 text-sm text-gray-500">{r.description}</p>}
                  {n > 0 && <div className="mt-1 text-sm text-gray-500">{plural(n, "produit")}</div>}
                </Link>
              );
            })}
          </div>
        ) : (
          <>
            {active > 0 && (
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                {facets.flatMap((f) => f.values.filter((v) => v.selected).map((v) => (
                  <Link key={`${f.id}=${v.value}`} href={hrefFor(toggleValue(selection, f.id, v.value))} scroll={false}
                    className="border border-gray-300 px-2 py-1 text-gray-700 hover:border-rm-blue hover:text-rm-blue">
                    {f.label} : {f.kind === "mat" ? `${v.value} — ${MATERIAL_GROUPS[v.value]?.label ?? v.value}` : v.value} <span aria-hidden>✕</span>
                    <span className="sr-only">(retirer ce filtre)</span>
                  </Link>
                )))}
                <Link href={hrefFor(new Map())} scroll={false} className="px-1 text-gray-500 underline">Tout effacer</Link>
              </div>
            )}
            {current && cards.length > 0 && <p className="mb-4 text-sm text-gray-500">{plural(cards.length, "produit")}</p>}
            {cards.length === 0 ? (
              <p className="text-gray-500">
                Aucun produit ne correspond.
                {active > 0 && <> <Link href={hrefFor(new Map())} className="underline">Effacer les filtres</Link></>}
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {cards.map((p) => (
                  <Link key={p.id} href={p.href} className="group border border-gray-200 p-4 hover:shadow-sm">
                    <div className="relative mb-3 aspect-square bg-white">
                      {p.images[0] ? (
                        <Image src={p.images[0]} alt={p.name} fill sizes="(max-width:768px) 100vw, 300px" className="object-contain" />
                      ) : <div className="flex h-full items-center justify-center text-xs text-gray-300">Pas d&apos;image</div>}
                    </div>
                    <div className="text-xs text-gray-400">{p.brand}</div>
                    <div className="font-normal group-hover:underline">{p.name}</div>
                    <div className="mt-1 text-sm">
                      {p.minPrice != null && <>dès <strong className="font-normal">{eur(netPrice(p.minPrice, discount))}</strong> HT</>}
                      <span className="text-gray-400"> · {p.count} réf.</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

/** Filtres de la catégorie : une liste de cases par caractéristique, avec le nombre de produits correspondants. */
function FacetFilters({ facets, selection, hrefFor }: {
  facets: Facet[]; selection: Selection; hrefFor: (sel: Selection) => string;
}) {
  return (
    <div className="space-y-5">
      {facets.map((f) => (
        <div key={f.id}>
          <h3 className="mb-1.5 text-sm font-normal text-rm-blue">{f.label}</h3>
          <ul className={`space-y-1 ${f.values.length > 8 ? "max-h-52 overflow-y-auto pr-1" : ""}`}>
            {f.values.map((v) => {
              const disabled = v.count === 0 && !v.selected;
              const content = (
                <>
                  <span aria-hidden className={`mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border ${v.selected ? "border-rm-blue bg-rm-blue text-white" : "border-gray-400 bg-white"}`}>
                    {v.selected && (
                      <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 6.5 5 9l5-6" /></svg>
                    )}
                  </span>
                  {f.kind === "mat" && (
                    <span className={`px-1 text-[10px] leading-4 text-white ${MATERIAL_GROUPS[v.value]?.color ?? "bg-gray-400"}`}>{v.value}</span>
                  )}
                  <span className="min-w-0 flex-1 break-words">{f.kind === "mat" ? (MATERIAL_GROUPS[v.value]?.label ?? v.value) : v.value}</span>
                  <span className="text-xs text-gray-400">{v.count}</span>
                </>
              );
              return (
                <li key={v.value}>
                  {disabled ? (
                    <span className="flex items-start gap-2 text-gray-400 opacity-50" aria-disabled>{content}</span>
                  ) : (
                    <Link href={hrefFor(toggleValue(selection, f.id, v.value))} scroll={false} role="checkbox" aria-checked={v.selected}
                      className={`flex items-start gap-2 ${v.selected ? "text-rm-blue" : "text-gray-700 hover:text-rm-blue"}`}>
                      {content}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
