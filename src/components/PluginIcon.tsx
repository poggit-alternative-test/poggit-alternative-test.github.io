import { useState } from 'react';
import type { PluginEntry } from '@/types/plugin';
import { resolveIconUrl } from '@/lib/iconResolver';
import { cn } from '@/lib/cn';

interface PluginIconProps {
  plugin: Pick<PluginEntry, 'id' | 'name' | 'icon_url' | 'icon_path'>;
  /** Tailwind size classes, e.g. "h-10 w-10". */
  className?: string;
}

/**
 * Plugin icon with a graceful fallback. Many plugins have no icon file, so the
 * resolved URL often 404s; instead of a broken image we show the plugin's initial.
 * Decorative: the plugin name is always next to it.
 */
export function PluginIcon({ plugin, className = 'h-10 w-10' }: PluginIconProps) {
  const [failed, setFailed] = useState(false);
  const url = resolveIconUrl(plugin as PluginEntry);
  const base = 'flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted';

  if (failed || !url) {
    return (
      <span aria-hidden="true" className={cn(base, 'text-sm font-semibold text-muted-foreground', className)}>
        {plugin.name.trim().charAt(0).toUpperCase() || '?'}
      </span>
    );
  }

  return (
    <span className={cn(base, className)}>
      <img
        src={url}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  );
}
