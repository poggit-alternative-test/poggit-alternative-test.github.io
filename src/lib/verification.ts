import type { BuildTier, PluginEntry } from '@/types/plugin';
import { formatDate } from '@/lib/format';

type Checks = Pick<PluginEntry, 'build_tier' | 'attested' | 'immutable' | 'attestation_checked_at'>;

/**
 * The badge to show. "Verified build" needs BOTH signed build provenance and an immutable release
 * (a release whose files can no longer be replaced after it was reviewed). Entries approved before the
 * registry recorded immutability have no `immutable` value, so they show as Unverified until they are
 * backfilled or re-approved, even though their stored `build_tier` says "verified".
 *
 * There is never "no badge": a plugin that is not proven verified is Unverified. That includes a `build_tier`
 * of null (never checked), which the registry itself does not produce today but older data may contain.
 */
export function effectiveTier(plugin: Checks): BuildTier {
  return plugin.build_tier === 'verified' && plugin.immutable === true ? 'verified' : 'unverified';
}

/** One plain sentence saying why the badge is what it is, and what to do about it. */
export function verificationDetail(plugin: Checks): string {
  const tier = effectiveTier(plugin);
  if (plugin.build_tier == null) {
    return "The registry has no record of checking this plugin's build, so it is listed as Unverified. Review the source code before installing.";
  }
  if (tier === 'verified') {
    const checked = plugin.attestation_checked_at ? ` Checked ${formatDate(plugin.attestation_checked_at)}.` : '';
    return `Built by GitHub Actions with signed build provenance, from an immutable release, so the reviewed file can't be replaced.${checked}`;
  }

  // Legacy entries stored build_tier "verified" before `attested` existed.
  const attested = plugin.attested === true || (plugin.attested == null && plugin.build_tier === 'verified');
  if (attested && plugin.immutable === false) {
    return 'Signed build provenance, but the release is not immutable: its owner can still replace the file after review. Review the source code before installing.';
  }
  if (attested) {
    return "Signed build provenance, but the registry hasn't checked yet whether the release is immutable. Review the source code before installing.";
  }
  if (plugin.immutable === true) {
    return 'The release is immutable, but there is no signed build provenance. Review the source code before installing.';
  }
  return 'No signed build provenance, and the release can still be changed by its owner. Review the source code before installing.';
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
