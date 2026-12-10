import Link from "next/link";
import HomeProductCard from "@/components/home/HomeProductCard";
import { container, h2Class, btnPrimary, btnOutline } from "@/components/home/ui";
import { localizeHref, type Locale } from "@/i18n/config";
import type { CatalogMachine } from "@/lib/catalog";

export type CardLabels = { priceFrom: string; priceSuffix: string; details: string };

// Corps d'une page catégorie (laser ou CNC) : titre, intro, grille de produits,
// et bloc d'aide. Réutilisé par /products/laser et /products/cnc. Même charte
// que l'accueil : graisse normale, titres bleu du logo, mêmes cartes machines.
export default function CategoryCatalog({
  locale,
  items,
  labels,
  content,
  help,
}: {
  locale: Locale;
  items: CatalogMachine[];
  labels: CardLabels;
  content: { title: string; subtitle: string; intro: readonly string[] };
  help: { title: string; text: string; project: string; quote: string };
}) {
  const L = (href: string) => localizeHref(href, locale);
  return (
    <div className={`${container} py-16`}>
      <h1 className={`${h2Class} text-rm-blue mb-3`}>{content.title}</h1>
      <p className="text-lg text-rm-muted mb-6">{content.subtitle}</p>
      <div className="max-w-3xl space-y-4 text-rm-ink leading-relaxed mb-14">
        {content.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <MachineCards items={items} locale={locale} labels={labels} className="mb-16" />

      <CatalogHelp help={help} L={L} />
    </div>
  );
}

// Grille de cartes machines identique à celle de l'accueil.
export function MachineCards({
  items,
  locale,
  labels,
  className = "",
  priorityFirst = true,
}: {
  items: CatalogMachine[];
  locale: Locale;
  labels: CardLabels;
  className?: string;
  priorityFirst?: boolean;
}) {
  return (
    <div className={`grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-6 ${className}`}>
      {items.map((m, i) => (
        <HomeProductCard key={m.id} m={m} locale={locale} labels={labels} priority={priorityFirst && i === 0} />
      ))}
    </div>
  );
}

// Bloc « Besoin d'aide pour choisir ? » en bas des pages catalogue.
export function CatalogHelp({
  help,
  L,
}: {
  help: { title: string; text: string; project: string; quote: string };
  L: (href: string) => string;
}) {
  return (
    <section className="border-t border-rm-line pt-10">
      <h2 className="font-display font-normal text-[28px] leading-[1.15] text-rm-blue mb-3">{help.title}</h2>
      <p className="text-rm-ink max-w-2xl mb-6 leading-relaxed">{help.text}</p>
      <div className="flex flex-wrap gap-3">
        <Link href={L("/projet")} className={btnOutline}>
          {help.project}
        </Link>
        <Link href={L("/devis")} className={btnPrimary}>
          {help.quote}
        </Link>
      </div>
    </section>
  );
}
