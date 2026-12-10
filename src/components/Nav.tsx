"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { localeFromPathname, localizeHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { groupByCategory } from "@/lib/group";
import { CONTACT } from "@/lib/site-info";

type NavProduct = { slug: string; name: string; type: string; category: string };

export default function Nav({ products = [] }: { products?: NavProduct[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  // Hauteur max du menu mobile : de sous l'en-tête jusqu'en bas de l'écran, mesurée
  // à l'ouverture (la barre utilitaire au-dessus décale l'en-tête quand on est en haut de page).
  const headerRef = useRef<HTMLElement>(null);
  const [menuTop, setMenuTop] = useState(80);
  const locale = localeFromPathname(path);
  const d = getDictionary(locale);
  const t = d.nav;
  const L = (href: string) => localizeHref(href, locale);
  const close = () => setOpen(false);
  const toggleMenu = () => {
    if (!open && headerRef.current) setMenuTop(Math.round(headerRef.current.getBoundingClientRect().bottom));
    setOpen(!open);
  };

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

  // Onglets calqués sur l'en-tête du site en ligne : pleine hauteur, répartis sur
  // toute la largeur, texte gris 1.2rem (1.4rem en 2xl). Survol et page courante :
  // fond bleu du logo, texte blanc. Nos libellés étant plus longs, le texte passe
  // à 1.05rem entre 1280 et 1439 px pour que tout tienne sans débordement.
  const tabClass = (isActive: boolean) =>
    `flex-1 text-[1.05rem] min-[1440px]:text-[1.2rem] 2xl:text-[1.4rem] px-3 flex items-center justify-center gap-1.5 text-center whitespace-nowrap transition-colors ${
      isActive ? "bg-rm-blue text-white" : "text-gray-500 hover:bg-rm-blue hover:text-white"
    }`;

  const soonBadge = <span className="text-xs">{t.soon}</span>;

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
    <div className="flex items-center text-base min-[1440px]:text-[1.1rem]">
      <Link
        href={frHref}
        hrefLang="fr"
        lang="fr"
        aria-current={locale === "fr" ? "true" : undefined}
        className={`px-2 py-1 transition-colors ${
          locale === "fr" ? "text-rm-blue" : "text-gray-500 hover:text-rm-blue"
        }`}
      >
        FR
      </Link>
      <span className="text-gray-300" aria-hidden="true">|</span>
      <Link
        href={enHref}
        hrefLang="en"
        lang="en"
        aria-current={locale === "en" ? "true" : undefined}
        className={`px-2 py-1 transition-colors ${
          locale === "en" ? "text-rm-blue" : "text-gray-500 hover:text-rm-blue"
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
        <div className="max-w-screen-2xl mx-auto pl-4 pr-4 xl:pr-8 py-[9px] flex flex-wrap gap-x-6 gap-y-1.5 justify-between items-center">
          <span>{t.topBar}</span>
          <a href={CONTACT.phoneHref} className="font-normal text-white hover:underline underline-offset-4 transition-colors">
            {CONTACT.phoneDisplay}
          </a>
        </div>
      </div>

      <header ref={headerRef} className="sticky top-0 z-50 bg-white border-b border-gray-200 font-body">
        <div className="max-w-screen-2xl mx-auto pl-4 pr-4 xl:pr-8 h-20 xl:h-24 flex items-stretch justify-between gap-2 xl:gap-0">
          <Link href={L("/")} className="flex items-center shrink-0" onClick={close}>
            <Image
              src="/logo.png"
              alt="Rmotion"
              height={80}
              width={386}
              className="h-8 min-[360px]:h-9 min-[400px]:h-10 sm:h-16 xl:max-[1440px]:h-12 w-auto object-contain"
              priority
              quality={100}
            />
          </Link>

          {/* Navigation desktop, étalée sur tout l'espace entre le logo et le bord (comme le site en ligne) */}
          <nav aria-label={t.mainNav} className="hidden xl:flex flex-1 items-stretch xl:ml-10 xl:max-[1440px]:ml-6">
            {/* Nos produits : onglet cliquable (→ /products) + menu déroulant au survol / focus clavier */}
            <div className="flex-1 relative group flex">
              <Link
                href={productsHref}
                className={`${tabClass(active(productsHref))} group-hover:bg-rm-blue group-hover:text-white group-focus-within:bg-rm-blue group-focus-within:text-white`}
                aria-haspopup="true"
              >
                {t.products}
              </Link>
              <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 absolute left-0 top-full z-50 w-[34rem] max-w-[90vw] bg-white border border-gray-200 shadow-xl p-6 grid grid-cols-2 gap-x-8 gap-y-2 text-left">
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

            {otherLinks.map((l) => (
              <Link key={l.href} href={l.href} className={tabClass(active(l.href))}>
                {l.label}
                {l.soon && soonBadge}
              </Link>
            ))}
            <Link
              href={L("/devis")}
              className="flex items-center px-6 bg-rm-blue text-white text-[1.05rem] min-[1440px]:text-[1.2rem] 2xl:text-[1.4rem] whitespace-nowrap hover:bg-rm-blue/85 transition-colors"
            >
              {t.quote}
            </Link>
            <div className="flex items-center px-5 border-l border-gray-200">{langSwitch}</div>
          </nav>

          {/* Bascule de langue + burger (mobile et tablette) */}
          <div className="xl:hidden flex items-center gap-1">
            {langSwitch}
            <button
              type="button"
              onClick={toggleMenu}
              aria-label={open ? t.closeMenu : t.openMenu}
              aria-expanded={open}
              aria-controls="menu-mobile"
              className="flex items-center px-2 text-rm-blue"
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
            className="xl:hidden border-t border-gray-200 bg-white overflow-y-auto overscroll-contain"
            style={{ maxHeight: `calc(100dvh - ${menuTop}px)` }}
          >
            <Link
              href={productsHref}
              onClick={close}
              className={`block px-6 py-4 text-sm border-b border-gray-100 ${
                active(productsHref) ? "bg-rm-blue text-white" : "text-gray-700"
              }`}
            >
              {t.products}
            </Link>
            {/* Sous-menu machines : pages catégorie (Laser / CNC) + sous-catégories
                existantes avec leurs machines. */}
            <div className="bg-gray-50 border-b border-gray-100">
              {[
                { label: d.machines.laserGroup, href: "/products/laser", groups: laserGroups },
                { label: d.machines.cncGroup, href: "/products/cnc", groups: cncGroups },
              ].map((grp) => (
                <div key={grp.href}>
                  <Link href={L(grp.href)} onClick={close} className="block pl-10 pr-6 py-3 text-sm text-gray-800">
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
                          className="block pl-16 pr-6 py-2 text-sm text-gray-500"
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
                className={`flex items-center gap-1.5 px-6 py-4 text-sm border-b border-gray-100 ${
                  active(l.href) ? "bg-rm-blue text-white" : "text-gray-700"
                }`}
              >
                {l.label}
                {l.soon && soonBadge}
              </Link>
            ))}
            <Link
              href={L("/devis")}
              onClick={close}
              className="block px-6 py-4 text-sm text-center bg-rm-blue text-white"
            >
              {t.quote}
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
