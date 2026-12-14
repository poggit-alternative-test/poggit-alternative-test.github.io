import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Download, ExternalLink, Star } from 'lucide-react';
import { Badge, Button, Card, StatusBadge, buttonStyles } from '@/components/ui';
import { PluginIcon } from '@/components/PluginIcon';
import { ReadmeView } from '@/components/ReadmeView';
import { useRegistry } from '@/hooks/useRegistry';
import { useReadme } from '@/hooks/useReadme';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useTaxonomy } from '@/contexts/TaxonomyContext';
import { categoriesOf } from '@/lib/taxonomy';
import { matchesPluginSlug, repoPathOf } from '@/lib/repo';
import { formatDate } from '@/lib/format';
import { safeHttpsUrl } from '@/lib/readme';
import { effectiveTier, unavailableMessage, verificationDetail } from '@/lib/verification';

/** One label/value pair in the details list. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-right text-foreground">{children}</dd>
    </div>
  );
}

function ExternalAnchor({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-md py-1 text-sm text-link underline-offset-2 hover:underline"
    >
      {children}
      <ExternalLink size={13} aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function decodeSlug(slug: string | undefined): string {
  try {
    return decodeURIComponent(slug ?? '');
  } catch {
    return ''; // malformed %-sequence in the URL: treat as "not found" instead of crashing
  }
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <span className="sr-only" role="status">
        Loading plugin
      </span>
      <div aria-hidden="true" className="space-y-6">
        <div className="h-4 w-28 animate-pulse rounded bg-muted" />
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 animate-pulse rounded-lg bg-muted" />
          <div className="space-y-3">
            <div className="h-7 w-56 animate-pulse rounded bg-muted" />
            <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          </div>
        </div>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="h-64 animate-pulse rounded-lg bg-muted lg:order-2" />
          <div className="h-96 animate-pulse rounded-lg bg-muted lg:order-1" />
        </div>
      </div>
    </div>
  );
}

/** A small link that opens /plugins already filtered (category and subcategory chips on the plugin page). */
const filterLink =
  'inline-flex h-6 items-center rounded-md border border-border bg-card px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground';

