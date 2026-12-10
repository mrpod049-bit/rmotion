"use client";

import Link from "next/link";
import {
  createContext,
  use,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { PauseIcon, PlayIcon } from "./ui";
import { HERO_MIN_SLIDE_SECONDS } from "@/lib/site-info";

export type HeroSlide = { video: string; href: string; name: string; category: string; price: string };

// État partagé du hero : la machine affichée pilote à la fois la vidéo, le cartouche
// et le prix sous le titre (colonne texte).
type Rotation = { slides: HeroSlide[]; step: number; setStep: Dispatch<SetStateAction<number>> };
const RotationContext = createContext<Rotation | null>(null);

export function HeroRotation({ slides, children }: { slides: HeroSlide[]; children: ReactNode }) {
  const [step, setStep] = useState(0); // lectures terminées ; machine affichée = step % slides.length
  return <RotationContext value={{ slides, step, setStep }}>{children}</RotationContext>;
}

function useRotation(): Rotation {
  const rotation = use(RotationContext);
  if (!rotation) throw new Error("HeroShowcase / HeroPrice doivent être dans <HeroRotation>.");
  return rotation;
}

// Prix « À partir de … HT » sous le titre, synchronisé avec la machine affichée.
export function HeroPrice({ label, suffix }: { label: string; suffix: string }) {
  const { slides, step } = useRotation();
  const slide = slides[step % slides.length];
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className="text-[15px] text-rm-on-dark">{label}</span>
      <span
        key={step}
        className="font-display font-normal text-[40px] leading-none motion-safe:animate-[rm-fade-in_.4s_ease-out]"
      >
        {slide.price}
        {"\u00a0"}
        {suffix}
      </span>
    </p>
  );
}

type Props = {
  videos: Record<string, { src: string; poster: string }>;
  labels: { priceFrom: string; priceSuffix: string; pause: string; play: string };
};

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

// Visuel du hero : vidéo de démonstration + cartouche (machine et prix) qui passent
// d'une machine à l'autre à la fin de chaque lecture. Lecture coupée si l'utilisateur
// préfère réduire les animations (bouton lecture disponible) ou si le hero sort de l'écran.
export default function HeroShowcase({ videos, labels }: Props) {
  const { slides, step, setStep } = useRotation();
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
  const [choice, setChoice] = useState<boolean | null>(null); // choix explicite via le bouton
  const [inView, setInView] = useState(true);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const startedStep = useRef(-1);
  const playsOfSlide = useRef(0);

  const playing = choice ?? !reducedMotion;
  const slide = slides[step % slides.length];
  const videoKeys = [...new Set(slides.map((s) => s.video))];

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const active = slides[step % slides.length].video;
    for (const [key, video] of Object.entries(videoRefs.current)) {
      if (!video) continue;
      if (key !== active) {
        video.pause();
        continue;
      }
      // Nouvelle machine : sa vidéo repart du début.
      if (startedStep.current !== step) {
        if (step > 0) video.currentTime = 0;
        startedStep.current = step;
      }
      if (playing && inView) {
        video.play().catch((err: unknown) => {
          // Lecture automatique refusée (mode économie d'énergie…) : on affiche le bouton lecture.
          if (err instanceof DOMException && err.name === "NotAllowedError") setChoice(false);
        });
      } else {
        video.pause();
      }
    }
  }, [step, playing, inView, slides]);

  return (
    <>
      <div
        ref={frameRef}
        className="relative aspect-[4/3] rounded-[10px] border border-white/15 overflow-hidden bg-rm-blue"
      >
        {videoKeys.map((key, i) => (
          <video
            key={key}
            ref={(el) => {
              videoRefs.current[key] = el;
            }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              key === slide.video ? "opacity-100" : "opacity-0"
            }`}
            src={videos[key].src}
            poster={videos[key].poster}
            muted
            playsInline
            preload={i === 0 ? "auto" : "metadata"}
            aria-hidden="true"
            tabIndex={-1}
            onEnded={(e) => {
              if (key !== slide.video) return;
              // Clip court : on le rejoue jusqu'à atteindre la durée minimale d'affichage.
              const video = e.currentTarget;
              playsOfSlide.current += 1;
              if (playsOfSlide.current * video.duration < HERO_MIN_SLIDE_SECONDS) {
                video.currentTime = 0;
                video.play().catch(() => {});
                return;
              }
              playsOfSlide.current = 0;
              setStep((s) => s + 1);
            }}
          />
        ))}
        {/* Ombrage du quart supérieur (fond marine dégradé vers la transparence). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/4 bg-linear-to-b from-rm-blue/75 to-transparent"
        />
        <button
          type="button"
          onClick={() => setChoice(!playing)}
          aria-label={playing ? labels.pause : labels.play}
          className="absolute right-3 top-3 flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white transition-colors hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {playing ? <PauseIcon size={18} strokeWidth={2.4} /> : <PlayIcon size={16} strokeWidth={2.2} />}
        </button>
      </div>
      <Link
        href={slide.href}
        className="absolute left-5 -bottom-[26px] min-w-[240px] rounded-lg bg-white px-[18px] py-3.5 text-rm-blue shadow-[0_12px_32px_rgba(0,0,0,.28)] hover:bg-rm-surface transition-colors"
      >
        <span key={step} className="block motion-safe:animate-[rm-fade-in_.4s_ease-out]">
          <span className="block text-xs text-rm-muted">
            {slide.name} · {slide.category}
          </span>
          <span className="block font-display font-normal text-[22px] leading-tight">
            {labels.priceFrom}
            {" "}
            {slide.price}
            {" "}
            {labels.priceSuffix}
          </span>
        </span>
      </Link>
    </>
  );
}
