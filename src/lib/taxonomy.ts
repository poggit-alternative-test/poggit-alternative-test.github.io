import type { PluginEntry } from '@/types/plugin';

/**
 * Categories and subcategories come from `data/taxonomy.json` in the registry repo (the single source of
 * truth, see ARCHITECTURE §5.5 there). This file only has the shapes and the pure helpers; the fetching
 * lives in `contexts/TaxonomyContext.tsx`.
 *
 * Ids are what plugins store and what URLs carry; labels are for people. An id the file does not know (a
 * retired one, or a taxonomy that failed to load) is shown as a readable version of the id, never as an error.
 */

export interface TaxonomySubcategory {
  id: string;
  label: string;
  deprecated?: boolean;
}

export interface TaxonomyCategory {
  id: string;
  label: string;
  description?: string;
  deprecated?: boolean;
  subcategories: TaxonomySubcategory[];
}

export interface TaxonomyData {
  version: number;
  categories: TaxonomyCategory[];
}

/** What the rest of the site works with. */
export interface Taxonomy {
  /** 'loading' until the file arrives; 'failed' if it could not be fetched or was malformed. */
  status: 'loading' | 'ready' | 'failed';
  /** Categories that are offered (deprecated ones are left out), in the file's display order. */
  categories: TaxonomyCategory[];
  categoryLabel: (id: string) => string;
  subcategoryLabel: (id: string) => string;
  /** The offered subcategories of a category (empty if unknown). */
  subcategoriesOf: (categoryId: string) => TaxonomySubcategory[];
  /** The category a subcategory belongs to, if the taxonomy knows it. */
  parentOf: (subcategoryId: string) => string | undefined;
  isKnownCategory: (id: string) => boolean;
}

/** "custom-mobs" -> "Custom mobs" (used when a label is not available). */
export function prettifyId(id: string): string {
  const words = id.replace(/[-_]+/g, ' ').trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : id;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Accepts only a well-formed file; anything else is rejected so a broken file can't break the site. */
export function parseTaxonomy(raw: unknown): TaxonomyData | null {
  if (!isRecord(raw) || !Array.isArray(raw.categories)) return null;
  const categories: TaxonomyCategory[] = [];
  for (const c of raw.categories) {
    if (!isRecord(c) || typeof c.id !== 'string' || typeof c.label !== 'string' || !Array.isArray(c.subcategories)) return null;
    const subcategories: TaxonomySubcategory[] = [];
    for (const s of c.subcategories) {
      if (!isRecord(s) || typeof s.id !== 'string' || typeof s.label !== 'string') return null;
      subcategories.push({ id: s.id, label: s.label, deprecated: s.deprecated === true });
    }
    categories.push({
      id: c.id,
      label: c.label,
      description: typeof c.description === 'string' ? c.description : undefined,
      deprecated: c.deprecated === true,
      subcategories,
    });
  }
  return { version: typeof raw.version === 'number' ? raw.version : 1, categories };
}

/**
 * Builds the helper object. With no data (loading or failed) it still answers with readable labels, and when
 * it failed it offers the categories the plugins themselves use so the category filter keeps working.
 */
export function buildTaxonomy(
  data: TaxonomyData | null,
  status: Taxonomy['status'],
  plugins: PluginEntry[] = [],
): Taxonomy {
  const all = data?.categories ?? [];
  const categoryById = new Map(all.map((c) => [c.id, c]));
  const subById = new Map<string, { sub: TaxonomySubcategory; parent: string }>();
  for (const c of all) for (const s of c.subcategories) subById.set(s.id, { sub: s, parent: c.id });

  let offered = all.filter((c) => !c.deprecated);
  if (!data && status === 'failed') {
    // No file: derive the categories from what plugins use, so filtering by category still works.
    const ids = [...new Set(plugins.flatMap((p) => [p.category, ...(p.extra_categories ?? [])]))].sort();
    offered = ids.map((id) => ({ id, label: prettifyId(id), subcategories: [] }));
  }

  return {
    status,
    categories: offered,
    categoryLabel: (id) => categoryById.get(id)?.label ?? prettifyId(id),
    subcategoryLabel: (id) => subById.get(id)?.sub.label ?? prettifyId(id),
    subcategoriesOf: (categoryId) => (categoryById.get(categoryId)?.subcategories ?? []).filter((s) => !s.deprecated),
    parentOf: (subId) => subById.get(subId)?.parent,
    isKnownCategory: (id) => offered.some((c) => c.id === id) || categoryById.has(id),
  };
}

/** The main category first, then the extra ones. */
export function categoriesOf(plugin: Pick<PluginEntry, 'category' | 'extra_categories'>): string[] {
  return [plugin.category, ...(plugin.extra_categories ?? [])];
}

/**
 * What a text search matches against for classification: the id AND the label of the main category, the extra
 * categories and the subcategories, lowercased ("economy", "gameplay", "forms-ui", "forms & ui", ...).
 */
export function classificationTerms(
  plugin: Pick<PluginEntry, 'category' | 'extra_categories' | 'subcategories'>,
  taxonomy: Pick<Taxonomy, 'categoryLabel' | 'subcategoryLabel'>,
): string[] {
  const terms = categoriesOf(plugin).flatMap((id) => [id, taxonomy.categoryLabel(id)]);
  for (const id of plugin.subcategories ?? []) terms.push(id, taxonomy.subcategoryLabel(id));
  return terms.map((t) => t.toLowerCase());
}

/** "Gameplay, Economy": the main category first, then the extra ones, as people read them on cards and rows. */
export function categoryText(plugin: Pick<PluginEntry, 'category' | 'extra_categories'>, label: (id: string) => string): string {
  return categoriesOf(plugin).map(label).join(', ');
}

/** A plugin is in a category when it is its main category or one of its extra categories. */
export function inCategory(plugin: Pick<PluginEntry, 'category' | 'extra_categories'>, categoryId: string): boolean {
  return plugin.category === categoryId || (plugin.extra_categories ?? []).includes(categoryId);
}

/** Subcategory filter: the plugin must have ALL the selected ones (choosing more narrows the result). */
export function hasAllSubcategories(plugin: Pick<PluginEntry, 'subcategories'>, selected: string[]): boolean {
  if (selected.length === 0) return true;
  const own = plugin.subcategories ?? [];
  return selected.every((s) => own.includes(s));
}
