// Briques visuelles partagées par les sections de l'accueil (charte du site).
export const container = "max-w-[1200px] mx-auto px-6";
export const h2Class = "font-display font-normal text-[length:clamp(32px,3.4vw,44px)] leading-[1.1]";
export const btnPrimary =
  "inline-block text-center bg-rm-blue hover:bg-rm-blue/85 text-white font-normal text-base px-6 py-[15px] rounded-md transition-colors";
// Bouton secondaire sur fond blanc : contour et texte bleu du logo.
export const btnOutline =
  "inline-block text-center border border-rm-blue text-rm-blue hover:bg-rm-blue hover:text-white font-normal text-base px-6 py-[14px] rounded-md transition-colors";
// Bouton principal sur fond marine (hero, contact) : blanc, texte marine.
export const btnLight =
  "inline-block text-center bg-white hover:bg-rm-on-dark-strong text-rm-blue font-normal text-base px-6 py-[15px] rounded-md transition-colors";

// Icônes au trait (décoratives : aria-hidden).
type IconProps = { className?: string; size?: number; strokeWidth?: number };
function Svg({ d, className, size = 22, strokeWidth = 1.8 }: IconProps & { d: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}
export const ShieldIcon = (p: IconProps) => <Svg {...p} d="M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6l7-3z M9 12l2 2 4-4" />;
export const BoxIcon = (p: IconProps) => <Svg {...p} d="M3 7l9-4 9 4-9 4-9-4z M3 7v10l9 4 9-4V7 M12 11v10" />;
export const PhoneIcon = (p: IconProps) => (
  <Svg
    {...p}
    d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"
  />
);
export const MailIcon = (p: IconProps) => <Svg {...p} d="M4 5h16v14H4z M4 6l8 7 8-7" />;
export const CheckIcon = (p: IconProps) => <Svg {...p} d="M20 6L9 17l-5-5" />;
export const ChevronIcon = (p: IconProps) => <Svg {...p} d="M6 9l6 6 6-6" />;
export const PauseIcon = (p: IconProps) => <Svg {...p} d="M9 5v14 M15 5v14" />;
export const PlayIcon = (p: IconProps) => <Svg {...p} d="M8 5l11 7-11 7V5z" />;
