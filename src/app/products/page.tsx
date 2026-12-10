import Link from "next/link";
import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import { getMachines } from "@/lib/catalog";
import { groupByCategory } from "@/lib/group";
import { getT } from "@/i18n/server";
import { localizeHref } from "@/i18n/config";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getT();
  return {
    title: t.machines.metaTitle,
    description: t.machines.metaDesc,
    alternates: {
      canonical: localizeHref("/products", locale),
      languages: { fr: "/products", en: "/en/products", "x-default": "/products" },
    },
  };
}

export default async function MachinesPage() {
  const { locale, t } = await getT();
  const machines = await getMachines(locale === "en");
  const L = (href: string) => localizeHref(href, locale);
  const laser = machines.filter((m) => m.type === "laser");
  const cnc = machines.filter((m) => m.type === "cnc");

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-semibold mb-2">{t.machines.title}</h1>
      <p className="text-gray-500 mb-6">{t.machines.subtitle}</p>
      <div className="max-w-3xl space-y-4 text-gray-600 leading-relaxed mb-14">
        {t.machines.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {[
        { label: t.machines.laserGroup, href: "/products/laser", items: laser },
        { label: t.machines.cncGroup, href: "/products/cnc", items: cnc },
      ].map((group, gi) => (
        <section key={group.label} className="mb-16">
          <Link href={L(group.href)} className="group inline-flex items-baseline gap-2 border-b border-gray-200 pb-3 mb-8 w-full">
            <h2 className="text-lg font-medium group-hover:underline">{group.label}</h2>
            <span className="text-sm text-gray-400 group-hover:text-gray-700">→</span>
          </Link>
          {/* Sous-catégories existantes (Gravure laser fibre, Centres d'usinage, …) */}
          <div className="space-y-12">
            {groupByCategory(group.items).map((sub, si) => (
              <div key={sub.category}>
                <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500 mb-5">{sub.category}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sub.items.map((m, mi) => (
                    <ProductCard
                      key={m.id}
                      m={m}
                      locale={locale}
                      priceFromLabel={t.machine.priceFrom}
                      priority={gi === 0 && si === 0 && mi === 0}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="border-t border-gray-200 pt-10">
        <h2 className="text-lg font-semibold mb-2">{t.machines.helpTitle}</h2>
        <p className="text-gray-600 max-w-2xl mb-5 leading-relaxed">{t.machines.helpText}</p>
        <div className="flex flex-wrap gap-3">
          <Link href={L("/projet")} className="inline-block border border-gray-300 px-5 py-2.5 rounded hover:border-gray-500 transition-colors">
            {t.machines.helpProject}
          </Link>
          <Link href={L("/devis")} className="inline-block bg-rm-blue text-white px-5 py-2.5 rounded hover:bg-rm-blue/85 transition-colors">
            {t.machines.helpQuote}
          </Link>
        </div>
      </section>
    </div>
  );
}
