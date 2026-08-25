import { CheckCircle2, AlertTriangle, GitFork } from 'lucide-react';
import type { BuildTier } from '../types/plugin';

/**
 * Renders the build-tier badge for a plugin.
 * Returns null when build_tier is null (unknown / unavailable).
 */
export function Badge({ tier }: { tier: BuildTier }) {
  if (tier === null) return null;

  switch (tier) {
    case 'verified':
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            borderRadius: '9999px',
            paddingLeft: '8px',
            paddingRight: '8px',
            paddingTop: '2px',
            paddingBottom: '2px',
            fontSize: '11px',
            fontWeight: 500,
            backgroundColor: '#D1FAE5',
            color: '#065F46',
            border: '1px solid #6EE7B7',
          }}
        >
          <CheckCircle2 size={12} />
          Verified
        </span>
      );
    case 'unverified':
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            borderRadius: '9999px',
            paddingLeft: '8px',
            paddingRight: '8px',
            paddingTop: '2px',
            paddingBottom: '2px',
            fontSize: '11px',
            fontWeight: 500,
            backgroundColor: '#FEF3C7',
            color: '#92400E',
            border: '1px solid #FCD34D',
          }}
        >
          <AlertTriangle size={12} />
          Unverified
        </span>
      );
    default:
      return null;
  }
}

/**
 * Renders the featured badge for a plugin.
 * Elegant green badge to stand out from other badges.
 */
export function FeaturedBadge() {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        borderRadius: '6px',
        paddingLeft: '8px',
        paddingRight: '8px',
        paddingTop: '3px',
        paddingBottom: '3px',
        fontSize: '11px',
        fontWeight: 600,
        backgroundColor: 'transparent',
        color: '#16A34A',
        border: '1.5px solid #16A34A',
        letterSpacing: '0.3px',
      }}
    >
      Featured
    </span>
  );
}

/**
 * Renders the fork badge for a plugin submitted from a fork.
 * Shows the original repo it was forked from.
 */
export function ForkBadge({ forkedFrom }: { forkedFrom: string | null }) {
  return (
    <span
      title={forkedFrom ? `Forked from ${forkedFrom}` : 'Forked repository'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        borderRadius: '9999px',
        paddingLeft: '8px',
        paddingRight: '8px',
        paddingTop: '2px',
        paddingBottom: '2px',
        fontSize: '11px',
        fontWeight: 500,
        backgroundColor: '#FFF7ED',
        color: '#C2410C',
        border: '1px solid #FDBA74',
      }}
    >
      <GitFork size={12} />
      Fork
    </span>
  );
}
