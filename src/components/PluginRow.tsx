import { Link } from 'react-router-dom';
import { Download, Star } from 'lucide-react';
import type { PluginEntry } from '@/types/plugin';
import { useTaxonomy } from '@/contexts/TaxonomyContext';
import { formatAuthors, stripMarkdown } from '@/lib/format';
import { Badge, StatusBadge } from '@/components/ui';
import { PluginIcon } from '@/components/PluginIcon';
import { effectiveTier } from '@/lib/verification';
import { categoryText } from '@/lib/taxonomy';

/** One plugin in the list: a single link, scannable left to right. */
export function PluginRow({ plugin }: { plugin: PluginEntry }) {
  const { categoryLabel } = useTaxonomy();
  const downloads = plugin.download_count ?? 0;
  const version = plugin.tag || plugin.version;
  const downloadsTitle =
    plugin.download_total != null && plugin.download_total !== plugin.download_count
      ? `${downloads.toLocaleString()} downloads of ${version}, ${plugin.download_total.toLocaleString()} across all versions`
      : `${downloads.toLocaleString()} downloads`;

  return (
    <li>
      <Link
        to={`/plugins/${encodeURIComponent(plugin.id)}`}
        className="flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60 sm:gap-4"
      >
        <PluginIcon plugin={plugin} className="mt-0.5 h-10 w-10" />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-foreground">{plugin.name}</span>
            <span className="font-mono text-xs text-muted-foreground">{version}</span>
            {plugin.featured && <Badge variant="info">Featured</Badge>}
            {plugin.fork && (
              <Badge title={plugin.forked_from ? `Forked from ${plugin.forked_from}` : 'Forked repository'}>Fork</Badge>
            )}
          </div>

          {plugin.description && (
            <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground sm:line-clamp-1">
              {stripMarkdown(plugin.description)}
            </p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>by {formatAuthors(plugin.author)}</span>
            <span>{categoryText(plugin, categoryLabel)}</span>
            {plugin.api.length > 0 && <span>API {plugin.api.join(', ')}</span>}
            {/* Small screens: stats live in the meta line instead of a right column. */}
            <span className="inline-flex items-center gap-1 tabular-nums sm:hidden" title={downloadsTitle}>
              <Download size={12} aria-hidden="true" />
              {downloads.toLocaleString()}
              <span className="sr-only"> downloads</span>
            </span>
          </div>
        </div>

        <div className="hidden shrink-0 flex-col items-end gap-1.5 self-center sm:flex">
          <StatusBadge status={effectiveTier(plugin)} />
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 tabular-nums" title={downloadsTitle}>
              <Download size={14} aria-hidden="true" />
              {downloads.toLocaleString()}
              <span className="sr-only"> downloads</span>
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Star size={14} aria-hidden="true" />
              {plugin.stargazers_count.toLocaleString()}
              <span className="sr-only"> stars</span>
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}

const listClass = 'divide-y divide-border overflow-hidden rounded-lg border border-border bg-card';

/** The bordered, divided list that holds PluginRow items. */
export function PluginRowList({ plugins }: { plugins: PluginEntry[] }) {
  return (
    <ul className={listClass}>
      {plugins.map((plugin) => (
        <PluginRow key={plugin.id} plugin={plugin} />
      ))}
    </ul>
  );
}

/** Placeholder rows shown while the registry index loads. */
export function PluginRowSkeletonList({ count = 5 }: { count?: number }) {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Loading plugins
      </span>
      <ul className={listClass} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="flex items-start gap-4 px-4 py-3.5">
            <div className="mt-0.5 h-10 w-10 shrink-0 animate-pulse rounded-lg bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 animate-pulse rounded bg-muted" />
              <div className="h-3.5 w-full max-w-md animate-pulse rounded bg-muted" />
              <div className="h-3 w-56 animate-pulse rounded bg-muted" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
