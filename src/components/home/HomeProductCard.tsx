import Link from "next/link";
import Image from "next/image";
import { localizeHref, type Locale } from "@/i18n/config";
import type { CatalogMachine } from "@/lib/catalog";
import { formatEuro } from "@/lib/landing";

// Taille de la photo dans sa zone (% de la hauteur), pour équilibrer les visuels
// détourés très larges ou très hauts. Défaut : 88.
const IMG_SCALE: Record<string, number> = {
  "bcl-series": 74,
  "ol-series": 74,
  "scs-series": 72,
};

// Carte machine de l'accueil (carré blanc à angles droits, ombre légère sur les côtés
// et le bas, textes sans gras) : entièrement cliquable vers la fiche produit.
export default function HomeProductCard({
  m,
  locale,
  labels,
  priority = false,
}: {
  m: CatalogMachine;
  locale: Locale;
  labels: { priceFrom: string; priceSuffix: string; details: string };
  priority?: boolean;
}) {
  const price = formatEuro(m.price_range, locale);
  const image = m.images?.find(Boolean);
  return (
    <Link
      href={localizeHref(`/products/${m.slug}`, locale)}
      className="group flex flex-col bg-white shadow-rm-card"
    >
      <div className="relative h-[200px] bg-white border-b border-rm-line flex items-center justify-center">
        {image ? (
          <div className="relative w-[86%]" style={{ height: `${IMG_SCALE[m.slug] ?? 88}%` }}>
            <Image
              src={image}
              alt={`${m.name} (${m.category})`}
              fill
              priority={priority}
              sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 360px"
              className="object-contain"
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-[22px] pt-5 pb-[22px]">
        <span className="text-xs font-normal uppercase tracking-[.1em] text-rm-blue">{m.category}</span>
        <h3 className="font-display font-normal text-[22px] leading-tight text-rm-blue underline-offset-4 group-hover:underline">{m.name}</h3>
        {m.tagline && <p className="text-[15px] leading-normal text-rm-muted">{m.tagline}</p>}
        <div className="mt-auto pt-3.5 flex items-baseline justify-between gap-3 border-t border-rm-line">
          {price ? (
            <span className="text-[13px] text-rm-muted">
              {labels.priceFrom}{"\u00a0"}
              <span className="font-display font-normal text-[22px] text-rm-blue">{price}</span>{"\u00a0"}{labels.priceSuffix}
            </span>
          ) : (
            <span />
          )}
          <span className="text-sm font-normal text-rm-blue group-hover:underline underline-offset-4 transition-colors">
            {labels.details}
          </span>
        </div>
      </div>
    </Link>
  );
}
