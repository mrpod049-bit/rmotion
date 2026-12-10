import Link from "next/link";
import type { Metadata } from "next";
import { CatalogHelp, MachineCards } from "@/components/CategoryCatalog";
import { container, h2Class } from "@/components/home/ui";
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
    <div className={`${container} py-16`}>
      <h1 className={`${h2Class} text-rm-blue mb-3`}>{t.machines.title}</h1>
      <p className="text-lg text-rm-muted mb-6">{t.machines.subtitle}</p>
      <div className="max-w-3xl space-y-4 text-rm-ink leading-relaxed mb-14">
        {t.machines.intro.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {[
        { label: t.machines.laserGroup, href: "/products/laser", items: laser },
        { label: t.machines.cncGroup, href: "/products/cnc", items: cnc },
      ].map((group, gi) => (
        <section key={group.label} className="mb-16">
          <Link href={L(group.href)} className="group inline-flex items-baseline gap-2 border-b border-rm-line pb-3 mb-8 w-full">
            <h2 className="font-display font-normal text-[28px] leading-[1.15] text-rm-blue underline-offset-4 group-hover:underline">{group.label}</h2>
            <span className="text-rm-blue">→</span>
          </Link>
          {/* Sous-catégories existantes (Gravure laser fibre, Centres d'usinage, …) */}
          <div className="space-y-12">
            {groupByCategory(group.items).map((sub, si) => (
              <div key={sub.category}>
                <h3 className="text-sm font-normal uppercase tracking-wide text-black mb-5">{sub.category}</h3>
                <MachineCards
                  items={sub.items}
                  locale={locale}
                  labels={{ priceFrom: t.home.priceFrom, priceSuffix: t.home.priceSuffix, details: t.home.details }}
                  priorityFirst={gi === 0 && si === 0}
                />
              </div>
            ))}
          </div>
        </section>
      ))}

      <CatalogHelp
        help={{
          title: t.machines.helpTitle,
          text: t.machines.helpText,
          project: t.machines.helpProject,
          quote: t.machines.helpQuote,
        }}
        L={L}
      />
    </div>
  );
}