export function PluginDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { plugins, loading, error } = useRegistry();
  const taxonomy = useTaxonomy();
  const id = decodeSlug(slug);
  // /plugins/<slug>: the slug is the plugin's id, or the name its repository has now (it may have been renamed).
  const plugin = plugins.find((p) => p.id === id) ?? plugins.find((p) => matchesPluginSlug(p, id));
  const { readme, loading: readmeLoading, error: readmeError } = useReadme(plugin);

  usePageTitle(plugin ? plugin.name : 'Plugin');

  if (loading) return <DetailSkeleton />;

  if (error || !plugin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <Card role={error ? 'alert' : undefined} padding="lg">
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {error ? 'Couldn’t load this plugin' : 'Plugin not found'}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {error
              ? `${error}. This usually clears up after a moment.`
              : id
                ? `There is no plugin called “${id}” in the registry. It may have been renamed or removed.`
                : 'That address isn’t a valid plugin link.'}
          </p>
          <div className="mt-4 flex gap-2">
            {error && (
              <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
                Try again
              </Button>
            )}
            <Link to="/plugins" className={buttonStyles('secondary', 'sm')}>
              <ArrowLeft size={14} aria-hidden="true" />
              Browse all plugins
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const unavailable = plugin.unavailable === true;
  const categoryIds = categoriesOf(plugin);
  const subcategoryIds = plugin.subcategories ?? [];
  const currentTag = plugin.tag || plugin.version;
  // Every GitHub link comes from the repository's CURRENT name (repo_url), never from the id.
  const repoPath = repoPathOf(plugin);
  const releasesUrl = `https://github.com/${repoPath}/releases`;
  const repoUrl = safeHttpsUrl(plugin.repo_url, `https://github.com/${repoPath}`);
  const downloadUrl = safeHttpsUrl(plugin.download_url, `${releasesUrl}/latest`);
  const downloads = plugin.download_count ?? 0;
  const allVersionsTotal = plugin.download_total;
  const showTotal = allVersionsTotal != null && allVersionsTotal !== plugin.download_count;
  const tags = plugin.all_tags ?? [];
  const hasVersionList = tags.length > 1 || plugin.dev_build != null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        to="/plugins"
        className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft size={14} aria-hidden="true" />
        All plugins
      </Link>

      <header className="mt-5 flex items-start gap-4">
        <PluginIcon plugin={plugin} className="h-16 w-16 text-xl" />
        <div className="min-w-0">
          <h1 className="break-words text-3xl font-semibold tracking-tight text-foreground">{plugin.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm text-muted-foreground">{currentTag}</span>
            {plugin.featured && <Badge variant="info">Featured</Badge>}
            {plugin.fork && <Badge>Fork</Badge>}
            {unavailable && <Badge variant="danger">Unavailable</Badge>}
          </div>
        </div>
      </header>

      {plugin.description && (
        <div className="mt-4 max-w-prose text-base leading-7 text-muted-foreground">
          <ReactMarkdown
            allowedElements={['p', 'a', 'strong', 'em', 'code']}
            unwrapDisallowed
            components={{
              a: ({ href, children }) => (
                <a href={href} target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-2">
                  {children}
                </a>
              ),
            }}
          >
            {plugin.description}
          </ReactMarkdown>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Sidebar first in the DOM so phones see Download before the README;
            on large screens it sits in the right column and stays in view. */}
        <aside
          aria-label="Plugin details"
          className="space-y-4 lg:sticky lg:top-20 lg:col-start-2 lg:row-start-1 lg:self-start"
        >
          <Card padding="lg">
            {unavailable ? (
              <div role="note" className="rounded-lg border border-warning/50 bg-warning/15 p-3 text-sm text-warning-fg">
                {unavailableMessage(plugin)}
              </div>
            ) : (
              <>
                <a href={downloadUrl} rel="noopener noreferrer" className={buttonStyles('primary', 'lg', 'w-full')}>
                  <Download size={16} aria-hidden="true" />
                  Download {currentTag}
                </a>
                <p className="mt-2 text-center text-xs text-muted-foreground">
                  Comes straight from the plugin&rsquo;s GitHub release.
                </p>
              </>
            )}

            <div className="mt-4 space-y-1.5 border-t border-border pt-4">
              <StatusBadge status={effectiveTier(plugin)} />
              <p className="text-xs leading-5 text-muted-foreground">{verificationDetail(plugin)}</p>
            </div>

            <dl className="mt-4 divide-y divide-border border-t border-border">
              <Fact label="Version">
                <span className="font-mono text-xs">{currentTag}</span>
              </Fact>
              <Fact label="API">{plugin.api.join(', ') || 'Not specified'}</Fact>
              <Fact label={categoryIds.length > 1 ? 'Categories' : 'Category'}>
                <span className="flex flex-wrap justify-end gap-1.5">
                  {categoryIds.map((id) => (
                    <Link key={id} to={`/plugins?category=${encodeURIComponent(id)}`} className={filterLink}>
                      {taxonomy.categoryLabel(id)}
                    </Link>
                  ))}
                </span>
              </Fact>
              {subcategoryIds.length > 0 && (
                <Fact label="Subcategories">
                  <span className="flex flex-wrap justify-end gap-1.5">
                    {subcategoryIds.map((id) => (
                      // The subcategory is opened inside the category it belongs to (the main one if unknown).
                      <Link
                        key={id}
                        to={`/plugins?category=${encodeURIComponent(taxonomy.parentOf(id) ?? plugin.category)}&sub=${encodeURIComponent(id)}`}
                        className={filterLink}
                      >
                        {taxonomy.subcategoryLabel(id)}
                      </Link>
                    ))}
                  </span>
                </Fact>
              )}
              <Fact label={plugin.author.length === 1 ? 'Author' : 'Authors'}>{plugin.author.join(', ') || 'Unknown'}</Fact>
              <Fact label="Downloads">
                <span className="tabular-nums">{downloads.toLocaleString()}</span>{' '}
                {showTotal && (
                  <span className="block text-xs text-muted-foreground tabular-nums">
                    {allVersionsTotal.toLocaleString()} across all versions
                  </span>
                )}
              </Fact>
              <Fact label="Stars">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Star size={13} aria-hidden="true" />
                  {plugin.stargazers_count.toLocaleString()}
                </span>
              </Fact>
              <Fact label="Added">{formatDate(plugin.approved_at)}</Fact>
              {plugin.fork && plugin.forked_from && <Fact label="Forked from">{plugin.forked_from}</Fact>}
            </dl>

            <div className="mt-3 flex flex-col items-start gap-0.5 border-t border-border pt-3">
              <ExternalAnchor href={repoUrl}>Source code</ExternalAnchor>
              <ExternalAnchor href={releasesUrl}>All releases</ExternalAnchor>
            </div>
          </Card>

          {hasVersionList && (
            <Card padding="none">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-5 py-3 text-sm font-medium text-foreground marker:content-none hover:bg-muted/60">
                  Other versions
                  <span className="text-xs font-normal text-muted-foreground">
                    {tags.length + (plugin.dev_build ? 1 : 0)}
                  </span>
                </summary>
                <ul className="divide-y divide-border border-t border-border">
                  {tags.map((tag) => (
                    <li key={tag}>
                      <a
                        href={tag === plugin.tag ? downloadUrl : `${releasesUrl}/tag/${encodeURIComponent(tag)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm text-foreground hover:bg-muted/60"
                      >
                        <span className="font-mono text-xs">{tag}</span>
                        {tag === plugin.tag && <Badge variant="success">Current</Badge>}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                  {plugin.dev_build && (
                    <li>
                      <a
                        href={safeHttpsUrl(plugin.dev_build.download_url, releasesUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-3 px-5 py-2.5 text-sm text-foreground hover:bg-muted/60"
                      >
                        <span className="font-mono text-xs">{plugin.dev_build.tag}</span>
                        <Badge variant="warning">Development build</Badge>
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                  )}
                </ul>
              </details>
            </Card>
          )}
        </aside>

        <section aria-labelledby="readme-heading" className="min-w-0 lg:col-start-1 lg:row-start-1">
          <h2 id="readme-heading" className="mb-4 text-lg font-semibold tracking-tight text-foreground">
            README
          </h2>

          {readmeLoading && (
            <div aria-busy="true" className="space-y-3 rounded-lg border border-border bg-card p-6">
              <span className="sr-only" role="status">
                Loading README
              </span>
              {[70, 100, 90, 55, 80].map((w, i) => (
                <div key={i} aria-hidden="true" className="h-4 animate-pulse rounded bg-muted" style={{ width: `${w}%` }} />
              ))}
            </div>
          )}

          {!readmeLoading && readme && (
            <div className="rounded-lg border border-border bg-card p-5 sm:p-8">
              <ReadmeView source={readme} repoId={repoPath} />
            </div>
          )}

          {!readmeLoading && !readme && readmeError && (
            <Card>
              <p className="text-sm text-muted-foreground">
                This plugin has no README that can be shown here.{' '}
                <a href={repoUrl} target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-2">
                  Read it on GitHub<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}
