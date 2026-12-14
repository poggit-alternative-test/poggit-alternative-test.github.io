import { Link } from 'react-router-dom';
import type { PluginEntry } from '@/types/plugin';
import { useTaxonomy } from '@/contexts/TaxonomyContext';
import { formatAuthors, stripMarkdown } from '@/lib/format';
import { Badge, StatusBadge } from '@/components/ui';
import { PluginIcon } from '@/components/PluginIcon';
import { Downloads, Stars } from '@/components/Downloads';
import { effectiveTier } from '@/lib/verification';
import { categoryText } from '@/lib/taxonomy';

/** One plugin as a compact card, for the grid view: a single link, same facts as PluginRow in less room. */
export function PluginCard({ plugin }: { plugin: PluginEntry }) {
  const { categoryLabel } = useTaxonomy();
  const version = plugin.tag || plugin.version;

  return (
    <li className="flex">
      <Link
        to={`/plugins/${encodeURIComponent(plugin.id)}`}
        className="flex w-full flex-col gap-2 rounded-lg border border-border bg-card p-3.5 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
      >
        <div className="flex items-center gap-3">
          <PluginIcon plugin={plugin} className="h-9 w-9 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <span className="truncate font-medium text-foreground">{plugin.name}</span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{version}</span>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              by {formatAuthors(plugin.author)} · {categoryText(plugin, categoryLabel)}
            </p>
          </div>
        </div>

        <p className="line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">
          {plugin.description ? stripMarkdown(plugin.description) : ''}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <StatusBadge status={effectiveTier(plugin)} />
            {plugin.featured && <Badge variant="info">Featured</Badge>}
            {plugin.fork && (
              <Badge title={plugin.forked_from ? `Forked from ${plugin.forked_from}` : 'Forked repository'}>Fork</Badge>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
            <Downloads plugin={plugin} size={13} />
            <Stars count={plugin.stargazers_count} size={13} />
          </div>
        </div>
      </Link>
    </li>
  );
}

const gridClass = 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3';

/** The grid that holds PluginCard items (one column on phones). */
export function PluginCardGrid({ plugins }: { plugins: PluginEntry[] }) {
  return (
    <ul className={gridClass}>
      {plugins.map((plugin) => (
        <PluginCard key={plugin.id} plugin={plugin} />
      ))}
    </ul>
  );
}
