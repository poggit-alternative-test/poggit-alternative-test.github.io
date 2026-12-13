import { useState } from 'react';
import type { PluginEntry } from '@/types/plugin';
import { resolveIconUrl } from '@/lib/iconResolver';
import { cn } from '@/lib/cn';
import { SITE_LOGO } from '@/lib/constants';

interface PluginIconProps {
  plugin: Pick<PluginEntry, 'id' | 'name' | 'icon_url' | 'icon_path'>;
  /** Tailwind size classes, e.g. "h-10 w-10". */
  className?: string;
}

/** Picks one of the five art colours from the plugin's name. */
function axolotlColour(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return (Math.abs(h) % 5) + 1; // --art-1..5, the same palette as the Home hero, so it follows light/dark
}

/**
 * The site's own axolotl logo, used as a stencil and filled with the plugin's colour (so it follows
 * light/dark and needs no extra image file).
 */
function DefaultIcon({ name, className }: { name: string; className: string }) {
  const base = 'relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted';
  const mask = `url(${SITE_LOGO}) center / contain no-repeat`;
  return (
    <span aria-hidden="true" className={cn(base, className)}>
      <span
        className="block h-full w-full p-[18%]"
        style={{
          backgroundColor: `rgb(var(--art-${axolotlColour(name)}))`,
          backgroundClip: 'content-box',
          WebkitMask: mask,
          mask,
        }}
      />
      {/* "?" badge: there is no icon for this plugin (like Poggit's default icon) */}
      <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full">
        <circle cx="30" cy="30" r="8" className="fill-card stroke-border" strokeWidth="1.2" />
        <text x="30" y="34.2" textAnchor="middle" fontSize="11.5" fontWeight="700" className="fill-foreground" fontFamily="Inter Variable, system-ui, sans-serif">
          ?
        </text>
      </svg>
    </span>
  );
}

/**
 * Plugin icon with a graceful fallback. Many plugins have no icon file, so the
 * resolved URL often 404s; instead of a broken image we show the axolotl logo with a "?" badge, tinted with a colour that
 * comes from the plugin's name (same plugin, same colour, every time).
 * Decorative: the plugin name is always next to it.
 */
export function PluginIcon({ plugin, className = 'h-10 w-10' }: PluginIconProps) {
  const [failed, setFailed] = useState(false);
  const url = resolveIconUrl(plugin as PluginEntry);
  const base = 'flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted';

  if (failed || !url) return <DefaultIcon name={plugin.name} className={className} />;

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
