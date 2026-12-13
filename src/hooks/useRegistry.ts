/**
 * Fetch and cache the plugin registry index from GitHub.
 *
 * Uses /HEAD/ so GitHub resolves the default branch server-side —
 * no API call needed to look up the branch name.
 *
 * The request is shared at module level: every page/component that calls
 * useRegistry() during the same visit reuses one in-flight/finished request
 * instead of re-downloading index.json on each navigation. A failed request
 * is dropped from the cache so the next mount retries.
 */

import { useState, useEffect } from 'react';
import type { PluginEntry } from '@/types/plugin';
import { REGISTRY_INDEX_URL } from '@/lib/constants';

interface UseRegistryResult {
  plugins: PluginEntry[];
  loading: boolean;
  error: string | null;
}

/** Featured first (newest featured_marked_at first), then newest approved_at first. */
function sortPlugins(data: PluginEntry[]): PluginEntry[] {
  return [...data].sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;

    if (a.featured && b.featured) {
      const aTime = a.featured_marked_at ? new Date(a.featured_marked_at).getTime() : 0;
      const bTime = b.featured_marked_at ? new Date(b.featured_marked_at).getTime() : 0;
      return bTime - aTime;
    }

    return new Date(b.approved_at).getTime() - new Date(a.approved_at).getTime();
  });
}

async function loadRegistry(): Promise<PluginEntry[]> {
  // `npm run dev:mock`: fictional sample plugins. __USE_MOCK__ is a build-time `false` in
  // production, so this branch and the sample data never reach the shipped bundle.
  if (__USE_MOCK__) {
    const { MOCK_PLUGINS } = await import('@/dev/mock-registry');
    return sortPlugins(MOCK_PLUGINS);
  }

  const response = await fetch(REGISTRY_INDEX_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch registry (HTTP ${response.status})`);
  }

  const data: unknown = await response.json();
  // data/index.json is a flat array of entries.
  if (!Array.isArray(data)) {
    throw new Error('Invalid registry data format');
  }
  return sortPlugins(data as PluginEntry[]);
}

let registryRequest: Promise<PluginEntry[]> | null = null;
/** The index once it has loaded, so pages that mount later can render it on their very first paint. */
let loadedPlugins: PluginEntry[] | null = null;

function getRegistry(): Promise<PluginEntry[]> {
  if (!registryRequest) {
    registryRequest = loadRegistry()
      .then((data) => {
        loadedPlugins = data;
        return data;
      })
      .catch((err) => {
        registryRequest = null; // allow a retry on the next mount
        throw err;
      });
  }
  return registryRequest;
}

export function useRegistry(): UseRegistryResult {
  // Start from the already-loaded index when there is one. Starting empty on every page made each
  // navigation flash a skeleton, restored scroll positions to a too-short page (Back landed near the
  // top), and meant the new page's <h1> did not exist yet when focus had to move to it.
  const [plugins, setPlugins] = useState<PluginEntry[]>(loadedPlugins ?? []);
  const [loading, setLoading] = useState(loadedPlugins === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getRegistry()
      .then((data) => {
        if (cancelled) return;
        setPlugins(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load plugin registry');
        setPlugins([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { plugins, loading, error };
}
