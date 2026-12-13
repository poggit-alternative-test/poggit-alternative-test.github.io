import { useState } from 'react';
import type { PluginEntry } from '@/types/plugin';
import { resolveIconUrl } from '@/lib/iconResolver';
import { cn } from '@/lib/cn';

interface PluginIconProps {
  plugin: Pick<PluginEntry, 'id' | 'name' | 'icon_url' | 'icon_path'>;
  /** Tailwind size classes, e.g. "h-10 w-10". */
  className?: string;
}

/** Picks one of the five art colours from the plugin's name (same plugin, same colour, every time). */
function iconColour(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return (Math.abs(h) % 5) + 1; // --art-1..5, the Home hero palette, so it follows light/dark
}

// A "?" drawn with blocks, on a 5 x 7 grid.
const QUESTION_MARK = ['01110', '10001', '00001', '00010', '00100', '00000', '00100'];
const CELL = 4.2;
const GAP = 0.7;
const ORIGIN_X = (40 - (5 * CELL + 4 * GAP)) / 2;
const ORIGIN_Y = (40 - (7 * CELL + 6 * GAP)) / 2;

/**
 * Default icon for a plugin that has none: a block-pixel "?" in the plugin's own colour (like Poggit's
 * default icon, but built from Minecraft-style blocks). Only default icons look like this, so it cannot be
 * mistaken for an icon the author uploaded.
 */
function DefaultIcon({ name, className }: { name: string; className: string }) {
  const base = 'flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted';
  const colour = iconColour(name);
  return (
    <span aria-hidden="true" className={cn(base, className)}>
      <svg viewBox="0 0 40 40" className="h-full w-full">
        <rect width="40" height="40" fill={`rgb(var(--art-${colour}) / 0.12)`} />
        {QUESTION_MARK.flatMap((row, y) =>
          [...row].map((on, x) =>
            on === '1' ? (
              <rect
                key={`${x}-${y}`}
                x={ORIGIN_X + x * (CELL + GAP)}
                y={ORIGIN_Y + y * (CELL + GAP)}
                width={CELL}
                height={CELL}
                rx="0.9"
                fill={`rgb(var(--art-${colour}))`}
              />
            ) : null,
          ),
        )}
      </svg>
    </span>
  );
}

/**
 * Plugin icon with a graceful fallback. Many plugins have no icon file, so the
 * resolved URL often 404s; instead of a broken image we show a block-pixel "?" in the plugin's colour (see DefaultIcon).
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
