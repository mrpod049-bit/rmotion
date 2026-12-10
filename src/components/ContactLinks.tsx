import { CONTACT } from "@/lib/site-info";

// Email et téléphone en texte, cliquables (mailto: / tel:). Ils remplacent les
// anciennes images anti-scraping : les deux valeurs figurent de toute façon en
// clair dans le JSON-LD Organization de chaque page.
export default function ContactLinks({ className = "" }: { className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      <a href={CONTACT.emailHref} className="block w-fit text-gray-900 underline underline-offset-2 hover:text-gray-600">
        {CONTACT.email}
      </a>
      <a href={CONTACT.phoneHref} className="block w-fit text-gray-900 underline underline-offset-2 hover:text-gray-600">
        {CONTACT.phoneDisplay}
      </a>
    </div>
  );
}
