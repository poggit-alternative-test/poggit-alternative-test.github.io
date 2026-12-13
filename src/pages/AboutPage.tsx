import { useState, useEffect } from 'react';
import { Button } from '@/components/ui';
import {
  REGISTRY_INDEX_URL,
  REGISTRY_URL,
  REGISTRY_FORK_URL,
  CONTRIBUTING_URL,
  ACTIONS_REPO_URL,
} from '@/lib/constants';
import { Github, FileText, Shield, CheckCircle2, AlertTriangle, Lock, Users, ArrowRight, BookOpen, Sparkles } from 'lucide-react';

export function AboutPage() {
  const [isDark, setIsDark] = useState(() => !document.documentElement.classList.contains('light'));
  const [pageLoaded, setPageLoaded] = useState(false);
  const [particles] = useState(() => generateParticles(15, false));
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // Theme detection
  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Page entrance animation
  useEffect(() => {
    setPageLoaded(true);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetch(REGISTRY_INDEX_URL, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`Registry request failed: ${response.status}`);
        return response.json();
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) return;

        const latestSync = data
          .map(entry => entry?.last_synced_at)
          .filter((value): value is string => typeof value === 'string' && !Number.isNaN(Date.parse(value)))
          .sort((a, b) => Date.parse(b) - Date.parse(a))[0];

        if (latestSync) setLastSyncedAt(latestSync);
      })
      .catch(error => {
        if (error.name !== 'AbortError') console.error('Unable to load registry sync time:', error);
      });

    return () => controller.abort();
  }, []);

  // Theme-aware colors
  const bgColor = isDark ? '#09090B' : '#F8FAFC';
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.08)';
  const cardBg = isDark ? 'rgba(24, 24, 27, 0.9)' : 'rgba(255, 255, 255, 0.98)';
  const textPrimary = isDark ? '#FAFAFA' : '#0F172A';
  const textSecondary = isDark ? '#A1A1AA' : '#475569';
  const textMuted = isDark ? '#64748B' : '#94A3B8';
  const brandColor = '#084DE6';
  const cyanColor = '#06B6D4';
  const glowIntensity = isDark ? 0.2 : 0.06;

  // Stats for About page
  const stats = [
    { value: '100%', label: 'Free & Open Source' },
    { value: '6h', label: 'Auto Sync' },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: bgColor, transition: 'background-color 0.3s ease' }}>
      {/* Hero Section */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Animated background gradient */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: isDark
              ? `radial-gradient(ellipse 80% 60% at 50% 0%, rgba(8, 77, 230, ${glowIntensity}) 0%, transparent 60%),
                  radial-gradient(ellipse 60% 40% at 20% 20%, rgba(34, 211, 238, ${glowIntensity * 0.4}) 0%, transparent 50%)`
              : `radial-gradient(ellipse 80% 60% at 50% 0%, rgba(59, 130, 246, ${glowIntensity}) 0%, transparent 60%),
                  radial-gradient(ellipse 60% 40% at 20% 20%, rgba(6, 182, 212, ${glowIntensity * 0.5}) 0%, transparent 50%)`,
            animation: 'bgShift 20s ease-in-out infinite',
          }}
        />

        {/* Hero content */}
        <div
          style={{
            position: 'relative',
            maxWidth: '800px',
            margin: '0 auto',
            padding: '64px 24px 48px',
            textAlign: 'center',
          }}
        >
          {/* Floating bubbles */}
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
            {particles.map((p) => (
              <div
                key={p.id}
                style={{
                  position: 'absolute',
                  left: `${p.left}%`,
                  bottom: '-20px',
                  width: p.size,
                  height: p.size,
                  borderRadius: '50%',
                  background: isDark ? `linear-gradient(135deg, ${cyanColor}, #A78BFA)` : `linear-gradient(135deg, #3B82F6, #06B6D4)`,
                  opacity: p.opacity,
                  boxShadow: isDark ? 'none' : `0 0 ${p.size * 3}px rgba(59, 130, 246, 0.4)`,
                  animation: `bubbleRise ${p.duration}s ease-in infinite`,
                  animationDelay: `${p.delay}s`,
                  border: isDark ? 'none' : `1px solid rgba(99, 102, 241, 0.4)`,
                }}
              />
            ))}
          </div>
          {/* Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              backgroundColor: isDark ? 'rgba(8, 77, 230, 0.15)' : 'rgba(8, 77, 230, 0.08)',
              border: `1px solid ${isDark ? 'rgba(8, 77, 230, 0.3)' : 'rgba(8, 77, 230, 0.15)'}`,
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 600,
              color: brandColor,
              marginBottom: '20px',
              animation: pageLoaded ? 'fadeInUp 0.5s ease-out' : 'none',
            }}
          >
            <Sparkles size={14} />
            Community Plugin Registry
          </div>

          {/* Title */}
          <h1
            style={{
              fontSize: 'clamp(32px, 5vw, 48px)',
              fontWeight: 900,
              color: textPrimary,
              letterSpacing: '-1px',
              marginBottom: '16px',
              animation: pageLoaded ? 'fadeInUp 0.5s ease-out 0.1s backwards' : 'none',
            }}
          >
            Plugin <span style={{ background: `linear-gradient(135deg, ${brandColor}, ${cyanColor})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Registry</span>
          </h1>

          {/* Description */}
          <p
            style={{
              fontSize: '16px',
              color: textSecondary,
              lineHeight: 1.7,
              maxWidth: '600px',
              margin: '0 auto 32px',
              animation: pageLoaded ? 'fadeInUp 0.5s ease-out 0.2s backwards' : 'none',
            }}
          >
            A community-driven plugin registry for PocketMine-MP. Browse, search, and download verified plugins — all powered by GitHub and maintained by <span style={{ color: brandColor, fontWeight: 600 }}>Axolotl-PM</span>.
          </p>

          {/* Stats */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '32px',
              flexWrap: 'wrap',
              animation: pageLoaded ? 'fadeInUp 0.5s ease-out 0.3s backwards' : 'none',
            }}
          >
            {stats.map((stat, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '28px', fontWeight: 800, color: brandColor, marginBottom: '4px' }}>{stat.value}</p>
                <p style={{ fontSize: '13px', color: textMuted }}>{stat.label}</p>
              </div>
            ))}
            {lastSyncedAt && (
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '28px', fontWeight: 800, color: brandColor, marginBottom: '4px' }}>
                  <time dateTime={lastSyncedAt} title={`${new Intl.DateTimeFormat('en-US', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                    timeZone: 'UTC',
                  }).format(new Date(lastSyncedAt))} UTC`}>
                    {formatTimeAgo(lastSyncedAt)}
                  </time>
                </p>
                <p style={{ fontSize: '13px', color: textMuted }}>Last Synced</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 24px 80px' }}>

        {/* Key Principles */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '13px',
            fontWeight: 600,
            color: textMuted,
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <BookOpen size={16} style={{ color: brandColor }} />
            Key Principles
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {[
              { icon: <Github size={20} />, title: 'GitHub-native', desc: 'Fork + PR submission, no login required' },
              { icon: <Shield size={20} />, title: 'Safe', desc: 'Never clones or executes plugin code' },
              { icon: <Lock size={20} />, title: 'No hosting', desc: 'Downloads point directly to plugin repos' },
              { icon: <Users size={20} />, title: 'Human review', desc: 'Every plugin verified before listing' },
            ].map(item => (
              <div key={item.title} style={{
                padding: '20px',
                backgroundColor: cardBg,
                borderRadius: '14px',
                border: `1px solid ${borderColor}`,
                backdropFilter: 'blur(8px)',
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '10px',
                }}>
                  <span style={{ color: brandColor }}>{item.icon}</span>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: textPrimary }}>
                    {item.title}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: textSecondary, margin: 0, lineHeight: 1.5 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '13px',
            fontWeight: 600,
            color: textMuted,
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}>
            <Sparkles size={16} style={{ color: brandColor }} />
            How It Works
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { num: '01', title: 'Fork & Submit', desc: 'Fork the registry repo, add your plugin info, then open a Pull Request.' },
              { num: '02', title: 'Automated Validation', desc: 'CI checks plugin.yml validity and verifies release .phar asset exists.' },
              { num: '03', title: 'Human Review', desc: 'A maintainer reviews and adds the "approved" label. No auto-approval.' },
              { num: '04', title: 'Published', desc: 'Your plugin appears in the registry. Data refreshes every 6 hours.' },
            ].map((step, i) => (
              <div key={i} style={{
                display: 'flex',
                gap: '16px',
                padding: '18px 20px',
                backgroundColor: cardBg,
                borderRadius: '14px',
                border: `1px solid ${borderColor}`,
                backdropFilter: 'blur(8px)',
              }}>
                <span style={{
                  fontSize: '13px',
                  fontWeight: 800,
                  color: brandColor,
                  fontVariantNumeric: 'tabular-nums',
                  flexShrink: 0,
                  minWidth: '28px',
                  paddingTop: '2px',
                }}>
                  {step.num}
                </span>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 600, color: textPrimary, marginBottom: '4px' }}>
                    {step.title}
                  </h3>
                  <p style={{ fontSize: '13px', color: textSecondary, margin: 0, lineHeight: 1.6 }}>
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Build Verification */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '13px',
            fontWeight: 600,
            color: textMuted,
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            marginBottom: '16px',
          }}>
            Build Verification
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '16px 20px',
              backgroundColor: isDark ? 'rgba(34, 197, 94, 0.1)' : 'rgba(34, 197, 94, 0.08)',
              borderRadius: '12px',
              border: `1px solid ${isDark ? 'rgba(34, 197, 94, 0.2)' : 'rgba(34, 197, 94, 0.15)'}`,
            }}>
              <CheckCircle2 size={22} color="#22C55E" />
              <div>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#22C55E', display: 'block' }}>Verified</span>
                <span style={{ fontSize: '12px', color: textSecondary }}>Cryptographic SLSA attestation from pmmp-plugin-actions</span>
              </div>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '16px 20px',
              backgroundColor: isDark ? 'rgba(251, 191, 36, 0.1)' : 'rgba(251, 191, 36, 0.08)',
              borderRadius: '12px',
              border: `1px solid ${isDark ? 'rgba(251, 191, 36, 0.2)' : 'rgba(251, 191, 36, 0.15)'}`,
            }}>
              <AlertTriangle size={22} color="#F59E0B" />
              <div>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#F59E0B', display: 'block' }}>Unverified</span>
                <span style={{ fontSize: '12px', color: textSecondary }}>No valid attestation (CI-built without attestation or manual upload)</span>
              </div>
            </div>
          </div>
          <p style={{ fontSize: '12px', color: textMuted, marginTop: '12px' }}>
            Note: github-actions[bot] is not a trust signal. Only SLSA attestation provides cryptographic proof.
          </p>
        </section>

        {/* Requirements */}
        <section style={{ marginBottom: '48px' }}>
          <h2 style={{
            fontSize: '13px',
            fontWeight: 600,
            color: textMuted,
            textTransform: 'uppercase',
            letterSpacing: '1.2px',
            marginBottom: '16px',
          }}>
            Requirements
          </h2>
          <div style={{
            padding: '20px 24px',
            backgroundColor: cardBg,
            borderRadius: '14px',
            border: `1px solid ${borderColor}`,
            backdropFilter: 'blur(8px)',
          }}>
            <ul style={{
              fontSize: '14px',
              color: textSecondary,
              lineHeight: 2.2,
              paddingLeft: '20px',
              margin: 0,
            }}>
              <li>Public GitHub repository with a valid plugin.yml</li>
              <li>At least one stable release with a .phar asset</li>
              <li>Private repositories are not eligible</li>
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section style={{
          padding: '32px',
          background: `linear-gradient(135deg, rgba(8, 77, 230, 0.08) 0%, rgba(6, 182, 212, 0.04) 100%)`,
          borderRadius: '20px',
          border: `1px solid ${isDark ? 'rgba(8, 77, 230, 0.15)' : 'rgba(8, 77, 230, 0.1)'}`,
          textAlign: 'center',
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: textPrimary, marginBottom: '8px' }}>
            Submit your plugin
          </h2>
          <p style={{ fontSize: '14px', color: textSecondary, marginBottom: '24px' }}>
            Fork the registry, add your plugin, and submit a Pull Request.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <a href={REGISTRY_FORK_URL} target="_blank" rel="noopener noreferrer">
              <Button size="lg" rightIcon={<ArrowRight size={16} />}>
                Fork Registry
              </Button>
            </a>
            <a href={CONTRIBUTING_URL} target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="secondary" leftIcon={<FileText size={16} />}>
                Guide
              </Button>
            </a>
          </div>
        </section>

        {/* Footer Links */}
        <footer style={{
          marginTop: '48px',
          paddingTop: '24px',
          borderTop: `1px solid ${borderColor}`,
          display: 'flex',
          justifyContent: 'center',
          gap: '32px',
          flexWrap: 'wrap',
        }}>
          <a
            href={REGISTRY_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: textMuted,
              textDecoration: 'none',
              transition: 'color 0.2s ease',
            }}
          >
            <Github size={14} />
            Registry
          </a>
          <a
            href={ACTIONS_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              color: textMuted,
              textDecoration: 'none',
              transition: 'color 0.2s ease',
            }}
          >
            <Github size={14} />
            CI Workflow
          </a>
        </footer>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bgShift {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.03); }
        }
        @keyframes bubbleRise {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-100vh) scale(0.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

function formatTimeAgo(timestamp: string): string {
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - Date.parse(timestamp)) / 1000));
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 60 * 60 * 24 * 365],
    ['month', 60 * 60 * 24 * 30],
    ['week', 60 * 60 * 24 * 7],
    ['day', 60 * 60 * 24],
    ['hour', 60 * 60],
    ['minute', 60],
    ['second', 1],
  ];
  const [unit, secondsPerUnit] = units.find(([, seconds]) => elapsedSeconds >= seconds) ?? units[units.length - 1];
  const value = Math.floor(elapsedSeconds / secondsPerUnit);

  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-value, unit);
}

// Generate particles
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
