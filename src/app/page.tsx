import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import FicheTechniqueButton from "@/components/FicheTechniqueButton";
import HomeProductCard from "@/components/home/HomeProductCard";
import ShopSignup from "@/components/home/ShopSignup";
import HeroShowcase, { HeroPrice, HeroRotation, type HeroSlide } from "@/components/home/HeroShowcase";
import {
  BoxIcon,
  CheckIcon,
  ChevronIcon,
  MailIcon,
  PhoneIcon,
  ShieldIcon,
  btnPrimary,
  btnLight,
  container,
  h2Class,
} from "@/components/home/ui";
import { getMachines, type CatalogMachine } from "@/lib/catalog";
import { faqItems, faqVisible, formatEuro, whyItems } from "@/lib/landing";
import { preload } from "react-dom";
import { CONTACT, HERO_SLIDES, HERO_VIDEOS, PENDING } from "@/lib/site-info";
import { getLocale } from "@/i18n/server";
import { getDictionary } from "@/i18n/dictionaries";
import { localizeHref, type Locale } from "@/i18n/config";

// Page d'accueil. Les machines (noms, catégories, descriptions, prix, photos,
// liens) viennent du catalogue en base via getMachines (lecture mise en cache,
// invalidée à chaque édition de fiche en admin) : rien n'est écrit en dur.
export default async function HomePage() {
  const locale = await getLocale();
  const d = getDictionary(locale);
  const t = d.home;
  const L = (href: string) => localizeHref(href, locale);

  const machines = await getMachines(locale === "en");
  const cnc = machines.filter((m) => m.type === "cnc");
  const laser = machines.filter((m) => m.type === "laser");
  // Machine la moins chère : prix « À partir de » du hero et badge du visuel.
  const cheapest = machines
    .filter((m) => formatEuro(m.price_range, locale))
    .reduce<CatalogMachine | null>((min, m) => (!min || Number(m.price_range) < Number(min.price_range) ? m : min), null);
  const minPrice = cheapest ? formatEuro(cheapest.price_range, locale) : null;

  // Machines du cartouche du hero (ordre de HERO_SLIDES), avec leur prix en base.
  const heroSlides: HeroSlide[] = HERO_SLIDES.flatMap(({ slug, video }) => {
    const m = machines.find((x) => x.slug === slug);
    const price = m ? formatEuro(m.price_range, locale) : null;
    return m && price ? [{ video, href: L(`/products/${m.slug}`), name: m.name, category: m.category, price }] : [];
  });
  if (heroSlides.length > 0) {
    preload(HERO_VIDEOS[heroSlides[0].video as keyof typeof HERO_VIDEOS].poster, { as: "image", fetchPriority: "high" });
  }
  const priceLabels = { priceFrom: t.priceFrom, priceSuffix: t.priceSuffix, details: t.details };

  const why = whyItems(d);
  const faq = faqVisible(d) ? faqItems(d) : [];
  const founder = PENDING.founder;

  return (
    <div className="rm-home font-body text-rm-ink">
      {/* 1. Hero */}
      <section className="bg-rm-blue text-white">
        <HeroRotation slides={heroSlides}>
        <div className={`${container} pt-12 pb-20 sm:pt-[72px] sm:pb-[88px] flex flex-wrap gap-12 items-center`}>
          <div className="flex-[1_1_460px] min-w-0 flex flex-col gap-6">
            <h1 className="font-display font-bold text-[length:clamp(40px,4.6vw,64px)] leading-[1.04]">{t.hero.title}</h1>
            <p className="text-lg leading-[1.6] text-rm-on-dark max-w-[540px]">{t.hero.subtitle}</p>
            {heroSlides.length > 0 ? (
              <HeroPrice label={t.hero.priceFrom} suffix={t.priceSuffix} />
            ) : (
              minPrice && (
                <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-[15px] text-rm-on-dark">{t.hero.priceFrom}</span>
                  <span className="font-display font-bold text-[40px] leading-none">
                    {minPrice}{"\u00a0"}{t.priceSuffix}
                  </span>
                </p>
              )
            )}
            <div className="flex flex-wrap gap-3">
              <a href="#machines" className={btnLight}>
                {t.hero.ctaMachines}
              </a>
              <FicheTechniqueButton
                locale={locale}
                machines={machines.map((m) => ({ id: m.id, name: m.name, slug: m.slug }))}
                label={t.hero.ctaDatasheet}
                buttonClassName="inline-block cursor-pointer border-[1.5px] border-white/60 text-white font-semibold text-base px-[22px] py-[14px] rounded-md hover:bg-white/10 transition-colors"
              />
            </div>
            <p className="text-sm text-rm-on-dark">
              {t.hero.question}{" "}
              <a href={CONTACT.phoneHref} className="font-semibold text-white underline underline-offset-2 hover:decoration-2">
                {CONTACT.phoneDisplay}
              </a>
            </p>
          </div>

          <div className="flex-[1_1_520px] min-w-0 relative">
            {heroSlides.length > 0 ? (
              <HeroShowcase
                videos={HERO_VIDEOS}
                labels={{
                  priceFrom: t.priceFrom,
                  priceSuffix: t.priceSuffix,
                  pause: t.hero.videoPause,
                  play: t.hero.videoPlay,
                }}
              />
            ) : (
              <>
                {/* Repli si aucune machine du cartouche n'est publiée : cadre neutre + machine la moins chère. */}
                <div className="rm-grid-dark aspect-[4/3] rounded-[10px] border border-white/15" />
                {cheapest && minPrice && (
                  <Link
                    href={L(`/products/${cheapest.slug}`)}
                    className="absolute left-5 -bottom-[26px] rounded-lg bg-white px-[18px] py-3.5 text-rm-blue shadow-[0_12px_32px_rgba(0,0,0,.28)] hover:bg-rm-surface transition-colors"
                  >
                    <span className="block text-xs text-rm-muted">
                      {cheapest.name} · {cheapest.category}
                    </span>
                    <span className="block font-display font-bold text-[22px] leading-tight">
                      {t.priceFrom}{"\u00a0"}{minPrice}{"\u00a0"}{t.priceSuffix}
                    </span>
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
        </HeroRotation>
      </section>

      {/* 2. Bandeau de garanties */}
      <section className="bg-rm-surface border-b border-rm-line">
        <div className={`${container} pt-10 pb-9 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-8 gap-y-6`}>
          {t.trust.map((item, i) => {
            const Icon = [ShieldIcon, BoxIcon, PhoneIcon][i] ?? ShieldIcon;
            return (
              <div key={item.title} className="flex gap-3.5 items-start">
                <div className="flex-none size-11 rounded-lg bg-rm-blue flex items-center justify-center text-white">
                  <Icon />
                </div>
                <div>
                  <p className="font-semibold text-rm-blue">{item.title}</p>
                  <p className="mt-1 text-sm leading-normal text-rm-muted">{item.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. La gamme : CNC d'abord, laser ensuite */}
      <section id="machines" className="bg-white py-14 scroll-mt-16">
        <div className="flex flex-col gap-10">
          <RangeBlock title={t.range.cncTitle} link={{ href: L("/products/cnc"), label: t.range.cncLink }}>
            <MachineGrid items={cnc} locale={locale} labels={priceLabels} />
          </RangeBlock>
          <RangeBlock title={t.range.laserTitle} link={{ href: L("/products/laser"), label: t.range.laserLink }}>
            <MachineGrid items={laser} locale={locale} labels={priceLabels} />
          </RangeBlock>
        </div>
      </section>

      {/* 4. Comment ça se passe */}
      <section className="bg-white py-[88px]">
        <div className={container}>
          <h2 className={`${h2Class} text-rm-blue`}>{t.steps.title}</h2>
          <ol className="mt-11 grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-7">
            {t.steps.items.map((step, i) => (
              <li key={step.title} className="border-t-[3px] border-rm-blue pt-5 flex flex-col gap-2">
                <span aria-hidden="true" className="font-display font-bold text-[40px] leading-none text-rm-blue">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display font-bold text-xl text-rm-blue">{step.title}</h3>
                <p className="text-[15px] leading-[1.6] text-rm-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Pourquoi nous choisir */}
      <section className="bg-rm-surface py-[88px]">
        <div className={container}>
          <div className="max-w-[720px]">
            <h2 className={`${h2Class} text-rm-blue`}>{t.why.title}</h2>
          </div>
          <div className="mt-10 rounded-[10px] bg-rm-blue px-6 py-8 sm:px-10 sm:py-9">
            <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(340px,100%),1fr))] gap-x-10 gap-y-5">
              {why.map((item) => (
                <li key={item} className="flex gap-3 text-base leading-normal text-rm-on-dark-strong">
                  <CheckIcon size={20} strokeWidth={2.2} className="flex-none mt-0.5 text-white" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Philosophie (+ carte fondateur quand elle sera fournie) */}
      <section className="bg-rm-blue text-white py-[88px]">
        <div className={`${container} flex flex-wrap gap-12 items-center`}>
          <div className="flex-[1_1_480px] min-w-0">
            <p className="max-w-[880px] font-display font-semibold text-[length:clamp(28px,3vw,40px)] leading-[1.2] text-white">
              {t.philosophy.quote}
            </p>
            <p className="mt-5 max-w-[560px] text-[17px] leading-[1.6] text-rm-on-dark">{t.philosophy.text}</p>
            <Link
              href={L("/philosophie")}
              className="inline-block mt-5 font-semibold text-white underline underline-offset-2 hover:decoration-2"
            >
              {t.philosophy.link}
            </Link>
          </div>
          {founder && (
            <div className="flex-[1_1_380px] min-w-0 flex flex-wrap gap-6 items-center rounded-[10px] border border-white/15 bg-white/5 p-7">
              <Image
                src={founder.photo}
                alt={founder.name}
                width={120}
                height={150}
                className="flex-none w-[120px] h-[150px] rounded-lg object-cover"
              />
              <div className="flex-[1_1_200px] min-w-0">
                <p className="font-display font-bold text-[22px]">{founder.name}</p>
                <p className="mt-0.5 text-sm text-rm-on-dark">{t.philosophy.founderRole}</p>
                <p className="mt-3 text-[15px] leading-[1.6] text-rm-on-dark">{founder.bio[locale]}</p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 7. Sur mesure */}
      <section className="bg-white py-[72px]">
        <div className={container}>
          <div className="rounded-xl border border-rm-line p-6 sm:p-10 flex flex-wrap gap-6 items-center justify-between">
            <div className="flex-[1_1_520px] min-w-0">
              <h2 className="font-display font-bold text-[28px] sm:text-[32px] leading-[1.15] text-rm-blue">{t.custom.title}</h2>
              <p className="mt-2.5 text-base leading-[1.6]">{t.custom.text}</p>
            </div>
            <Link href={L("/projet")} className={btnPrimary}>
              {t.custom.cta}
            </Link>
          </div>
        </div>
      </section>

      {/* 8. FAQ (affichée à partir de FAQ_MIN_ITEMS réponses connues) */}
      {faq.length > 0 && (
        <section id="faq" className="bg-rm-surface py-[88px] scroll-mt-16">
          <div className={`${container} flex flex-wrap gap-x-16 gap-y-10`}>
            <div className="flex-[1_1_320px] min-w-0">
              <h2 className={`${h2Class} text-rm-blue`}>{t.faq.title}</h2>
              <p className="mt-3 text-base leading-[1.6]">{t.faq.text}</p>
              <Link href={L("/articles")} className="inline-block mt-2 font-semibold text-rm-blue underline underline-offset-2 hover:decoration-2">
                {t.faq.link}
              </Link>
            </div>
            <div className="flex-[2_1_560px] min-w-0 flex flex-col gap-3">
              {faq.map((item) => (
                <details key={item.q} className="rm-faq group rounded-lg border border-rm-line bg-white px-[22px]">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-semibold text-rm-blue">
                    <span>{item.q}</span>
                    <ChevronIcon size={20} strokeWidth={2} className="rm-faq-chevron flex-none transition-transform" />
                  </summary>
                  <p className="pb-5 text-[15px] leading-[1.6] text-rm-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Parlons de votre atelier */}
      <section id="contact" className="bg-rm-blue text-white py-[88px] scroll-mt-16">
        <div className={container}>
          <h2 className="font-display font-bold text-[length:clamp(34px,3.6vw,48px)] leading-[1.08]">{t.contact.title}</h2>
          <p className="mt-4 max-w-[520px] text-lg leading-[1.6] text-rm-on-dark">{t.contact.text}</p>
          <div className="mt-7">
            <Link href={L("/devis")} className={btnLight}>
              {t.contact.cta}
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap gap-x-8 gap-y-3 text-base font-semibold">
            <a href={CONTACT.phoneHref} className="flex items-center gap-2.5 text-white hover:underline underline-offset-4">
              <PhoneIcon size={20} className="text-white" />
              {CONTACT.phoneDisplay}
            </a>
            <a href={CONTACT.emailHref} className="flex items-center gap-2.5 text-white hover:underline underline-offset-4">
              <MailIcon size={20} className="text-white" />
              {CONTACT.email}
            </a>
          </div>
        </div>
      </section>

      {/* 10. Boutique : remplace la popup newsletter sur l'accueil */}
      <section className="bg-rm-surface py-14">
        <div className={`${container} flex flex-wrap gap-x-16 gap-y-7 items-end justify-between`}>
          <div className="flex-[1_1_480px] min-w-0">
            <h2 className="max-w-[640px] font-display font-bold text-[24px] sm:text-[28px] leading-[1.2] text-rm-blue">{t.shop.title}</h2>
          </div>
          <div className="flex-[1_1_380px] min-w-0 max-w-[480px]">
            <ShopSignup locale={locale} />
          </div>
        </div>
      </section>
    </div>
  );
}

// Bandeau d'une gamme (CNC ou laser) : fond bleu sur toute la largeur de l'écran,
// contenu aligné sur la grille de la page, cartes machines blanches à angles droits.
function RangeBlock({
  title,
  link,
  children,
}: {
  title: string;
  link: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className="bg-rm-blue py-12 sm:py-16">
      <div className={container}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className={`${h2Class} text-white`}>{title}</h2>
        <Link href={link.href} className="font-semibold text-white underline-offset-4 hover:underline">
          {link.label}
        </Link>
      </div>
      {children}
      </div>
    </div>
  );
}

function MachineGrid({
  items,
  locale,
  labels,
}: {
  items: CatalogMachine[];
  locale: Locale;
  labels: { priceFrom: string; priceSuffix: string; details: string };
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-6">
      {items.map((m) => (
        <HomeProductCard key={m.id} m={m} locale={locale} labels={labels} />
      ))}
    </div>
  );
}

