import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button, Card, Input, Select } from '@/components/ui';
import { PluginRow } from '@/components/PluginRow';
import { Pagination } from '@/components/Pagination';
import { useRegistry } from '@/hooks/useRegistry';
import { ALL_CATEGORIES, CATEGORY_LABELS, type PluginCategory, type PluginEntry } from '@/types/plugin';
import { CONTRIBUTING_URL, PLUGINS_PER_PAGE } from '@/lib/constants';

const SORTS = {
  featured: 'Featured first',
  downloads: 'Most downloads',
  newest: 'Recently added',
  name: 'Name (A–Z)',
} as const;
type SortKey = keyof typeof SORTS;

const SORTERS: Record<SortKey, (a: PluginEntry, b: PluginEntry) => number> = {
  // useRegistry already orders featured first, then newest — keep that order.
  featured: () => 0,
  downloads: (a, b) => (b.download_count ?? 0) - (a.download_count ?? 0),
  newest: (a, b) => new Date(b.approved_at).getTime() - new Date(a.approved_at).getTime(),
  name: (a, b) => a.name.localeCompare(b.name),
};

function matches(plugin: PluginEntry, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    plugin.name.toLowerCase().includes(q) ||
    plugin.id.toLowerCase().includes(q) ||
    plugin.description.toLowerCase().includes(q) ||
    plugin.author.some((a) => a.toLowerCase().includes(q)) ||
    (plugin.keywords ?? []).some((k) => k.toLowerCase().includes(q))
  );
}

function RowSkeleton() {
  return (
    <li className="flex items-start gap-4 px-4 py-3.5" aria-hidden="true">
      <div className="mt-0.5 h-10 w-10 shrink-0 animate-pulse rounded-lg bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-40 animate-pulse rounded bg-muted" />
        <div className="h-3.5 w-full max-w-md animate-pulse rounded bg-muted" />
        <div className="h-3 w-56 animate-pulse rounded bg-muted" />
      </div>
    </li>
  );
}

export function SearchPage() {
  const { plugins, loading, error } = useRegistry();
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    document.title = 'Plugins - Axolotl Plugin Registry';
  }, []);

  // The URL is the single source of truth: filters survive reloads, are shareable,
  // and the browser Back button steps through them.
  const query = params.get('q') ?? '';
  const rawCategory = params.get('category');
  const category: PluginCategory | 'all' = ALL_CATEGORIES.includes(rawCategory as PluginCategory)
    ? (rawCategory as PluginCategory)
    : 'all';
  const rawSort = params.get('sort');
  const sort: SortKey = rawSort && rawSort in SORTS ? (rawSort as SortKey) : 'featured';
  const requestedPage = Math.max(1, parseInt(params.get('page') ?? '1', 10) || 1);

  function update(changes: Record<string, string | null>, opts: { resetPage?: boolean; replace?: boolean } = {}) {
    const { resetPage = true, replace = false } = opts;
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          if (value === null || value === '') next.delete(key);
          else next.set(key, value);
        }
        if (resetPage) next.delete('page');
        return next;
      },
      { replace },
    );
  }

  const available = useMemo(() => plugins.filter((p) => !p.unavailable), [plugins]);
  const totalDownloads = useMemo(() => available.reduce((sum, p) => sum + (p.download_count ?? 0), 0), [available]);

  const results = useMemo(() => {
    return available
      .filter((p) => (category === 'all' || p.category === category) && matches(p, query))
      .sort(SORTERS[sort]);
  }, [available, category, query, sort]);

  const totalPages = Math.max(1, Math.ceil(results.length / PLUGINS_PER_PAGE));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * PLUGINS_PER_PAGE;
  const pageItems = results.slice(start, start + PLUGINS_PER_PAGE);
  const hasFilters = query !== '' || category !== 'all';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Plugins</h1>
        {!loading && !error && (
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {available.length.toLocaleString()} {available.length === 1 ? 'plugin' : 'plugins'} registered,{' '}
            {totalDownloads.toLocaleString()} downloads
          </p>
        )}
      </header>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <Input
          type="search"
          aria-label="Search plugins"
          placeholder="Search by name, author or keyword"
          icon={<Search size={16} aria-hidden="true" />}
          wrapperClassName="sm:flex-1"
          value={query}
          onChange={(e) => update({ q: e.target.value }, { replace: true })}
        />
        <Select
          aria-label="Category"
          wrapperClassName="sm:w-48"
          value={category}
          onChange={(e) => update({ category: e.target.value === 'all' ? null : e.target.value })}
        >
          <option value="all">All categories</option>
          {ALL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Sort by"
          wrapperClassName="sm:w-48"
          value={sort}
          onChange={(e) => update({ sort: e.target.value === 'featured' ? null : e.target.value })}
        >
          {(Object.keys(SORTS) as SortKey[]).map((key) => (
            <option key={key} value={key}>
              {SORTS[key]}
            </option>
          ))}
        </Select>
      </div>

      {!loading && !error && (
        <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground tabular-nums" role="status" aria-live="polite">
            {results.length.toLocaleString()} {results.length === 1 ? 'plugin' : 'plugins'} found
          </p>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={() => setParams({})}>
              Clear filters
            </Button>
          )}
        </div>
      )}

      {loading && (
        <div aria-busy="true">
          <span className="sr-only" role="status">
            Loading plugins
          </span>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {Array.from({ length: 6 }, (_, i) => (
              <RowSkeleton key={i} />
            ))}
          </ul>
        </div>
      )}

      {!loading && error && (
        <Card role="alert" padding="lg">
          <h2 className="text-base font-semibold text-foreground">Couldn&rsquo;t load the plugin list</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {error}. This usually clears up after a moment.
          </p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </Card>
      )}

      {!loading && !error && results.length === 0 && (
        <Card padding="lg" className="text-center">
          {available.length === 0 ? (
            <>
              <h2 className="text-base font-semibold text-foreground">No plugins yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The registry is empty. Plugins appear here once a pull request adding them is approved.
              </p>
              <a
                href={CONTRIBUTING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-medium text-link underline underline-offset-2"
              >
                How to submit a plugin<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </>
          ) : (
            <>
              <h2 className="text-base font-semibold text-foreground">No plugins match</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {query ? `Nothing found for “${query}”` : 'Nothing found'}
                {category !== 'all' ? ` in ${CATEGORY_LABELS[category]}` : ''}. Try a shorter search or another category.
              </p>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setParams({})}>
                Clear filters
              </Button>
            </>
          )}
        </Card>
      )}

      {!loading && !error && results.length > 0 && (
        <>
          <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {pageItems.map((plugin) => (
              <PluginRow key={plugin.id} plugin={plugin} />
            ))}
          </ul>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={results.length}
            showingStart={start + 1}
            showingEnd={start + pageItems.length}
            onPageChange={(next) => {
              update({ page: next === 1 ? null : String(next) }, { resetPage: false });
              window.scrollTo({ top: 0 });
            }}
          />
        </>
      )}
    </div>
  );
}
