import { Download, Star } from 'lucide-react';
import type { PluginEntry } from '@/types/plugin';
import { cn } from '@/lib/cn';
import { formatCount } from '@/lib/format';

type Source = Pick<PluginEntry, 'download_count' | 'download_total' | 'tag' | 'version'>;

/**
 * Download count for lists: the approved version's downloads and, when the plugin has more downloads across all
 * its versions, that total next to it as a comparison ("471 / 2.3K"). The pair is only shown when the total is
 * larger, so a plugin with one release shows a single number. `pair={false}` shows the single number even then
 * (for the smallest cards).
 *
 * Numbers of 1000 and up are abbreviated (1K, 21.8K, 1.5M). The slash and the abbreviation are for the eye:
 * a screen reader and the tooltip get the exact sentence, "4,661 downloads of v3.4.1, 21,802 across all versions".
 */
export function Downloads({
  plugin,
  size = 13,
  pair = true,
  className,
}: {
  plugin: Source;
  size?: number;
  pair?: boolean;
  className?: string;
}) {
  const count = plugin.download_count ?? 0;
  const total = plugin.download_total;
  const showTotal = pair && total != null && total > count;
  const version = plugin.tag || plugin.version;
  const sentence = total != null && total > count
    ? `${count.toLocaleString()} downloads of ${version}, ${total.toLocaleString()} across all versions`
    : `${count.toLocaleString()} downloads`;

  return (
    <span className={cn('inline-flex items-center gap-1 tabular-nums', className)} title={sentence}>
      <Download size={size} aria-hidden="true" />
      <span aria-hidden="true">
        {formatCount(count)}
        {showTotal && ` / ${formatCount(total)}`}
      </span>
      <span className="sr-only">{sentence}</span>
    </span>
  );
}

/** Star count for lists, abbreviated like the downloads; the exact number is in the tooltip and for screen readers. */
export function Stars({ count, size = 13, className }: { count: number; size?: number; className?: string }) {
  const sentence = `${count.toLocaleString()} ${count === 1 ? 'star' : 'stars'}`;
  return (
    <span className={cn('inline-flex items-center gap-1 tabular-nums', className)} title={sentence}>
      <Star size={size} aria-hidden="true" />
      <span aria-hidden="true">{formatCount(count)}</span>
      <span className="sr-only">{sentence}</span>
    </span>
  );
}
