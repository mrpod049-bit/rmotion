// Filtres du catalogue boutique (facettes), propres à chaque catégorie.
//
// Les filtres d'une catégorie sont déduits des caractéristiques de SES produits :
//  - « Matière usinée (ISO) » : groupes P/M/K/N/S/H des déclinaisons ;
//  - chaque caractéristique produit (specs : Type, Géométrie…) ;
//  - la nuance des déclinaisons ;
//  - chaque attribut des déclinaisons (IC, rε, épaisseur…).
// Un filtre n'apparaît que s'il offre au moins 2 valeurs dans la catégorie.
// Dans un filtre, les valeurs cochées s'additionnent (OU) ; d'un filtre à l'autre,
// elles se cumulent (ET). Les critères portant sur les déclinaisons doivent être
// réunis par UNE MÊME déclinaison (IC 12,7 + rε 0,8 = une plaquette qui a les deux).
// Le nombre affiché à côté d'une valeur = nombre de produits obtenus en la cochant
// (les autres filtres restant tels quels).
//
// Fichier sans dépendance : partagé par la liste (/outils), la barre de filtres
// (composant navigateur) et la fiche produit.

export type FacetVariant = {
  grade: string | null;
  material_groups: string | null;
  attributes: Record<string, string> | null;
};
export type FacetProduct<V extends FacetVariant = FacetVariant> = {
  specs: { label: string; value: string }[] | null;
  variants: V[];
};

export type FacetKind = "mat" | "grade" | "spec" | "attr";
export type FacetValue = { value: string; count: number; selected: boolean };
export type Facet = { id: string; kind: FacetKind; label: string; values: FacetValue[] };
/** Filtres cochés : identifiant du filtre (= nom du paramètre d'URL) -> valeurs. */
export type Selection = Map<string, Set<string>>;

export const MATERIAL_ORDER = ["P", "M", "K", "N", "S", "H"];

/** Groupes de matières ISO 513 : libellé et couleur normalisée. */
export const MATERIAL_GROUPS: Record<string, { label: string; color: string }> = {
  P: { label: "Acier", color: "bg-blue-600" },
  M: { label: "Inox", color: "bg-yellow-500" },
  K: { label: "Fonte", color: "bg-red-600" },
  N: { label: "Non ferreux / alu", color: "bg-green-600" },
  S: { label: "Superalliages / titane", color: "bg-orange-500" },
  H: { label: "Matériaux trempés", color: "bg-gray-500" },
};
const MAT_ID = "mat";
const GRADE_ID = "nuance";
const SPEC_PREFIX = "s.";
const ATTR_PREFIX = "a.";

function facetKind(id: string): FacetKind | null {
  if (id === MAT_ID) return "mat";
  if (id === GRADE_ID) return "grade";
  if (id.startsWith(SPEC_PREFIX) && id.length > SPEC_PREFIX.length) return "spec";
  if (id.startsWith(ATTR_PREFIX) && id.length > ATTR_PREFIX.length) return "attr";
  return null;
}

function variantValues(v: FacetVariant, id: string, kind: FacetKind): string[] {
  if (kind === "mat") {
    return Array.from(new Set((v.material_groups || "").toUpperCase().split(""))).filter((c) => MATERIAL_ORDER.includes(c));
  }
  if (kind === "grade") return v.grade ? [v.grade] : [];
  if (kind === "attr") {
    const x = v.attributes?.[id.slice(ATTR_PREFIX.length)];
    return x ? [x] : [];
  }
  return [];
}

function specValues(p: FacetProduct, id: string): string[] {
  const label = id.slice(SPEC_PREFIX.length);
  return (p.specs || []).filter((s) => s.label === label && s.value).map((s) => s.value);
}

const hits = (vals: string[], wanted: Set<string>) => vals.some((x) => wanted.has(x));

/** La déclinaison remplit-elle tous les critères « déclinaison » cochés (hors filtre `except`) ? */
export function variantMatches(v: FacetVariant, sel: Selection, except?: string): boolean {
  for (const [id, wanted] of sel) {
    if (id === except || wanted.size === 0) continue;
    const kind = facetKind(id);
    if (!kind || kind === "spec") continue;
    if (!hits(variantValues(v, id, kind), wanted)) return false;
  }
  return true;
}

/** Déclinaisons du produit qui remplissent les filtres cochés (aucune = produit écarté). */
export function matchingVariants<P extends FacetProduct>(p: P, sel: Selection, except?: string): P["variants"][number][] {
  for (const [id, wanted] of sel) {
    if (id === except || wanted.size === 0) continue;
    if (facetKind(id) === "spec" && !hits(specValues(p, id), wanted)) return [];
  }
  return p.variants.filter((v) => variantMatches(v, sel, except)) as P["variants"][number][];
}

const leadNumber = (s: string): number | null => {
  const m = /^\s*(-?\d+(?:[.,]\d+)?)/.exec(s);
  return m ? parseFloat(m[1].replace(",", ".")) : null;
};

function sortValues(kind: FacetKind, values: string[]): string[] {
  if (kind === "mat") return MATERIAL_ORDER.filter((m) => values.includes(m));
  return [...values].sort((a, b) => {
    const x = leadNumber(a);
    const y = leadNumber(b);
    if (x != null && y != null && x !== y) return x - y;
    if (x != null && y == null) return -1;
    if (x == null && y != null) return 1;
    return a.localeCompare(b, "fr", { numeric: true });
  });
}

type FacetDef = { id: string; kind: FacetKind; label: string; values: Set<string> };

