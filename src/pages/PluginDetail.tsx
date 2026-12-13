import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema, type Options as Schema } from 'rehype-sanitize';
import { Github, Download, ArrowLeft, AlertCircle, Loader2, ChevronDown, Star } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Badge, FeaturedBadge, ForkBadge } from '@/components/Badge';
import { CATEGORY_LABELS } from '@/types/plugin';
import { resolveIconUrl } from '@/lib/iconResolver';
import { useRegistry } from '@/hooks/useRegistry';
import { formatAuthors, formatDate } from '@/lib/format';
import type { PluginEntry } from '@/types/plugin';

/**
 * Sanitization schema for README HTML (ARCHITECTURE §6.1).
 *
 * Starts from rehype-sanitize's GitHub-style default schema, which drops
 * <iframe>, <form>, <style>, <base>, <script>, inline `style=`, and all
 * `on*` handlers. The only addition is the `github-alert*` class on <div>,
 * produced by preprocessAlerts() below and consumed by the `div` renderer.
 */
const sanitizeSchema: Schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    div: [
      ...(defaultSchema.attributes?.div ?? []),
      ['className', /^github-alert(-(note|tip|important|warning|caution))?$/],
    ],
  },
};

/** Generate floating bubble particles for background effect */
function generateParticles(count: number, isDark: boolean) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: isDark ? Math.random() * 6 + 3 : Math.random() * 8 + 4,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 10,
    opacity: isDark ? Math.random() * 0.15 + 0.05 : Math.random() * 0.3 + 0.2,
  }));
}

/** Convert GitHub blob URL to raw URL by adding ?raw=true */
function convertToRawUrl(url: string): string {
  if (url.includes('raw.githubusercontent.com') || url.includes('?raw=true')) {
    return url;
  }
  if (url.includes('github.com') && url.includes('/blob/')) {
    return `${url}${url.includes('?') ? '&' : '?'}raw=true`;
  }
  return url;
}

/**
 * GitHub alert styles — mengikuti struktur asli GitHub:
 * border-left berwarna + judul berwarna + ikon, TANPA background fill.
 * Warna diambil dari token resmi GitHub (light theme).
 */
const ALERT_STYLES: Record<string, { color: string; label: string }> = {
  note: { color: '#0969DA', label: 'Note' },
  tip: { color: '#1A7F37', label: 'Tip' },
  important: { color: '#8250DF', label: 'Important' },
  warning: { color: '#9A6700', label: 'Warning' },
  caution: { color: '#CF222E', label: 'Caution' },
};

/** Ikon kecil ala octicon, dibuat manual (bukan hasil salin dari library) */
function AlertIcon({ type, color }: { type: string; color: string }) {
  const common = { width: 16, height: 16, viewBox: '0 0 16 16', style: { flexShrink: 0 } };
  switch (type) {
    case 'tip':
      return (
        <svg {...common}>
          <path
            d="M8 1.5c-2.2 0-4 1.7-4 3.9 0 1.4.7 2.4 1.5 3.2.5.5.8 1 .9 1.6h3.2c.1-.6.4-1.1.9-1.6.8-.8 1.5-1.8 1.5-3.2 0-2.2-1.8-3.9-4-3.9z"
            fill="none" stroke={color} strokeWidth="1.3" strokeLinejoin="round"
          />
          <line x1="6.2" y1="12.2" x2="9.8" y2="12.2" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <line x1="6.6" y1="14" x2="9.4" y2="14" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'important':
      return (
        <svg {...common}>
          <path
            d="M2 3.5c0-.8.7-1.5 1.5-1.5h9c.8 0 1.5.7 1.5 1.5v6c0 .8-.7 1.5-1.5 1.5H6.8L4 13.8V11H3.5C2.7 11 2 10.3 2 9.5v-6z"
            fill="none" stroke={color} strokeWidth="1.3" strokeLinejoin="round"
          />
          <line x1="8" y1="4.6" x2="8" y2="7.2" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="8" cy="9" r="0.15" fill={color} stroke={color} strokeWidth="1.1" />
        </svg>
      );
    case 'warning':
      return (
        <svg {...common}>
          <path
            d="M8 2.2 1.6 13.2c-.3.5.1 1.1.7 1.1h11.4c.6 0 1-.6.7-1.1L8.7 2.2c-.3-.5-1-.5-1.3 0z"
            fill="none" stroke={color} strokeWidth="1.3" strokeLinejoin="round"
          />
          <line x1="8" y1="6.3" x2="8" y2="9.3" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="8" cy="11.6" r="0.2" fill={color} stroke={color} strokeWidth="1.1" />
        </svg>
      );
    case 'caution':
      return (
        <svg {...common}>
          <path
            d="M5.2 1.8h5.6l3.4 3.4v5.6l-3.4 3.4H5.2L1.8 10.8V5.2z"
            fill="none" stroke={color} strokeWidth="1.3" strokeLinejoin="round"
          />
          <line x1="8" y1="5.4" x2="8" y2="8.6" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="8" cy="10.6" r="0.2" fill={color} stroke={color} strokeWidth="1.1" />
        </svg>
      );
    case 'note':
    default:
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="6.3" fill="none" stroke={color} strokeWidth="1.3" />
          <line x1="8" y1="7.2" x2="8" y2="11.2" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <circle cx="8" cy="4.9" r="0.9" fill={color} />
        </svg>
      );
  }
}

