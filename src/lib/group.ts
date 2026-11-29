// Regroupe une liste d'éléments par sous-catégorie (champ `category`), en
// conservant l'ordre d'apparition (les listes sont déjà triées par catégorie
// puis nom, cf. getMachines). Utilisé par le menu de navigation et la page
// /products pour afficher les sous-catégories existantes (Gravure laser fibre,
// Centres d'usinage, …). Module pur, sans import serveur, pour rester
// importable depuis un composant client comme depuis un composant serveur.
export function groupByCategory<T extends { category: string }>(
  items: T[]
): { category: string; items: T[] }[] {
  const out: { category: string; items: T[] }[] = [];
  const index = new Map<string, number>();
  for (const it of items) {
    let i = index.get(it.category);
    if (i === undefined) {
      i = out.length;
      index.set(it.category, i);
      out.push({ category: it.category, items: [] });
    }
    out[i].items.push(it);
  }
  return out;
}
