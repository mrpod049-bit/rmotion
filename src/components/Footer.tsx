import Link from "next/link";
import Image from "next/image";
import { getLocale } from "@/i18n/server";
import { getDictionary } from "@/i18n/dictionaries";
import { localizeHref } from "@/i18n/config";
import { CONTACT, PENDING } from "@/lib/site-info";
import { faqVisible } from "@/lib/landing";
import CookieSettingsLink from "@/components/CookieSettingsLink";

export default async function Footer() {
  const locale = await getLocale();
  const d = getDictionary(locale);
  const t = d.footer;
  const L = (href: string) => localizeHref(href, locale);
  const linkClass = "text-rm-on-dark hover:text-white transition-colors w-fit";

  const columns = [
    {
      heading: t.machinesHeading,
      links: [
        { href: L("/products/laser"), label: t.laser },
        { href: L("/products/cnc"), label: t.cnc },
        { href: L("/projet"), label: t.custom },
        { href: L("/outils"), label: t.tooling },
      ],
    },
    {
      heading: t.resourcesHeading,
      links: [
        { href: L("/articles"), label: t.guides },
        { href: L("/philosophie"), label: t.philosophy },
        // Lien vers la FAQ de l'accueil, seulement quand elle est affichée.
        ...(faqVisible(d) ? [{ href: `${L("/")}#faq`, label: t.faq }] : []),
      ],
    },
  ];

  return (
    <footer className="site-footer bg-rm-blue text-rm-on-dark text-sm font-body mt-16 sm:mt-24">
      <div className="max-w-[1200px] mx-auto px-6 pt-14 pb-9 flex flex-wrap gap-x-16 gap-y-8 justify-between">
        {/* Marque */}
        <div className="flex-[1_1_260px] min-w-0">
          <Link href={L("/")} className="inline-block">
            <Image src="/logo-blanc.svg" alt="Rmotion" width={652} height={144} className="h-9 w-auto" />
          </Link>
          <p className="mt-4 leading-relaxed max-w-[280px]">{t.tagline}</p>
          {PENDING.workshopAddress && <p className="mt-2.5 leading-relaxed">{PENDING.workshopAddress}</p>}
        </div>

        {columns.map((col) => (
          <div key={col.heading} className="flex flex-col gap-2.5">
            <p className="font-normal text-white">{col.heading}</p>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} className={linkClass}>
                {l.label}
              </Link>
            ))}
          </div>
        ))}

        <div className="flex flex-col gap-2.5">
          <p className="font-normal text-white">{t.contactHeading}</p>
          <a href={CONTACT.phoneHref} className={linkClass}>{CONTACT.phoneDisplay}</a>
          <a href={CONTACT.emailHref} className={linkClass}>{CONTACT.email}</a>
          <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>Instagram</a>
          <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>LinkedIn</a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-wrap gap-x-6 gap-y-2 justify-between text-[13px]">
          <span>© {new Date().getFullYear()} Rmotion</span>
          <span className="flex flex-wrap gap-x-2">
            <Link href={L("/cgu")} className={linkClass}>{t.cgu}</Link>
            <span aria-hidden="true">·</span>
            <Link href={L("/confidentialite")} className={linkClass}>{t.privacy}</Link>
            <span aria-hidden="true">·</span>
            <Link href={L("/mentions-legales")} className={linkClass}>{t.legal}</Link>
            <span aria-hidden="true">·</span>
            <CookieSettingsLink label={t.cookies} className={`${linkClass} cursor-pointer`} />
          </span>
        </div>
      </div>
    </footer>
  );
}
