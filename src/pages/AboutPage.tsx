import { useMemo, type ReactNode } from 'react';
import { StatusBadge } from '@/components/ui';
import { useRegistry } from '@/hooks/useRegistry';
import { usePageTitle } from '@/hooks/usePageTitle';
import { ACTIONS_REPO_URL, CONTRIBUTING_URL } from '@/lib/constants';
import { formatRelativeTime } from '@/lib/format';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-7 text-muted-foreground">{children}</div>
    </section>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-link underline underline-offset-2">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

const code = 'rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-foreground';

export function AboutPage() {
  usePageTitle('About');
  const { plugins, loading, error } = useRegistry();

  const stats = useMemo(() => {
    const available = plugins.filter((p) => !p.unavailable);
    const times = plugins.map((p) => Date.parse(p.last_synced_at)).filter((t) => !Number.isNaN(t));
    return {
      plugins: available.length,
      downloads: available.reduce((sum, p) => sum + (p.download_count ?? 0), 0),
      updated: times.length > 0 ? new Date(Math.max(...times)).toISOString() : null,
    };
  }, [plugins]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl font-semibold tracking-tight text-foreground">About</h1>
      <p className="mt-3 text-base leading-7 text-muted-foreground">
        This is a community registry of plugins for Axolotl-PM. It lists plugins and links to them. It doesn&rsquo;t
        build or host them.
      </p>

      <Section title="How a plugin gets listed">
        <ol className="list-decimal space-y-2 pl-6 marker:text-foreground">
          <li>
            The developer forks the registry and adds a small YAML file with the plugin&rsquo;s repository and category.
          </li>
          <li>
            They open a pull request. Automated checks read <span className={code}>plugin.yml</span> and the latest
            release, verify build provenance, and scan the source code.
          </li>
          <li>A maintainer reviews the plugin and approves it. Nothing is approved automatically.</li>
          <li>The plugin appears on this site. Download counts and stars refresh about every 6 hours.</li>
        </ol>
      </Section>

      <Section title="Verified, attested and unverified builds">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <StatusBadge status="verified" />
            <p>
              Two things are both true. The <span className={code}>.phar</span> carries signed build provenance from{' '}
              <ExternalLink href={ACTIONS_REPO_URL}>pmmp-plugin-actions</ExternalLink>, which proves GitHub Actions built
              it from the listed repository. And the release is <em>immutable</em>: GitHub locks it, so its files
              can&rsquo;t be replaced or deleted after a maintainer reviewed it.
            </p>
          </div>
          <div className="space-y-1.5">
            <StatusBadge status="attested" />
            <p>
              The signed build provenance is there, but the release is not immutable, so its owner could still replace
              the file after review. The registry compares the file with the one that was reviewed every 6 hours and
              takes the plugin offline if it changes, but that is detection, not prevention: someone who downloads in
              between could get a changed file. The plugin page shows how long ago the file was last checked.
            </p>
          </div>
          <div className="space-y-1.5">
            <StatusBadge status="unverified" />
            <p>
              There is no signed build provenance, so nothing shows the file matches the source code. That can still be
              fine, so review the source before installing.
            </p>
          </div>
        </div>
        <p>A release published by the GitHub Actions bot is not treated as proof. Only signed provenance counts.</p>
        <p>
          The registry also remembers the checksum of the file it approved. If that file ever changes, the plugin is
          taken offline until a maintainer reviews it again.
        </p>
      </Section>

      <Section title="What the registry doesn&rsquo;t do">
        <ul className="list-disc space-y-2 pl-6 marker:text-foreground">
          <li>It doesn&rsquo;t host plugin files. Every download goes to the plugin&rsquo;s own GitHub release.</li>
          <li>It doesn&rsquo;t run plugin code. It only reads <span className={code}>plugin.yml</span> and the README.</li>
          <li>It doesn&rsquo;t approve anything on its own. A person reviews every submission.</li>
        </ul>
      </Section>

      <Section title="Requirements">
        <ul className="list-disc space-y-2 pl-6 marker:text-foreground">
          <li>A public GitHub repository with a valid <span className={code}>plugin.yml</span> at its root.</li>
          <li>
            At least one stable release (not a pre-release) with a <span className={code}>.phar</span> attached.
          </li>
        </ul>
        <p>
          Read the <ExternalLink href={CONTRIBUTING_URL}>submission guide</ExternalLink> for the file format and
          categories.
        </p>
      </Section>

      <Section title="Registry status">
        {loading && <p>Loading&hellip;</p>}
        {!loading && error && <p>The registry status isn&rsquo;t available right now.</p>}
        {!loading && !error && (
          <>
            <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-sm">
              <dt>Plugins</dt>
              <dd className="tabular-nums text-foreground">{stats.plugins.toLocaleString()}</dd>
              <dt>Downloads</dt>
              <dd className="tabular-nums text-foreground">{stats.downloads.toLocaleString()}</dd>
              <dt>Updated</dt>
              <dd className="text-foreground">
                {stats.updated ? (
                  <time
                    dateTime={stats.updated}
                    title={`${new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(stats.updated))} UTC`}
                  >
                    {formatRelativeTime(stats.updated)}
                  </time>
                ) : (
                  'Not yet'
                )}
              </dd>
            </dl>
            <p className="text-sm">
              &ldquo;Updated&rdquo; is the last time any plugin&rsquo;s data changed. The registry checks every 6 hours but
              only saves when something is different.
            </p>
          </>
        )}
      </Section>
    </div>
  );
}
