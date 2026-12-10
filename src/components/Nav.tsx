"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { localeFromPathname, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { groupByCategory } from "@/lib/group";
import { CONTACT } from "@/lib/site-info";

type NavProduct = { slug: string; name: string; type: string; category: string };

export default function Nav({ products = [] }: { products?: NavProduct[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const locale = localeFromPathname(path);
  const d = getDictionary(locale);
  const t = d.nav;
  const L = (href: string) => localizeHref(href, locale);
  const close = () => setOpen(false);

  const productsHref = L("/products");
  const otherLinks = [
    { href: L("/projet"), label: t.project },
    { href: L("/outils"), label: t.shop, soon: true },
    { href: L("/articles"), label: t.docs },
    { href: L("/philosophie"), label: t.philosophy },
  ];
  const active = (href: string) => path.startsWith(href);

  const laserGroups = groupByCategory(products.filter((p) => p.type === "laser"));
  const cncGroups = groupByCategory(products.filter((p) => p.type === "cnc"));

  // Onglets pleine hauteur : au survol, fond bleu du logo et texte blanc (comme le
  // site en ligne). L'onglet de la page courante reste souligné.
  const linkClass = (isActive: boolean) =>
    `h-full flex items-center gap-1.5 px-4 whitespace-nowrap text-rm-blue transition-colors hover:bg-rm-blue hover:text-white decoration-2 underline-offset-8 ${
      isActive ? "underline" : ""
    }`;

  const soonBadge = <span className="text-[11px] font-normal opacity-80">{t.soon}</span>;

  // Colonne du menu déroulant : lien vers la page catégorie (Laser / CNC),
  // puis chaque sous-catégorie existante (Gravure laser fibre, Centres
  // d'usinage, …) avec ses machines listées dessous.
  const dropdownColumn = (label: string, href: string, groups: { category: string; items: NavProduct[] }[]) => (
    <div>
      <Link href={href} className="block text-[0.95rem] font-normal text-rm-blue hover:underline underline-offset-4 mb-3">
        {label}
      </Link>
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.category}>
            <div className="text-xs font-normal uppercase tracking-wide text-black mb-1.5">{g.category}</div>
            <ul className="space-y-1.5">
              {g.items.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={L(`/products/${p.slug}`)}
                    className="block text-sm text-rm-ink hover:underline underline-offset-4 transition-colors"
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );

  // Sélecteur de langue : liens vers la même page dans chaque locale.
  const frHref = locale === "en" ? path.replace(/^\/en/, "") || "/" : path;
  const enHref = locale === "en" ? path : path === "/" ? "/en" : `/en${path}`;

  // Bascule FR | EN réutilisée en desktop et mobile.
  const langSwitch = (
    <div className="flex items-center text-[13px]">
      <Link
        href={frHref}
        hrefLang="fr"
        lang="fr"
        aria-current={locale === "fr" ? "true" : undefined}
        className={`px-1.5 py-1 transition-colors ${
          locale === "fr" ? "font-normal text-rm-blue" : "text-rm-muted hover:underline underline-offset-4"
        }`}
      >
        FR
      </Link>
      <span className="text-rm-muted" aria-hidden="true">|</span>
      <Link
        href={enHref}
        hrefLang="en"
        lang="en"
        aria-current={locale === "en" ? "true" : undefined}
        className={`px-1.5 py-1 transition-colors ${
          locale === "en" ? "font-normal text-rm-blue" : "text-rm-muted hover:underline underline-offset-4"
        }`}
      >
        EN
      </Link>
    </div>
  );

  return (
    <>
      {/* Barre utilitaire (défile avec la page ; seul le header reste collé en haut) */}
      <div className="bg-rm-blue text-rm-on-dark text-[13px] font-body">
        <div className="max-w-[1200px] mx-auto px-6 py-[9px] flex flex-wrap gap-x-6 gap-y-1.5 justify-between items-center">
          <span>{t.topBar}</span>
          <a href={CONTACT.phoneHref} className="font-normal text-white hover:underline underline-offset-4 transition-colors">
            {CONTACT.phoneDisplay}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-white border-b border-rm-line font-body">
        <div className="max-w-[1200px] mx-auto px-6 py-3 xl:py-0 xl:h-[76px] flex items-center xl:items-stretch justify-between gap-4 xl:gap-8">
          <Link href={L("/")} className="flex items-center shrink-0" onClick={close}>
            <Image
              src="/logo.png"
              alt="Rmotion"
              height={80}
              width={386}
              className="h-9 sm:h-10 w-auto object-contain"
              priority
              quality={100}
            />
          </Link>

          {/* Navigation desktop */}
          <nav aria-label={t.mainNav} className="hidden xl:flex items-stretch text-[15px] font-normal">
            {/* Machines : lien (→ /products) + menu déroulant au survol / focus clavier */}
            <div className="relative group flex">
              <Link
                href={productsHref}
                className={`${linkClass(active(productsHref))} group-hover:bg-rm-blue group-hover:text-white group-focus-within:bg-rm-blue group-focus-within:text-white`}
                aria-haspopup="true"
              >
                {t.products}
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </Link>
              <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute left-0 top-full z-50 pt-3">
                <div className="w-[34rem] max-w-[90vw] bg-white border border-rm-line shadow-xl rounded-[10px] p-6 grid grid-cols-2 gap-x-8 gap-y-2 text-left">
                  <Link
                    href={productsHref}
                    className="col-span-2 pb-2 mb-1 border-b border-rm-line text-sm font-normal text-rm-blue hover:underline underline-offset-4"
                  >
                    {t.allMachines}
                  </Link>
                  {dropdownColumn(d.machines.laserGroup, L("/products/laser"), laserGroups)}
                  {dropdownColumn(d.machines.cncGroup, L("/products/cnc"), cncGroups)}
                </div>
              </div>
            </div>

            {otherLinks.map((l) => (
              <Link key={l.href} href={l.href} className={linkClass(active(l.href))}>
                {l.label}
                {l.soon && soonBadge}
              </Link>
            ))}
          </nav>

          <div className="hidden xl:flex items-stretch gap-[18px]">
            {langSwitch}
            <Link
              href={L("/devis")}
              className="flex items-center bg-rm-blue hover:bg-rm-blue/85 text-white font-normal text-[15px] px-6 whitespace-nowrap transition-colors"
            >
              {t.quote}
            </Link>
          </div>

          {/* Bascule de langue + burger (mobile et tablette) */}
          <div className="xl:hidden flex items-center gap-2">
            {langSwitch}
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? t.closeMenu : t.openMenu}
              aria-expanded={open}
              aria-controls="menu-mobile"
              className="flex items-center p-2 -mr-2 text-rm-blue"
            >
              <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {open ? (
                  <>
                    <line x1="6" y1="6" x2="18" y2="18" />
                    <line x1="6" y1="18" x2="18" y2="6" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Menu mobile */}
        {open && (
          <nav
            id="menu-mobile"
            aria-label={t.mainNav}
            className="xl:hidden border-t border-rm-line bg-white max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <Link
              href={productsHref}
              onClick={close}
              className={`block px-6 py-4 text-[15px] font-normal border-b border-rm-line ${
                active(productsHref) ? "text-rm-blue underline decoration-2 underline-offset-4" : "text-rm-blue"
              }`}
            >
              {t.products}
            </Link>
            {/* Sous-menu machines : pages catégorie (Laser / CNC) + sous-catégories
                existantes avec leurs machines. */}
            <div className="bg-rm-surface border-b border-rm-line">
              {[
                { label: d.machines.laserGroup, href: "/products/laser", groups: laserGroups },
                { label: d.machines.cncGroup, href: "/products/cnc", groups: cncGroups },
              ].map((grp) => (
                <div key={grp.href}>
                  <Link href={L(grp.href)} onClick={close} className="block pl-10 pr-6 py-3 text-sm font-normal text-rm-blue">
                    {grp.label}
                  </Link>
                  {grp.groups.map((g) => (
                    <div key={g.category}>
                      <div className="pl-14 pr-6 pt-2 pb-1 text-xs font-normal uppercase tracking-wide text-black">
                        {g.category}
                      </div>
                      {g.items.map((p) => (
                        <Link
                          key={p.slug}
                          href={L(`/products/${p.slug}`)}
                          onClick={close}
                          className="block pl-16 pr-6 py-2 text-sm text-rm-ink"
                        >
                          {p.name}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {otherLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={close}
                className={`flex items-center gap-1.5 px-6 py-4 text-[15px] font-normal border-b border-rm-line ${
                  active(l.href) ? "text-rm-blue underline decoration-2 underline-offset-4" : "text-rm-blue"
                }`}
              >
                {l.label}
                {l.soon && soonBadge}
              </Link>
            ))}
            <div className="p-4">
              <Link
                href={L("/devis")}
                onClick={close}
                className="block text-center bg-rm-blue hover:bg-rm-blue/85 text-white font-normal text-base px-6 py-[15px] rounded-md transition-colors"
              >
                {t.quote}
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
