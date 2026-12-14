import type { PluginEntry } from '@/types/plugin';

type RepoSource = Pick<PluginEntry, 'id' | 'repo_url'>;

const GITHUB = /^https:\/\/github\.com\/([A-Za-z0-9][A-Za-z0-9-]*)\/([A-Za-z0-9_.-]+)\/?$/;

/**
 * The plugin's repository as `owner/repo` under its CURRENT name.
 *
 * A plugin's `id` is the key it was approved under and never changes, but its repository can be renamed or
 * transferred (the registry follows it and updates `repo_url`), and the old name may later belong to somebody
 * else. So every link to GitHub, the README and the icon must come from `repo_url`, never from `id`. The id is
 * only a fallback for an entry whose `repo_url` is missing or not a plain GitHub repository URL.
 */
export function repoPathOf(plugin: RepoSource): string {
  const m = GITHUB.exec((plugin.repo_url ?? '').trim());
  return m ? `${m[1]}/${m[2]}` : plugin.id;
}

/** True when `slug` (from a /plugins/<slug> URL) names this plugin: by its id, or by its current repository name. */
export function matchesPluginSlug(plugin: RepoSource, slug: string): boolean {
  const wanted = slug.toLowerCase();
  return plugin.id.toLowerCase() === wanted || repoPathOf(plugin).toLowerCase() === wanted;
}
