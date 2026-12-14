import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  getCategories, getCategoryCatalog, getCategoryProductCounts, searchPublishedProducts,
} from "@/lib/shop/catalog";
import {
  filterByText, filterCatalog, parseSelection, selectionParams, selectionSize,
  type Facet, type Selection,
} from "@/lib/shop/facets";
import { eur } from "@/lib/shop/core";
import { getCurrentUser } from "@/lib/shop/auth";
import { netPrice } from "@/lib/shop/pricing";
import FilterBar from "./FilterBar";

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

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 grid gap-8 md:grid-cols-[220px_1fr]">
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
            {current && facets.length > 0 && <FilterBar key={`${current.slug}|${q ?? ""}`} facets={facets} cat={current.slug} q={q} />}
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
