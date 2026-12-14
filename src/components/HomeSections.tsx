import { Link } from 'react-router-dom';
import { Download, Star } from 'lucide-react';
import type { PluginEntry } from '@/types/plugin';
import { useTaxonomy } from '@/contexts/TaxonomyContext';
import { formatAuthors, stripMarkdown } from '@/lib/format';
import { effectiveTier } from '@/lib/verification';
import { categoryText } from '@/lib/taxonomy';
import { Badge, StatusBadge } from '@/components/ui';
import { PluginIcon } from '@/components/PluginIcon';

const pluginPath = (plugin: PluginEntry) => `/plugins/${encodeURIComponent(plugin.id)}`;

function Stats({ plugin, size = 13 }: { plugin: PluginEntry; size?: number }) {
  const downloads = plugin.download_count ?? 0;
  return (
    <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1 tabular-nums">
        <Download size={size} aria-hidden="true" />
        {downloads.toLocaleString()}
        <span className="sr-only"> downloads</span>
      </span>
      <span className="inline-flex items-center gap-1 tabular-nums">
        <Star size={size} aria-hidden="true" />
        {plugin.stargazers_count.toLocaleString()}
        <span className="sr-only"> stars</span>
      </span>
    </div>
  );
}

/* ── Recently added: small cards, 4 across ─────────────────────────────────────────────────── */

function PluginMiniCard({ plugin, hiddenOnPhones }: { plugin: PluginEntry; hiddenOnPhones: boolean }) {
  const { categoryLabel } = useTaxonomy();
  const version = plugin.tag || plugin.version;
  return (
    <li className={hiddenOnPhones ? 'hidden sm:flex' : 'flex'}>
      <Link
        to={pluginPath(plugin)}
        className="flex w-full flex-col gap-1.5 rounded-lg border border-border bg-card p-3 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
      >
        <div className="flex items-center gap-2.5">
          <PluginIcon plugin={plugin} className="h-8 w-8 shrink-0" />
          <div className="flex min-w-0 flex-1 items-baseline gap-2">
            <span className="truncate font-medium text-foreground">{plugin.name}</span>
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{version}</span>
          </div>
        </div>
        <p className="truncate text-[13px] text-muted-foreground">
          {plugin.description ? stripMarkdown(plugin.description) : categoryText(plugin, categoryLabel)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-0.5">
          <StatusBadge status={effectiveTier(plugin)} />
          <span className="ml-auto inline-flex shrink-0 items-center gap-1 text-xs tabular-nums text-muted-foreground">
            <Download size={13} aria-hidden="true" />
            {(plugin.download_count ?? 0).toLocaleString()}
            <span className="sr-only"> downloads</span>
          </span>
        </div>
      </Link>
    </li>
  );
}

const miniGrid = 'grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4';

/** Up to 8 small cards; phones only get the first 4 so the page does not get long. */
export function PluginMiniGrid({ plugins }: { plugins: PluginEntry[] }) {
  return (
    <ul className={miniGrid}>
      {plugins.map((plugin, i) => (
        <PluginMiniCard key={plugin.id} plugin={plugin} hiddenOnPhones={i >= 4} />
      ))}
    </ul>
  );
}

export function PluginMiniSkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Loading plugins
      </span>
      <ul className={miniGrid} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className={`flex-col gap-2 rounded-lg border border-border bg-card p-3 ${i >= 4 ? 'hidden sm:flex' : 'flex'}`}>
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 animate-pulse rounded-lg bg-muted" />
              <div className="h-4 w-28 animate-pulse rounded bg-muted" />
            </div>
            <div className="h-3.5 w-full animate-pulse rounded bg-muted" />
            <div className="h-5 w-24 animate-pulse rounded bg-muted" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Featured: one plugin in the spotlight, the rest in a short list ───────────────────────── */

function SpotlightCard({ plugin }: { plugin: PluginEntry }) {
  const { categoryLabel } = useTaxonomy();
  const version = plugin.tag || plugin.version;
  return (
    <Link
      to={pluginPath(plugin)}
      className="flex h-full flex-col gap-3 rounded-lg border border-border bg-card bg-[radial-gradient(circle_at_100%_0%,rgb(var(--art-1)/0.16),transparent_55%)] p-5 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
    >
      <div className="flex items-center gap-3.5">
        <PluginIcon plugin={plugin} className="h-14 w-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="break-words text-xl font-semibold tracking-tight text-foreground">{plugin.name}</h3>
            <span className="font-mono text-xs text-muted-foreground">{version}</span>
            <Badge variant="info">Featured</Badge>
          </div>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            by {formatAuthors(plugin.author)} · {categoryText(plugin, categoryLabel)}
          </p>
        </div>
      </div>
      {plugin.description && (
        <p className="line-clamp-4 text-[15px] leading-6 text-muted-foreground">{stripMarkdown(plugin.description)}</p>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <StatusBadge status={effectiveTier(plugin)} />
        <Stats plugin={plugin} size={14} />
      </div>
    </Link>
  );
}

function CompactRow({ plugin }: { plugin: PluginEntry }) {
  const { categoryLabel } = useTaxonomy();
  const version = plugin.tag || plugin.version;
  return (
    <li>
      <Link
        to={pluginPath(plugin)}
        className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 transition-colors hover:bg-muted/60 focus-visible:bg-muted/60"
      >
        <PluginIcon plugin={plugin} className="h-9 w-9 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="truncate font-medium text-foreground">{plugin.name}</span>
            <span className="shrink-0 font-mono text-xs text-muted-foreground">{version}</span>
          </div>
          <p className="truncate text-[13px] text-muted-foreground">
            {plugin.description ? stripMarkdown(plugin.description) : categoryText(plugin, categoryLabel)}
          </p>
        </div>
        <div className="hidden shrink-0 sm:block">
          <StatusBadge status={effectiveTier(plugin)} />
        </div>
      </Link>
    </li>
  );
}

/** Newest featured plugin large, up to 4 more in a list beside it. With one plugin, it is the whole section. */
export function FeaturedSpotlight({ plugins }: { plugins: PluginEntry[] }) {
  const [first, ...rest] = plugins;
  if (!first) return null;
  const others = rest.slice(0, 4);
  return (
    <div className={others.length > 0 ? 'grid grid-cols-1 gap-3 lg:grid-cols-[1.15fr_1fr]' : ''}>
      <SpotlightCard plugin={first} />
      {others.length > 0 && (
        <ul className="grid grid-cols-1 content-start gap-2">
          {others.map((plugin) => (
            <CompactRow key={plugin.id} plugin={plugin} />
          ))}
        </ul>
      )}
    </div>
  );
}