/** Preprocess markdown to convert GitHub alerts to HTML */
function preprocessAlerts(markdown: string): string {
  // Fenced code blocks must stay byte-for-byte intact. Splitting with a capture
  // group puts every fenced block at an odd index; only the text between them
  // is rewritten. (Bold/italic are left to react-markdown — rewriting `*`/`_`
  // here used to corrupt code such as `my_var_name`.)
  const parts = markdown.split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)[ \t]*$)/gm);
  return parts.map((part, i) => (i % 2 === 1 ? part : convertAlerts(part))).join('');
}

/** Convert `> [!NOTE]` style blockquotes into <div class="github-alert ..."> */
function convertAlerts(markdown: string): string {
  return markdown.replace(
    /^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*[:.]?\s*\n((?:>.*\n?)+)/gim,
    (match: string, type: string, content: string) => {
      const style = ALERT_STYLES[type.toLowerCase()];
      if (!style) return match;

      // Clean content - remove >  prefixes
      const cleanContent = content
        .split('\n')
        .map((line: string) => line.replace(/^>\s*/, ''))
        .join('\n')
        .trim();

      return `<div class="github-alert github-alert-${type.toLowerCase()}">\n\n${cleanContent}\n\n</div>`;
    }
  );
}

/**
 * Resolve a README-relative URL (e.g. `docs/shot.png`, `./a.md`, `/img/x.png`)
 * against the plugin's repo. Absolute, protocol-relative, hash and mailto URLs
 * are returned untouched. `kind` picks raw content (images) vs the GitHub UI (links).
 */
