import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, Search } from 'lucide-react';
import { Button, Card, Input, Select } from '@/components/ui';
import { PluginRowList, PluginRowSkeletonList } from '@/components/PluginRow';
import { PluginCardGrid } from '@/components/PluginCard';
import { useViewMode } from '@/hooks/useViewMode';
import { Pagination } from '@/components/Pagination';
import { useRegistry } from '@/hooks/useRegistry';
import { usePageTitle } from '@/hooks/usePageTitle';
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

export function SearchPage() {
  const { plugins, loading, error } = useRegistry();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useViewMode();

  usePageTitle('Plugins');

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

  // After paging, move focus to the first result. Otherwise it stays on the pagination button at the
  // bottom of a list that has just been replaced, and the next Tab continues from there (keyboard users)
  // or from <body> (the browser drops focus when the element is re-rendered).
  const focusFirstResult = useRef(false);
  useEffect(() => {
    if (!focusFirstResult.current) return;
    focusFirstResult.current = false;
    document.querySelector<HTMLElement>('main ul li a')?.focus({ preventScroll: true });
  }, [page]);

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
          <div className="flex items-center gap-2">
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={() => setParams({})}>
                Clear filters
              </Button>
            )}
            <div role="group" aria-label="Layout" className="inline-flex rounded-md border border-border bg-card p-0.5">
              {(
                [
                  ['list', 'List', List],
                  ['grid', 'Grid', LayoutGrid],
                ] as const
              ).map(([mode, label, Icon]) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={view === mode}
                  onClick={() => setView(mode)}
                  className={`inline-flex h-7 items-center gap-1.5 rounded px-2 text-xs font-medium transition-colors ${
                    view === mode ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon size={14} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {loading && <PluginRowSkeletonList count={6} />}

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
          {view === 'grid' ? <PluginCardGrid plugins={pageItems} /> : <PluginRowList plugins={pageItems} />}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={results.length}
            showingStart={start + 1}
            showingEnd={start + pageItems.length}
            onPageChange={(next) => {
              if (next === page) return;
              focusFirstResult.current = true;
              update({ page: next === 1 ? null : String(next) }, { resetPage: false });
              window.scrollTo({ top: 0 });
            }}
          />
        </>
      )}
    </div>
  );
}