/** Filtres possibles pour ces produits, dans l'ordre d'affichage. */
function facetDefinitions(products: FacetProduct[]): FacetDef[] {
  const mat: FacetDef = { id: MAT_ID, kind: "mat", label: "Matière usinée (ISO)", values: new Set() };
  const grade: FacetDef = { id: GRADE_ID, kind: "grade", label: "Nuance", values: new Set() };
  const specs = new Map<string, FacetDef>();
  const attrs = new Map<string, FacetDef>();
  const add = (into: Map<string, FacetDef>, id: string, kind: FacetKind, label: string, value: string) => {
    let d = into.get(id);
    if (!d) into.set(id, (d = { id, kind, label, values: new Set() }));
    d.values.add(value);
  };
  for (const p of products) {
    for (const s of p.specs || []) {
      if (s.label && s.value) add(specs, SPEC_PREFIX + s.label, "spec", s.label, s.value);
    }
    for (const v of p.variants) {
      for (const m of variantValues(v, MAT_ID, "mat")) mat.values.add(m);
      if (v.grade) grade.values.add(v.grade);
      for (const [k, x] of Object.entries(v.attributes || {})) {
        if (k && x) add(attrs, ATTR_PREFIX + k, "attr", k, x);
      }
    }
  }
  return [mat, ...specs.values(), grade, ...attrs.values()].filter((d) => d.values.size >= 2);
}

/**
 * Applique les filtres cochés à une liste de produits (déjà limitée à une catégorie).
 * Les valeurs cochées qui n'existent pas (URL périmée, filtre absent) sont ignorées.
 */
export function filterCatalog<P extends FacetProduct>(
  products: P[], requested: Selection
): { facets: Facet[]; selection: Selection; results: { product: P; variants: P["variants"][number][] }[] } {
  const defs = facetDefinitions(products);

  const selection: Selection = new Map();
  for (const d of defs) {
    const kept = [...(requested.get(d.id) || [])].filter((x) => d.values.has(x));
    if (kept.length) selection.set(d.id, new Set(kept));
  }

  const facets = defs.map((d): Facet => {
    const counts = new Map<string, number>();
    for (const p of products) {
      const vs = matchingVariants(p, selection, d.id);
      if (vs.length === 0) continue;
      const vals = new Set(d.kind === "spec" ? specValues(p, d.id) : vs.flatMap((v) => variantValues(v, d.id, d.kind)));
      for (const x of vals) counts.set(x, (counts.get(x) || 0) + 1);
    }
    const wanted = selection.get(d.id);
    return {
      id: d.id, kind: d.kind, label: d.label,
      values: sortValues(d.kind, [...d.values]).map((value) => ({
        value, count: counts.get(value) || 0, selected: Boolean(wanted?.has(value)),
      })),
    };
  });

  const results: { product: P; variants: P["variants"][number][] }[] = [];
  for (const product of products) {
    const variants = matchingVariants(product, selection);
    if (variants.length) results.push({ product, variants });
  }
  return { facets, selection, results };
}

// ─── Recherche texte (même règle que la recherche SQL : mots dans l'ordre) ──────
type TextVariant = { sku: string; iso_code: string | null; label: string | null; grade: string | null };
type TextProduct = { name: string; brand: string | null; variants: TextVariant[] };

/** Garde les produits dont le nom/la marque correspond, ou leurs déclinaisons qui correspondent. */
export function filterByText<P extends TextProduct>(products: P[], q: string | null): P[] {
  const words = (q || "").toLowerCase().split(/\s+/).filter(Boolean)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (words.length === 0) return products;
  const re = new RegExp(words.join(".*"));
  const ok = (s: string | null) => Boolean(s) && re.test((s as string).toLowerCase());
  const out: P[] = [];
  for (const p of products) {
    if (ok(p.name) || ok(p.brand)) { out.push(p); continue; }
    const variants = p.variants.filter((v) => ok(v.sku) || ok(v.iso_code) || ok(v.label) || ok(v.grade));
    if (variants.length) out.push({ ...p, variants } as P);
  }
  return out;
}

// ─── URL ───────────────────────────────────────────────────────────────────
type SearchParams = Record<string, string | string[] | undefined>;

/** Lit les filtres cochés dans les paramètres d'URL. */
export function parseSelection(sp: SearchParams): Selection {
  const sel: Selection = new Map();
  for (const [k, raw] of Object.entries(sp)) {
    if (!facetKind(k) || raw == null) continue;
    const vals = (Array.isArray(raw) ? raw : [raw]).map((x) => x.trim()).filter(Boolean).slice(0, 50);
    if (vals.length) sel.set(k, new Set(vals));
  }
  return sel;
}

/** Paramètres d'URL d'une sélection (tous les filtres, ou seulement ceux des déclinaisons). */
export function selectionParams(sel: Selection, only?: "variants"): [string, string][] {
  const out: [string, string][] = [];
  for (const [id, vals] of sel) {
    const kind = facetKind(id);
    if (!kind || (only === "variants" && kind === "spec")) continue;
    for (const v of vals) out.push([id, v]);
  }
  return out;
}

/** Copie de la sélection où la valeur est cochée/décochée. */
export function toggleValue(sel: Selection, id: string, value: string): Selection {
  const next: Selection = new Map([...sel].map(([k, v]) => [k, new Set(v)]));
  const s = next.get(id) || new Set<string>();
  if (s.has(value)) s.delete(value);
  else s.add(value);
  if (s.size) next.set(id, s);
  else next.delete(id);
  return next;
}

export const selectionSize = (sel: Selection) => [...sel.values()].reduce((n, s) => n + s.size, 0);
