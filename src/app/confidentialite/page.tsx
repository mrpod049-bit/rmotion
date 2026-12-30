import Link from "next/link";
import CookieSettingsLink from "@/components/CookieSettingsLink";

export const metadata = {
  title: "Politique de confidentialité",
  description:
    "Politique de confidentialité du site rmotion.fr : données collectées, finalités, durée de conservation et vos droits (RGPD).",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-normal mb-2 text-rm-blue">Politique de confidentialité</h1>
      <p className="text-gray-400 text-sm mb-10">Dernière mise à jour : {new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</p>

      <div className="prose prose-gray max-w-none prose-headings:font-normal prose-headings:text-rm-blue prose-strong:font-normal prose-a:font-normal prose-th:font-normal">
        <p>
          La présente politique décrit la manière dont Rmotion collecte, utilise et protège les données personnelles des
          utilisateurs du site <strong className="font-normal">rmotion.fr</strong>, conformément au Règlement général sur la protection des
          données (RGPD) et à la loi Informatique et Libertés.
        </p>

        <h2>1. Responsable du traitement</h2>
        <p>
          Le responsable du traitement des données est la société RMOTION (SASU).
          <br />
          Siège social : 5 rue du Stade, 49320 Les Alleuds, France — SIRET : 10964591100016.
          <br />
          Contact : via la page <Link href="/contact">Contact</Link> ou par email à contact@rmotion.fr.
        </p>

        <h2>2. Données collectées</h2>
        <p>Nous collectons les données que vous nous transmettez volontairement via nos formulaires :</p>
        <ul>
          <li><strong className="font-normal">Formulaire de contact</strong>{" "}: nom, adresse email, sujet, message.</li>
          <li><strong className="font-normal">Demande de devis</strong>{" "}: nom, société, adresse email, téléphone, machine concernée, message.</li>
        </ul>
        <p>
          Aucune donnée sensible n&apos;est demandée. Vous n&apos;êtes pas tenu de renseigner les champs facultatifs
          (société, téléphone).
        </p>

        <h2>3. Finalités et base légale</h2>
        <p>
          Vos données sont utilisées exclusivement pour <strong className="font-normal">traiter votre demande</strong>{" "}(réponse à un message,
          établissement d&apos;un devis) et vous <strong className="font-normal">recontacter</strong>. La base légale du traitement est votre
          consentement et/ou l&apos;intérêt légitime de Rmotion à répondre aux demandes commerciales.
        </p>

        <h2>4. Destinataires et sous-traitants</h2>
        <p>
          Vos données ne sont ni vendues, ni louées, ni cédées à des tiers à des fins commerciales. Elles sont traitées
          par Rmotion et par les prestataires techniques strictement nécessaires au fonctionnement du site :
        </p>
        <ul>
          <li><strong className="font-normal">Vercel Inc.</strong> — hébergement du site et mesure d&apos;audience (États-Unis).</li>
          <li><strong className="font-normal">Neon</strong> — hébergement de la base de données, en région Europe (Francfort).</li>
          <li><strong className="font-normal">Resend</strong> — envoi des emails de notification liés à vos demandes (États-Unis).</li>
          <li><strong className="font-normal">Google Ireland Ltd</strong> — mesure des annonces Google Ads, avec votre accord (voir section 6).</li>
          <li><strong className="font-normal">Meta Platforms Ireland Ltd</strong> — mesure des publicités Facebook et Instagram, avec votre accord (voir section 6).</li>
          <li><strong className="font-normal">Microsoft Corporation</strong> — Microsoft Clarity, analyse de l&apos;utilisation du site (États-Unis, voir section 6).</li>
        </ul>
        <p>
          Certains prestataires étant situés en dehors de l&apos;Union européenne, les transferts éventuels sont
          encadrés par des garanties appropriées (clauses contractuelles types de la Commission européenne).
        </p>

        <h2>5. Durée de conservation</h2>
        <p>
          Vos données sont conservées le temps nécessaire au traitement de votre demande, puis pendant une durée
          maximale de <strong className="font-normal">3 ans</strong> à compter de notre dernier contact, à des fins de suivi commercial. Passé ce
          délai, elles sont supprimées.
        </p>

        <h2>6. Cookies et mesure d&apos;audience</h2>
        <p>
          Lors de votre première visite, un bandeau vous permet d&apos;accepter ou de refuser les cookies. Refuser ne vous
          empêche pas d&apos;utiliser le site. Vous pouvez changer d&apos;avis à tout moment grâce au lien
          « <CookieSettingsLink label="Gérer les cookies" className="cursor-pointer underline" /> » en bas de chaque page.
        </p>

        <h3>Mesure d&apos;audience, sans cookie</h3>
        <ul>
          <li>
            <strong className="font-normal">Vercel</strong>{" "}: statistiques de fréquentation anonymes (pages vues, provenance, type
            d&apos;appareil), sans cookie et sans vous identifier.
          </li>
          <li>
            <strong className="font-normal">Microsoft Clarity</strong>{" "}: enregistre la manière dont les pages sont utilisées (clics,
            défilement, mouvements de souris) afin d&apos;améliorer le site. Le contenu saisi dans les formulaires est masqué
            et n&apos;est pas enregistré. Sans votre accord, Clarity ne dépose aucun cookie et chaque page vue est traitée
            séparément.
          </li>
        </ul>

        <h3>Cookies déposés uniquement avec votre accord</h3>
        <ul>
          <li>
            <strong className="font-normal">Google Ads</strong>{" "}(Google Ireland Ltd) : mesurer les visites et les demandes issues de nos
            annonces Google. Sans votre accord, aucun cookie Google n&apos;est déposé ; Google reçoit seulement des signaux
            sans cookie (par exemple qu&apos;une page a été vue).
          </li>
          <li>
            <strong className="font-normal">Meta</strong>{" "}(Meta Platforms Ireland Ltd) : mesurer l&apos;efficacité de nos publicités sur
            Facebook et Instagram.
          </li>
          <li>
            <strong className="font-normal">Microsoft Clarity</strong>{" "}: relier entre elles les pages d&apos;une même visite.
          </li>
        </ul>
        <p>Ces cookies sont conservés 13 mois au maximum. Si vous retirez votre accord, ils sont supprimés.</p>

        <h3>Origine de votre visite</h3>
        <p>
          Si vous arrivez sur le site depuis une publicité ou un lien de campagne, l&apos;identifiant de ce lien est
          conservé dans votre navigateur. Il est joint à votre demande si vous remplissez un formulaire, afin que nous
          sachions comment vous nous avez connus.
        </p>
        <p>Votre choix (accepter ou refuser) est mémorisé dans votre navigateur.</p>

        <h2>7. Sécurité</h2>
        <p>
          Rmotion met en œuvre des mesures techniques et organisationnelles raisonnables pour protéger vos données
          contre tout accès, altération ou divulgation non autorisés. Les échanges avec le site sont chiffrés (HTTPS).
        </p>

        <h2>8. Vos droits</h2>
        <p>
          Conformément au RGPD, vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, de
          limitation, d&apos;opposition et de portabilité de vos données. Vous pouvez exercer ces droits à tout moment en
          nous contactant via la page <Link href="/contact">Contact</Link> ou à l&apos;adresse contact@rmotion.fr.
        </p>
        <p>
          Vous disposez également du droit d&apos;introduire une réclamation auprès de la Commission Nationale de
          l&apos;Informatique et des Libertés (CNIL) : <a href="https://www.cnil.fr" target="_blank" rel="noopener noreferrer">www.cnil.fr</a>.
        </p>

        <h2>9. Modifications</h2>
        <p>
          La présente politique peut être mise à jour à tout moment. La date de dernière mise à jour figure en haut de
          cette page.
        </p>
      </div>
    </div>
  );
}
