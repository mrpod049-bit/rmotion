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

// Carte machine de l'accueil : entièrement cliquable vers la fiche produit.
export default function HomeProductCard({
  m,
  locale,
  labels,
}: {
  m: CatalogMachine;
  locale: Locale;
  labels: { priceFrom: string; priceSuffix: string; details: string };
}) {
  const price = formatEuro(m.price_range, locale);
  const image = m.images?.find(Boolean);
  return (
    <Link
      href={localizeHref(`/products/${m.slug}`, locale)}
      className="group flex flex-col overflow-hidden rounded-[10px] border border-rm-line bg-white transition-shadow hover:shadow-[0_10px_28px_rgba(11,37,69,.12)] hover:border-[#C5D0DC]"
    >
      <div className="relative h-[200px] bg-white border-b border-[#EEF2F6] flex items-center justify-center">
        {image ? (
          <div className="relative w-[86%]" style={{ height: `${IMG_SCALE[m.slug] ?? 88}%` }}>
            <Image
              src={image}
              alt={`${m.name} (${m.category})`}
              fill
              sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 360px"
              className="object-contain"
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-[22px] pt-5 pb-[22px]">
        <span className="text-xs font-semibold uppercase tracking-[.1em] text-rm-accent">{m.category}</span>
        <h3 className="font-display font-bold text-[22px] leading-tight text-rm-navy">{m.name}</h3>
        {m.tagline && <p className="text-[15px] leading-normal text-rm-muted">{m.tagline}</p>}
        <div className="mt-auto pt-3.5 flex items-baseline justify-between gap-3 border-t border-[#EEF2F6]">
          {price ? (
            <span className="text-[13px] text-rm-muted">
              {labels.priceFrom}{"\u00a0"}
              <b className="font-display font-bold text-[22px] text-rm-navy">{price}</b>{"\u00a0"}{labels.priceSuffix}
            </span>
          ) : (
            <span />
          )}
          <span className="text-sm font-semibold text-rm-navy group-hover:text-rm-accent transition-colors">
            {labels.details}
          </span>
        </div>
      </div>
    </Link>
  );
}
