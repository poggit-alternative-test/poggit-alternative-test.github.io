import { useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button, Card, Input, buttonStyles } from '@/components/ui';
import { FeaturedSpotlight, PluginMiniGrid, PluginMiniSkeletonGrid } from '@/components/HomeSections';
import { HeroArt } from '@/components/HeroArt';
import { useRegistry } from '@/hooks/useRegistry';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useTaxonomy } from '@/contexts/TaxonomyContext';
import { CONTRIBUTING_URL, REGISTRY_FORK_URL } from '@/lib/constants';

const FEATURED_COUNT = 5; // 1 in the spotlight + up to 4 beside it
const RECENT_COUNT = 8; // 2 rows of 4; phones only show the first 4

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-12">
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function HomePage() {
  usePageTitle();
  const navigate = useNavigate();
  const { plugins, loading, error } = useRegistry();
  const [query, setQuery] = useState('');
  const heroText = useRef<HTMLElement>(null);
  const taxonomy = useTaxonomy();

  const { featured, recent, total } = useMemo(() => {
    // useRegistry already sorts featured first, then newest approval first.
    const available = plugins.filter((p) => !p.unavailable);
    return {
      featured: available.filter((p) => p.featured).slice(0, FEATURED_COUNT),
      // Featured plugins already have their own section; don't list them twice.
      recent: available.filter((p) => !p.featured).slice(0, RECENT_COUNT),
      total: available.length,
    };
  }, [plugins]);

  function onSearch(e: FormEvent) {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/plugins?q=${encodeURIComponent(q)}` : '/plugins');
  }

  const viewAll = (
    <Link to="/plugins" className="text-sm font-medium text-link underline-offset-2 hover:underline">
      View all{total > 0 ? ` ${total}` : ''}
    </Link>
  );

  return (
    <>
      <section className="relative isolate border-b border-border">
        {/* Decorative wallpaper + particle field; strokes fade out around the text block (heroText). */}
        <div className="hero-wallpaper" aria-hidden="true">
          <HeroArt avoid={heroText} />
        </div>
        <div className="mx-auto flex max-w-6xl items-center px-4 py-12 sm:min-h-[31rem] sm:px-6 sm:py-20 lg:py-24">
      <header ref={heroText} className="w-full max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Axolotl-PM plugins</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          Plugins that a maintainer has reviewed. Every download comes straight from the plugin&rsquo;s own GitHub release.
        </p>

        <form role="search" onSubmit={onSearch} className="mt-6 flex gap-2">
          <Input
            type="search"
            aria-label="Search plugins"
            placeholder="Search plugins"
            icon={<Search size={16} aria-hidden="true" />}
            wrapperClassName="flex-1"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        {taxonomy.categories.length > 0 && (
        <nav aria-label="Browse by category" className="mt-4">
          <ul className="flex flex-wrap gap-2">
            {taxonomy.categories.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/plugins?category=${encodeURIComponent(category.id)}`}
                  className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-3 text-sm leading-none text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        )}
      </header>
        </div>
      </section>

    <div className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
      {loading && (
        <Section title="Recently added">
          <PluginMiniSkeletonGrid />
        </Section>
      )}

      {!loading && error && (
        <Section title="Plugins">
          <Card role="alert" padding="lg">
            <h3 className="text-base font-semibold text-foreground">Couldn&rsquo;t load the plugin list</h3>
            <p className="mt-1 text-sm text-muted-foreground">{error}. This usually clears up after a moment.</p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => window.location.reload()}>
              Try again
            </Button>
          </Card>
        </Section>
      )}

      {!loading && !error && total === 0 && (
        <Section title="Plugins">
          <Card padding="lg">
            <h3 className="text-base font-semibold text-foreground">No plugins yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Plugins appear here once a pull request adding them is approved.
            </p>
          </Card>
        </Section>
      )}

      {!loading && !error && featured.length > 0 && (
        <Section title="Featured" action={viewAll}>
          <FeaturedSpotlight plugins={featured} />
        </Section>
      )}

      {!loading && !error && recent.length > 0 && (
        <Section title="Recently added" action={featured.length === 0 ? viewAll : undefined}>
          <PluginMiniGrid plugins={recent} />
        </Section>
      )}

      <section className="mt-12">
        <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Add your plugin</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Fork the registry, add a short YAML file describing your plugin, and open a pull request. A maintainer
              reviews every submission before it is listed.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <a href={CONTRIBUTING_URL} target="_blank" rel="noopener noreferrer" className={buttonStyles('secondary')}>
              Submission guide
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a href={REGISTRY_FORK_URL} target="_blank" rel="noopener noreferrer" className={buttonStyles('ghost')}>
              Fork the registry
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </Card>
      </section>
    </div>
    </>
  );
}
