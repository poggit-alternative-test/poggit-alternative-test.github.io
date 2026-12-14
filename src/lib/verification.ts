import type { BuildTier, PluginEntry } from '@/types/plugin';
import { formatDate, timeAgo } from '@/lib/format';

type Checks = Pick<PluginEntry, 'build_tier' | 'attested' | 'immutable' | 'attestation_checked_at' | 'last_synced_at'>;

/**
 * The badge to show (ARCHITECTURE section 5.4):
 *   Verified build  signed build provenance AND an immutable release (GitHub guarantees the file cannot change)
 *   Attested build  signed build provenance, but a mutable release (the registry can detect a change, not prevent it)
 *   Unverified      no valid signed build provenance (an immutable release alone proves nothing about the source)
 *
 * An entry stored as "verified" before the registry recorded immutability only had its attestation checked (the
 * old rule), so until `immutable` is recorded it is shown as Attested, never as Verified and never as Unverified.
 * There is never "no badge": a build_tier of null (older data) is Unverified.
 */
export function effectiveTier(plugin: Checks): BuildTier {
  const stored = plugin.build_tier;
  if (stored == null) return 'unverified';
  if (plugin.attested === false) return 'unverified'; // the recorded facts say there is no valid attestation
  if (stored === 'verified') return plugin.immutable === true ? 'verified' : 'attested';
  if (stored === 'attested') return 'attested';
  return 'unverified';
}

/** One or two plain sentences saying why the badge is what it is, and what to do about it. */
export function verificationDetail(plugin: Checks, now: number = Date.now()): string {
  const tier = effectiveTier(plugin);
  if (plugin.build_tier == null) {
    return "The registry has no record of checking this plugin's build, so it is listed as Unverified. Review the source code before installing.";
  }
  if (tier === 'verified') {
    const checked = plugin.attestation_checked_at ? ` Checked ${formatDate(plugin.attestation_checked_at)}.` : '';
    return `Built by GitHub Actions with signed build provenance, from an immutable release, so the reviewed file can't be replaced.${checked}`;
  }
  if (tier === 'attested') {
    const reason =
      plugin.immutable === false
        ? 'but the release is not immutable, so its owner could still replace the file after review.'
        : 'but the registry has not recorded yet whether the release is immutable, so its owner may still be able to replace the file.';
    const checked = plugin.last_synced_at ? ` File last checked ${timeAgo(plugin.last_synced_at, now)}.` : '';
    return (
      `Built by GitHub Actions with signed build provenance, ${reason} ` +
      'The registry compares the file with the one that was reviewed every 6 hours and takes the plugin offline if it changes, ' +
      `but someone who downloads in between could get a changed file.${checked}`
    );
  }
  if (plugin.immutable === true) {
    return 'The release is immutable, but there is no signed build provenance, so nothing shows the file matches the source code. Review the source code before installing.';
  }
  return 'No signed build provenance. Review the source code before installing.';
}

/** Explains why a plugin can't be downloaded right now. */
export function unavailableMessage(plugin: Pick<PluginEntry, 'unavailable_reason'>): string {
  switch (plugin.unavailable_reason) {
    case 'asset-changed':
      return 'The file for this version changed after a maintainer reviewed it, so downloading is disabled until it is reviewed again.';
    case 'repo-changed':
      return 'The repository at this name is not the one that was approved (it was created after the approval), so downloading is disabled until a maintainer checks it.';
    case 'repo-missing':
      return "The plugin's repository can't be reached right now (it may be private, renamed or deleted), so downloading is disabled.";
    case 'release-missing':
      return 'The approved release or its file was removed, so downloading is disabled.';
    default:
      return "This plugin is unavailable. Its repository or release can't be reached right now, so downloading is disabled.";
  }
}
