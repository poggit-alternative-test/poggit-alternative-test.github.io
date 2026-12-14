import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRegistry } from '@/hooks/useRegistry';
import { REGISTRY_TAXONOMY_URL } from '@/lib/constants';
import { buildTaxonomy, parseTaxonomy, type Taxonomy, type TaxonomyData } from '@/lib/taxonomy';

/**
 * Fetches data/taxonomy.json once per visit (like the plugin index) and shares it with every page.
 * A failed request is dropped from the cache so the next mount retries; a malformed file counts as failed.
 */
async function loadTaxonomy(): Promise<TaxonomyData> {
  // `npm run dev:mock`: the sample taxonomy. __USE_MOCK__ is a build-time `false` in production, so this
  // branch and the sample file never reach the shipped bundle.
  if (__USE_MOCK__) {
    const { MOCK_TAXONOMY } = await import('@/dev/mock-taxonomy');
    return MOCK_TAXONOMY;
  }
  const response = await fetch(REGISTRY_TAXONOMY_URL);
  if (!response.ok) throw new Error(`Failed to fetch taxonomy (HTTP ${response.status})`);
  const parsed = parseTaxonomy(await response.json());
  if (!parsed) throw new Error('Invalid taxonomy data format');
  return parsed;
}

let request: Promise<TaxonomyData> | null = null;
let loaded: TaxonomyData | null = null;

function getTaxonomy(): Promise<TaxonomyData> {
  if (!request) {
    request = loadTaxonomy()
      .then((data) => {
        loaded = data;
        return data;
      })
      .catch((err) => {
        request = null;
        throw err;
      });
  }
  return request;
}

// Without a provider (should not happen) pages still work, with readable labels.
const TaxonomyContext = createContext<Taxonomy>(buildTaxonomy(null, 'loading'));

export function TaxonomyProvider({ children }: { children: ReactNode }) {
  const { plugins } = useRegistry();
  const [data, setData] = useState<TaxonomyData | null>(loaded);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getTaxonomy()
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setFailed(false);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => buildTaxonomy(data, data ? 'ready' : failed ? 'failed' : 'loading', plugins),
    [data, failed, plugins],
  );
  return <TaxonomyContext.Provider value={value}>{children}</TaxonomyContext.Provider>;
}

export function useTaxonomy(): Taxonomy {
  return useContext(TaxonomyContext);
}
