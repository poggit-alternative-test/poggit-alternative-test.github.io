import { Link } from 'react-router-dom';
import { Download, Star } from 'lucide-react';
import type { PluginEntry } from '@/types/plugin';
import { CATEGORY_LABELS } from '@/types/plugin';
import { formatAuthors } from '@/lib/format';
import { Badge, StatusBadge } from '@/components/ui';
import { PluginIcon } from '@/components/PluginIcon';

/** One plugin in the list: a single link, scannable left to right. */
export function PluginRow({ plugin }: { plugin: PluginEntry }) {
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
            <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground sm:line-clamp-1">{plugin.description}</p>
          )}

          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>by {formatAuthors(plugin.author)}</span>
            <span>{CATEGORY_LABELS[plugin.category]}</span>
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
          <StatusBadge status={plugin.build_tier} />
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