function resolveRepoUrl(id: string, url: string, kind: 'raw' | 'blob'): string {
  const trimmed = url.trim();
  if (trimmed === '' || trimmed.startsWith('#') || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(trimmed)) {
    return url;
  }
  const clean = trimmed.replace(/^\.?\//, '');
  return kind === 'raw'
    ? `https://raw.githubusercontent.com/${id}/HEAD/${clean}`
    : `https://github.com/${id}/blob/HEAD/${clean}`;
}

interface VersionOption {
  tag: string;
  label: string;
  download_url: string;
  isNightly?: boolean;
}

export function PluginDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { colors, resolvedMode } = useTheme();
  const { plugins, loading, error } = useRegistry();
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [showVersionMenu, setShowVersionMenu] = useState(false);
  const [readme, setReadme] = useState<string | null>(null);
  const [readmeLoading, setReadmeLoading] = useState(false);
  const [readmeError, setReadmeError] = useState(false);
  const [particles, setParticles] = useState(() => generateParticles(20, resolvedMode === 'dark'));

  // Regenerate bubble particles when theme changes
  useEffect(() => {
    setParticles(generateParticles(20, resolvedMode === 'dark'));
  }, [resolvedMode]);

  const plugin: PluginEntry | undefined = plugins.find(
    p => decodeURIComponent(slug ?? '') === p.id,
  );

  // Gaya link ala GitHub: biru khas GitHub + underline
  const markdownLinkStyle: React.CSSProperties = {
    color: '#0969DA',
    textDecoration: 'underline',
    textDecorationColor: 'currentColor',
    textUnderlineOffset: '2px',
  };

  // Keyed on the plugin id (a string), not the plugin object, so the README is
  // only refetched when the user actually navigates to a different plugin.
  const pluginId = plugin?.id;
  useEffect(() => {
    // Always clear the previous plugin's README first, otherwise a failed fetch
    // would keep showing the old plugin's content.
    setReadme(null);
    setReadmeError(false);
    if (!pluginId) return;

    const controller = new AbortController();

    const fetchReadme = async () => {
      setReadmeLoading(true);

      // raw.githubusercontent.com is case-sensitive; READMEs come in several spellings.
      const candidates = ['README.md', 'readme.md', 'Readme.md'];
      try {
        for (const name of candidates) {
          const response = await fetch(
            `https://raw.githubusercontent.com/${pluginId}/HEAD/${name}`,
            { signal: controller.signal },
          );
          if (!response.ok) continue;

          const text = await response.text();
          if (text.length > 100 * 1024) {
            setReadmeError(true);
          } else {
            setReadme(text);
          }
          return;
        }
        setReadmeError(true);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setReadmeError(true);
        }
      } finally {
        if (!controller.signal.aborted) setReadmeLoading(false);
      }
    };

    fetchReadme();
    return () => controller.abort();
  }, [pluginId]);

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingTop: '64px', paddingBottom: '64px' }}>
        <Loader2 size={32} style={{ color: colors.brand, animation: 'spin 0.8s linear infinite', marginBottom: '12px' }} />
        <p style={{ color: colors.textMuted, fontSize: '14px' }}>Loading…</p>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container" style={{ paddingTop: '64px', textAlign: 'center' }}>
        <AlertCircle size={40} style={{ color: '#EF4444', marginBottom: '16px' }} />
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>Failed to load</h1>
        <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '24px' }}>{error}</p>
        <Link to="/plugins" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: colors.brand, fontSize: '14px', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back to plugins
        </Link>
      </div>
    );
  }

  if (!plugin) {
    return (
      <div className="page-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', paddingTop: '64px', paddingBottom: '64px' }}>
        <AlertCircle size={40} style={{ color: colors.textMuted, marginBottom: '16px' }} />
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>Plugin not found</h1>
        <p style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '24px' }}>No plugin with ID <code>{slug}</code> was found in the registry.</p>
        <Link to="/plugins" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: colors.brand, textDecoration: 'none', fontSize: '14px', fontWeight: 500 }}>
          <ArrowLeft size={14} /> Back to plugins
        </Link>
      </div>
    );
  }

  const isUnavailable = plugin.unavailable === true;

  const versionOptions: VersionOption[] = [
    // Only the currently approved tag has a verified .phar URL in the index.
    // For older tags the asset file name is unknown (it is not always
    // "<plugin name>.phar"), so link to that release's page instead of guessing.
    ...(plugin.all_tags ?? []).map(tag => ({
      tag,
      label: tag,
      download_url:
        tag === plugin.tag && plugin.download_url
          ? plugin.download_url
          : `https://github.com/${plugin.id}/releases/tag/${encodeURIComponent(tag)}`,
    })),
    ...(plugin.dev_build ? [{
      tag: plugin.dev_build.tag,
      label: `${plugin.dev_build.tag} (Dev)`,
      download_url: plugin.dev_build.download_url,
      isNightly: true,
    }] : []),
  ];

  const currentTag = plugin.tag || plugin.version;
  const currentDownloadUrl = plugin.download_url || `https://github.com/${plugin.id}/releases/latest`;

  const iconUrl = imgError[plugin.id] ? null : resolveIconUrl(plugin);

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* Background */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          background: resolvedMode === 'dark' ? '#0A0E17' : '#F8FAFC',
          overflow: 'hidden',
          transition: 'background 0.4s ease',
        }}
      >
        {/* Gradient orbs */}
        <div
          style={{
            position: 'absolute',
            width: '150%',
            height: '150%',
            top: '-25%',
            left: '-25%',
            background: resolvedMode === 'dark'
              ? `
              radial-gradient(ellipse 60% 40% at 20% 30%, rgba(8, 77, 230, 0.12) 0%, transparent 50%),
              radial-gradient(ellipse 50% 35% at 80% 60%, rgba(34, 211, 238, 0.08) 0%, transparent 50%)`
              : `
              radial-gradient(ellipse 60% 40% at 20% 30%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
              radial-gradient(ellipse 50% 35% at 80% 60%, rgba(6, 182, 212, 0.06) 0%, transparent 50%)`,
          }}
        />

        {/* Floating bubbles */}
        {particles.map((p) => (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: `${p.left}%`,
              bottom: `-${p.size * 2}px`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              borderRadius: '50%',
              backgroundColor: resolvedMode === 'dark' ? '#22D3EE' : '#3B82F6',
              opacity: p.opacity,
              animation: `bubbleRise ${p.duration}s ease-in infinite`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
        <style>{`
          @keyframes bubbleRise {
            0% { transform: translateY(0) translateX(0); }
            50% { transform: translateY(-55vh) translateX(25px); }
            100% { transform: translateY(-115vh) translateX(-15px); }
          }
        `}</style>
      </div>

      {/* Main Content */}
      <div className="page-container" style={{ position: 'relative', zIndex: 1, maxWidth: '900px', margin: '0 auto', padding: '0 24px' }}>
        <div className="detail-layout">
        <div style={{ width: '100%' }}>
          <Link to="/plugins" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: resolvedMode === 'dark' ? '#64748B' : '#94A3B8', textDecoration: 'none', marginBottom: '24px', transition: 'color 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.color = resolvedMode === 'dark' ? '#F8FAFC' : '#0F172A'}
            onMouseLeave={(e) => e.currentTarget.style.color = resolvedMode === 'dark' ? '#64748B' : '#94A3B8'}>
            <ArrowLeft size={14} /> Back to plugins
          </Link>

          {/* Hero Card */}
          <div style={{ borderRadius: '16px', border: `1px solid ${colors.border}`, backgroundColor: colors.card, padding: '24px', marginBottom: '24px', boxShadow: resolvedMode === 'dark' ? '0 4px 24px rgba(0,0,0,0.25)' : '0 4px 24px rgba(0,0,0,0.06)' }}>
            {/* Header: icon + identity */}
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '14px', border: `1px solid ${colors.border}`, backgroundColor: colors.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                {iconUrl ? (
                  <img src={iconUrl} alt={`${plugin.name} icon`} style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={() => setImgError(e => ({ ...e, [plugin.id]: true }))} />
                ) : (
                  <span style={{ fontSize: '28px' }}>🧩</span>
                )}
              </div>

              <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                      <h1 style={{ fontSize: 'clamp(20px, 4vw, 28px)', fontWeight: 700, color: colors.textPrimary, margin: 0 }}>{plugin.name}</h1>
                      {plugin.featured && <FeaturedBadge />}
                      {isUnavailable && (
                        <span style={{ borderRadius: '9999px', padding: '2px 8px', fontSize: '11px', fontWeight: 500, backgroundColor: '#FEF3C7', color: '#92400E', border: '1px solid #FCD34D' }}>Unavailable</span>
                      )}
                    </div>
                    <p style={{ fontSize: '13px', color: colors.textSecondary, marginBottom: '8px', margin: '0 0 8px' }}>by {formatAuthors(plugin.author)} • API {plugin.api.join(', ')}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      {plugin.fork && <ForkBadge forkedFrom={plugin.forked_from} />}
                      <Badge tier={plugin.build_tier} />
                      <span style={{ borderRadius: '9999px', padding: '2px 8px', fontSize: '11px', fontWeight: 500, backgroundColor: colors.surface, color: colors.textMuted, border: `1px solid ${colors.border}` }}>
                        {CATEGORY_LABELS[plugin.category]}
                      </span>
                    </div>
                  </div>
                  {/* GitHub icon — top right */}
                  <a href={plugin.repo_url} target="_blank" rel="noopener noreferrer" title="View on GitHub"
                    style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '38px', height: '38px', borderRadius: '10px', backgroundColor: colors.surface, color: colors.textSecondary, border: `1px solid ${colors.border}`, flexShrink: 0, transition: 'color 0.15s ease, border-color 0.15s ease' }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = colors.textPrimary; e.currentTarget.style.borderColor = colors.textMuted; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = colors.textSecondary; e.currentTarget.style.borderColor = colors.border; }}>
                    <Github size={18} />
                  </a>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: '1px', backgroundColor: colors.border, margin: '20px 0' }} />

            {/* Stats */}
            <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Download size={16} style={{ color: colors.textMuted }} />
                <span style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary, fontVariantNumeric: 'tabular-nums' }}>
                  {(plugin.download_count ?? 0).toLocaleString()}
                  {plugin.download_total != null && plugin.download_total !== plugin.download_count && (
                    <span style={{ color: colors.textMuted }}> / <span style={{ opacity: 0.7 }}>{plugin.download_total.toLocaleString()}</span></span>
                  )}
                </span>
                <span style={{ fontSize: '13px', color: colors.textMuted }}>downloads</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Star size={16} style={{ color: colors.textMuted, fill: colors.textMuted }} />
                <span style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary, fontVariantNumeric: 'tabular-nums' }}>
                  {(plugin.stargazers_count >= 0 ? plugin.stargazers_count : 0).toLocaleString()}
                </span>
                <span style={{ fontSize: '13px', color: colors.textMuted }}>stars</span>
              </div>
            </div>

            {/* Divider */}
            <div style={{ height: '1px', backgroundColor: colors.border, margin: '20px 0' }} />

            {/* Action row: Download + Releases + GitHub */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {!isUnavailable && (
                <a href={currentDownloadUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', height: '44px', padding: '0 24px', borderRadius: '10px', backgroundColor: colors.brand, color: '#FFFFFF', fontSize: '14px', fontWeight: 600, textDecoration: 'none', flex: '1 1 160px', transition: 'opacity 0.15s ease' }}
                  onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
                  onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}>
                  <Download size={16} /> Download {currentTag}
                </a>
              )}
              {versionOptions.length > 1 && (
                <div style={{ position: 'relative', flex: '1 1 160px' }}>
                  <button onClick={() => setShowVersionMenu(!showVersionMenu)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', height: '44px', padding: '0 16px', borderRadius: '10px', backgroundColor: colors.surface, color: colors.textPrimary, fontSize: '13px', fontWeight: 500, border: `1px solid ${colors.border}`, cursor: 'pointer' }}>
                    <ChevronDown size={14} style={{ transform: showVersionMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
                    All Releases ({versionOptions.length})
                  </button>
                  {showVersionMenu && (
                    <>
                      <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setShowVersionMenu(false)} />
                      <div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0, borderRadius: '10px', border: `1px solid ${colors.border}`, backgroundColor: colors.card, overflow: 'hidden', zIndex: 50, boxShadow: resolvedMode === 'dark' ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(0,0,0,0.1)' }}>
                        {versionOptions.map((opt, idx) => (
                          <a key={opt.tag} href={opt.download_url} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', fontSize: '13px', color: opt.tag === currentTag ? colors.textPrimary : colors.textSecondary, textDecoration: 'none', borderBottom: idx < versionOptions.length - 1 ? `1px solid ${colors.border}` : 'none', backgroundColor: opt.tag === currentTag ? `${colors.brand}10` : 'transparent' }}>
                            <span style={{ fontFamily: 'monospace' }}>{opt.label}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {opt.isNightly ? (
                                <span style={{ fontSize: '10px', fontWeight: 600, color: '#7C3AED', backgroundColor: '#EDE9FE', padding: '2px 8px', borderRadius: '9999px' }}>nightly</span>
                              ) : opt.tag === currentTag ? (
                                <span style={{ fontSize: '10px', fontWeight: 600, color: '#16A34A', backgroundColor: '#DCFCE7', padding: '2px 8px', borderRadius: '9999px' }}>latest</span>
                              ) : null}
                            </span>
                          </a>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Plugin Info grid */}
            <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: `1px solid ${colors.border}` }}>
              <h3 style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary, margin: '0 0 12px' }}>Plugin Info</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '12px 24px' }}>
                {[
                  { label: 'Version', value: plugin.tag || plugin.version },
                  { label: 'API', value: plugin.api.join(', ') },
                  { label: 'Category', value: CATEGORY_LABELS[plugin.category] },
                  { label: 'Authors', value: formatAuthors(plugin.author) },
                  { label: 'Build', value: plugin.build_tier ?? 'unknown' },
                  { label: 'Updated', value: formatDate(plugin.approved_at) },
                  { label: 'Tags', value: `${(plugin.all_tags ?? []).length} submitted` },
                  ...(plugin.fork && plugin.forked_from ? [{ label: 'Forked from', value: plugin.forked_from }] : []),
                ].map(({ label, value }) => (
                  <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                    <span style={{ fontSize: '11px', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{label}</span>
                    <span style={{ fontSize: '13px', fontWeight: 500, color: colors.textSecondary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={value}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* About / Description */}
            {plugin.description && (
              <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: `1px solid ${colors.border}` }}>
                <h3 style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary, margin: '0 0 12px' }}>About</h3>
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p style={{ fontSize: '14px', color: colors.textSecondary, lineHeight: 1.7, marginBottom: '12px' }}>{children}</p>,
                    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" style={markdownLinkStyle}>{children}</a>,
                    code: ({ children }) => <code style={{ fontSize: '13px', backgroundColor: colors.surface, color: colors.textPrimary, padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', border: `1px solid ${colors.border}` }}>{children}</code>,
                    ul: ({ children }) => <ul style={{ fontSize: '14px', color: colors.textSecondary, paddingLeft: '20px', marginBottom: '12px' }}>{children}</ul>,
                    ol: ({ children }) => <ol style={{ fontSize: '14px', color: colors.textSecondary, paddingLeft: '20px', marginBottom: '12px' }}>{children}</ol>,
                    li: ({ children }) => <li style={{ marginBottom: '4px', lineHeight: 1.6 }}>{children}</li>,
                    strong: ({ children }) => <strong style={{ fontWeight: 600, color: 'inherit' }}>{children}</strong>,
                  }}
                >
                  {plugin.description}
                </ReactMarkdown>
              </div>
            )}

            {/* README */}
            {(readme || readmeLoading) && (
              <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: `1px solid ${colors.border}`, backgroundColor: colors.card }}>
                <h3 style={{ fontSize: '13px', fontWeight: 600, color: colors.textPrimary, margin: '0 0 12px' }}>README</h3>
                {readmeLoading ? (
                  <p style={{ fontSize: '13px', color: colors.textMuted }}>Loading README...</p>
                ) : readme ? (
                <div className="markdown-body" style={{ backgroundColor: colors.card, border: `1px solid ${colors.border}`, borderRadius: '12px', padding: '24px', fontSize: '14px', color: colors.textSecondary, lineHeight: 1.7 }}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    // Order matters: rehypeRaw turns raw HTML into elements, then
                    // rehypeSanitize must run AFTER it to filter those elements.
                    rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
                    components={{
                      div: ({ className, children, ...props }) => {
                        // Handle GitHub alerts
                        if (className?.startsWith('github-alert github-alert-')) {
                          const type = className.replace('github-alert github-alert-', '');
                          const style = ALERT_STYLES[type] || ALERT_STYLES.note;
                          return (
                            <div
                              style={{
                                borderLeft: `4px solid ${style.color}`,
                                padding: '0 16px',
                                marginBottom: '16px',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, color: style.color, margin: '8px 0' }}>
                                <AlertIcon type={type} color={style.color} />
                                {style.label}
                              </div>
                              <div style={{ fontSize: '14px', color: colors.textSecondary, marginBottom: '8px' }}>{children}</div>
                            </div>
                          );
                        }
                        return <div {...props}>{children}</div>;
                      },
                      a: ({ href, children }) => {
                        if (href?.toLowerCase().startsWith('javascript:')) return <span>{children}</span>;
                        const resolvedHref = href ? resolveRepoUrl(plugin.id, href, 'blob') : href;
                        return <a href={resolvedHref} target="_blank" rel="noopener noreferrer" style={markdownLinkStyle}>{children}</a>;
                      },
                      code: ({ className, children }) => {
                        const isInline = !className;
                        return isInline ? (
                          <code style={{ fontSize: '13px', backgroundColor: colors.surface, color: colors.textPrimary, padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', border: `1px solid ${colors.border}` }}>{children}</code>
                        ) : (
                          <code className={className} style={{ fontFamily: 'monospace', color: colors.textPrimary }}>{children}</code>
                        );
                      },
                      pre: ({ children }) => (
                        <pre style={{ backgroundColor: colors.bg, color: colors.textPrimary, border: `1px solid ${colors.border}`, padding: '16px', borderRadius: '8px', overflow: 'auto', fontSize: '13px', marginBottom: '12px' }}>
                          {children}
                        </pre>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote style={{ borderLeft: `3px solid ${colors.border}`, paddingLeft: '16px', marginLeft: 0, marginBottom: '12px', color: colors.textMuted }}>
                          {children}
                        </blockquote>
                      ),
                      table: ({ children }) => (
                        <div style={{ overflowX: 'auto', marginBottom: '12px' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', backgroundColor: colors.card }}>{children}</table>
                        </div>
                      ),
                      thead: ({ children }) => <thead style={{ backgroundColor: colors.bg }}>{children}</thead>,
                      tbody: ({ children }) => <tbody style={{ backgroundColor: colors.card }}>{children}</tbody>,
                      tr: ({ children }) => <tr style={{ backgroundColor: 'inherit' }}>{children}</tr>,
                      th: ({ children }) => (
                        <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: colors.textPrimary, backgroundColor: colors.bg, borderBottom: `1px solid ${colors.border}` }}>
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td style={{ padding: '10px 14px', color: colors.textSecondary, backgroundColor: colors.card, borderBottom: `1px solid ${colors.border}` }}>
                          {children}
                        </td>
                      ),
                      hr: () => <hr style={{ border: 'none', borderTop: `1px solid ${colors.border}`, margin: '20px 0' }} />,
                      p: ({ children }) => <p style={{ marginBottom: '12px', lineHeight: 1.7 }}>{children}</p>,
                      em: ({ children }) => <em style={{ fontStyle: 'italic' }}>{children}</em>,
                      strong: ({ children }) => <strong style={{ fontWeight: 600, color: 'inherit' }}>{children}</strong>,
                      b: ({ children }) => <b style={{ fontWeight: 600, color: 'inherit' }}>{children}</b>,
                      del: ({ children }) => <del style={{ textDecoration: 'line-through' }}>{children}</del>,
                      mark: ({ children }) => <mark style={{ backgroundColor: '#FEF08A' }}>{children}</mark>,
                      ul: ({ children }) => <ul style={{ paddingLeft: '20px', marginBottom: '12px' }}>{children}</ul>,
                      ol: ({ children }) => <ol style={{ paddingLeft: '20px', marginBottom: '12px' }}>{children}</ol>,
                      li: ({ children }) => <li style={{ marginBottom: '4px' }}>{children}</li>,
                      h1: ({ children }) => <h1 style={{ fontSize: '20px', fontWeight: 700, color: colors.textPrimary, marginBottom: '12px', marginTop: '24px' }}>{children}</h1>,
                      h2: ({ children }) => <h2 style={{ fontSize: '18px', fontWeight: 600, color: colors.textPrimary, marginBottom: '10px', marginTop: '20px' }}>{children}</h2>,
                      h3: ({ children }) => <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '8px', marginTop: '16px' }}>{children}</h3>,
                      h4: ({ children }) => <h4 style={{ fontSize: '14px', fontWeight: 600, color: colors.textPrimary, marginBottom: '6px', marginTop: '12px' }}>{children}</h4>,
                      img: (imgProps) => {
                        const { src, alt } = imgProps;
                        // `align` is a legacy <img> attribute kept by the sanitize schema;
                        // it is missing from React's ImgHTMLAttributes typing.
                        const align = (imgProps as { align?: string }).align;
                        const rawSrc = convertToRawUrl(resolveRepoUrl(plugin.id, src || '', 'raw'));

                        const baseStyle: React.CSSProperties = { maxWidth: '100%', height: 'auto', marginTop: '16px', marginBottom: '16px' };

                        const isBadge = src?.includes('shields.io') || src?.includes('badge.fury.io') || src?.includes('img.shields.io') || alt?.toLowerCase().includes('badge');

                        if (isBadge) return <img src={rawSrc} alt={alt || ''} loading="lazy" style={{ ...baseStyle, display: 'inline-block', verticalAlign: 'middle' }} />;

                        let floatStyle: 'left' | 'right' | 'center' | undefined;
                        if (align === 'left') floatStyle = 'left';
                        else if (align === 'right') floatStyle = 'right';
                        else if (align === 'center') floatStyle = 'center';

                        if (floatStyle === 'left') return <img src={rawSrc} alt={alt || ''} style={{ ...baseStyle, float: 'left', marginRight: '16px' }} loading="lazy" />;
                        if (floatStyle === 'right') return <img src={rawSrc} alt={alt || ''} style={{ ...baseStyle, float: 'right', marginLeft: '16px' }} loading="lazy" />;
                        if (floatStyle === 'center') return <img src={rawSrc} alt={alt || ''} style={{ ...baseStyle, display: 'block', marginLeft: 'auto', marginRight: 'auto' }} loading="lazy" />;
                        return <img src={rawSrc} alt={alt || ''} style={baseStyle} loading="lazy" />;
                      },
                    }}
                  >
                    {preprocessAlerts(readme)}
                  </ReactMarkdown>
                </div>
                ) : readmeError ? (
                  <p style={{ fontSize: '13px', color: colors.textMuted }}>README not available.</p>
                ) : null}
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
