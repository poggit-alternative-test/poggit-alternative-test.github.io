import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Download, Star } from 'lucide-react';
import type { PluginEntry } from '../types/plugin';
import { CATEGORY_LABELS } from '../types/plugin';
import { Badge, FeaturedBadge, ForkBadge } from './Badge';
import { resolveIconUrl } from '../lib/iconResolver';
import { formatAuthors } from '../lib/format';

interface PluginCardProps {
  plugin: PluginEntry;
}

export function PluginCard({ plugin }: PluginCardProps) {
  const iconUrl = resolveIconUrl(plugin);
  const isUnavailable = plugin.unavailable === true;
  const [isHovered, setIsHovered] = useState(false);
  const [iconError, setIconError] = useState(false);

  // Theme-aware colors
  const borderColor = 'var(--color-border)';
  const cardBg = 'var(--color-surface)';
  const hoverBorderColor = 'rgba(6, 182, 212, 0.4)';
  const hoverShadow = 'var(--color-brand) 0px 4px 20px -4px, rgba(0, 0, 0, 0.15) 0px 8px 24px -4px';
  const textPrimary = 'var(--color-text-primary)';
  const textSecondary = 'var(--color-text-secondary)';
  const textMuted = 'var(--color-text-muted)';
  const accentColor = '#06B6D4';

  return (
    <Link
      to={`/plugins/${encodeURIComponent(plugin.id)}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="plugin-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        borderRadius: '16px',
        border: `1px solid ${isUnavailable ? 'rgba(255,255,255,0.03)' : (isHovered ? hoverBorderColor : borderColor)}`,
        padding: '16px',
        backgroundColor: cardBg,
        backdropFilter: 'blur(12px)',
        textDecoration: 'none',
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: isUnavailable ? 0.6 : 1,
        transform: isHovered && !isUnavailable ? 'translateY(-4px) scale(1.01)' : 'translateY(0) scale(1)',
        boxShadow: isHovered && !isUnavailable ? hoverShadow : 'none',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Glow effect on hover */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '1px',
          background: isHovered ? `linear-gradient(90deg, transparent, ${accentColor}, transparent)` : 'transparent',
          transition: 'all 0.3s ease',
        }}
      />

      {/* Header row: icon + name + badges */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        {/* Icon */}
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            border: `1px solid ${isHovered ? hoverBorderColor : borderColor}`,
            backgroundColor: 'var(--color-surface-2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            flexShrink: 0,
            transition: 'all 0.25s ease',
          }}
        >
          {iconUrl && !iconError ? (
            <img
              src={iconUrl}
              alt={`${plugin.name} icon`}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              loading="lazy"
              onError={() => setIconError(true)}
            />
          ) : (
            <span style={{ fontSize: '20px' }} aria-hidden="true">
              🧩
            </span>
          )}
        </div>

        {/* Name + meta */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ minWidth: 0 }}>
              <span
                title={plugin.name}
                style={{
                  display: 'block',
                  fontSize: '15px',
                  fontWeight: 600,
                  color: textPrimary,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {plugin.name}
              </span>
              <p style={{
                fontSize: '12px',
                color: textMuted,
                marginTop: '2px'
              }}>
                by {formatAuthors(plugin.author)}
              </p>
            </div>
            {plugin.featured && (
              <FeaturedBadge />
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {plugin.description && (
        <p
          style={{
            fontSize: '13px',
            color: textSecondary,
            lineHeight: 1.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {plugin.description}
        </p>
      )}

      {/* Footer: fork badge + tier badge + category + version */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {plugin.fork && <ForkBadge forkedFrom={plugin.forked_from} />}
        <Badge tier={plugin.build_tier} />
        <span
          style={{
            borderRadius: '9999px',
            paddingLeft: '8px',
            paddingRight: '8px',
            paddingTop: '2px',
            paddingBottom: '2px',
            fontSize: '11px',
            fontWeight: 500,
            backgroundColor: 'var(--color-surface-2)',
            color: textMuted,
            border: `1px solid ${borderColor}`,
          }}
        >
          {CATEGORY_LABELS[plugin.category]}
        </span>
        <span style={{
          marginLeft: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '12px',
          color: textMuted,
          fontFamily: 'monospace',
        }}>
          {plugin.tag || `v${plugin.version}`}
        </span>
      </div>

      {/* Stats row: downloads + stars */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        paddingTop: '8px',
        borderTop: `1px solid ${borderColor}`,
      }}>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          fontSize: '13px',
          color: textMuted,
        }}>
          <Download size={13} />
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {plugin.download_count != null ? plugin.download_count.toLocaleString() : '0'}
            {plugin.download_total != null && plugin.download_total !== plugin.download_count && (
              <span style={{ color: textMuted }}>
                {' '}/{' '}
                <span style={{ opacity: 0.7 }}>{plugin.download_total.toLocaleString()}</span>
              </span>
            )}
          </span>
        </span>
        <span style={{
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          fontSize: '13px',
          color: textMuted,
        }}>
          <Star size={13} style={{ fill: 'currentColor' }} />
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {plugin.stargazers_count >= 0 ? plugin.stargazers_count.toLocaleString() : '0'}
          </span>
        </span>
      </div>
    </Link>
  );
}
