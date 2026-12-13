import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Github } from 'lucide-react';
import { Button } from '@/components/ui';
import { useRegistry } from '@/hooks/useRegistry';
import { resolveIconUrl } from '@/lib/iconResolver';
import { REGISTRY_FORK_URL, CONTRIBUTING_URL } from '@/lib/constants';
import type { PluginEntry } from '@/types/plugin';

// Generate particles for background effect
function generateParticles(count: number, isDark: boolean) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    // Larger bubbles in light mode for better visibility
    size: isDark ? Math.random() * 6 + 3 : Math.random() * 8 + 4,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 10,
    // Higher opacity in light mode
    opacity: isDark ? Math.random() * 0.15 + 0.05 : Math.random() * 0.3 + 0.2,
  }));
}

// Scroll reveal hook
function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return { ref, isVisible };
}

// Section wrapper with reveal animation
function RevealSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const { ref, isVisible } = useScrollReveal();

  return (
    <div
      ref={ref}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(40px)',
        transition: `opacity 0.7s ease-out ${delay}s, transform 0.7s ease-out ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

// Featured badge component
function FeaturedBadge() {
  return (
    <span
      style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        padding: '4px 10px',
        background: 'rgba(34, 197, 94, 0.2)',
        border: '1px solid rgba(34, 197, 94, 0.4)',
        borderRadius: '999px',
        fontSize: '10px',
        fontWeight: 600,
        color: '#22C55E',
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        zIndex: 2,
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          background: '#22C55E',
          borderRadius: '50%',
          animation: 'pulseDot 2s ease-in-out infinite',
        }}
      />
      Featured
    </span>
  );
}

// Plugin card for featured section
function FeaturedPluginCard({ plugin, delay = 0 }: { plugin: PluginEntry; delay?: number }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isDark, setIsDark] = useState(() => !document.documentElement.classList.contains('light'));
  // Same fallback chain as the plugin list (icon_url → icon_path → conventions → default),
  // so a missing icon_url no longer leaves an empty box on featured cards.
  const iconUrl = resolveIconUrl(plugin);

  useEffect(() => {
    // Check initial theme
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };

    checkTheme();

    // Watch for theme changes
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const textSecColor = isDark ? '#94A3B8' : '#475569';
  const textMutedColor = isDark ? '#64748B' : '#94A3B8';
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.08)';
  const cardBg = isDark
    ? (isHovered ? 'rgba(17, 24, 39, 0.98)' : 'rgba(17, 24, 39, 0.92)')
    : (isHovered ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 255, 0.95)');
  const hoverBorderColor = isDark ? 'rgba(8, 77, 230, 0.4)' : 'rgba(8, 77, 230, 0.35)';
  const boxShadow = isDark
    ? '0 20px 50px rgba(0, 0, 0, 0.4), 0 0 40px rgba(8, 77, 230, 0.1)'
    : '0 20px 50px rgba(0, 0, 0, 0.1), 0 0 40px rgba(8, 77, 230, 0.08)';
  const iconBg = isDark ? 'rgba(31, 41, 55, 0.8)' : 'rgba(241, 245, 249, 0.8)';

  return (
    <Link
      to={`/plugins/${encodeURIComponent(plugin.id)}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '260px',
        padding: '16px',
        paddingTop: '44px',
        background: cardBg,
        backdropFilter: 'blur(12px)',
        border: `1px solid ${isHovered ? hoverBorderColor : borderColor}`,
        borderRadius: '16px',
        textDecoration: 'none',
        position: 'relative',
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHovered ? 'translateY(-4px) scale(1.005)' : 'translateY(0)',
        boxShadow: isHovered ? boxShadow : 'none',
        animation: `floatCard 6s ease-in-out ${delay}s infinite`,
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {plugin.featured && <FeaturedBadge />}

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px', flexShrink: 0 }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '8px',
            background: iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            flexShrink: 0,
            overflow: 'hidden',
            border: `1px solid ${borderColor}`,
            transition: 'all 0.3s ease',
          }}
        >
          {iconUrl ? (
            <img
              src={iconUrl}
              alt={plugin.name}
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            '🧩'
          )}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: textColor,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {plugin.name}
          </div>
          <div style={{ fontSize: '11px', color: textMutedColor }}>
            @{plugin.author[0]}
          </div>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          fontSize: '12px',
          color: textSecColor,
          lineHeight: 1.5,
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
        }}
      >
        {plugin.description}
      </div>

      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', flexShrink: 0, marginTop: 'auto' }}>
        {plugin.build_tier === 'verified' && (
          <span
            style={{
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '9px',
              fontWeight: 600,
              background: isDark ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.1)',
              color: '#22C55E',
              border: `1px solid ${isDark ? 'rgba(34, 197, 94, 0.25)' : 'rgba(34, 197, 94, 0.2)'}`,
            }}
          >
            ✓ Verified
          </span>
        )}
        <span
          style={{
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '9px',
            fontWeight: 600,
            background: iconBg,
            color: textSecColor,
            border: `1px solid ${borderColor}`,
            textTransform: 'capitalize' as const,
          }}
        >
          {plugin.category}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          gap: '12px',
          paddingTop: '10px',
          borderTop: `1px solid ${borderColor}`,
          fontSize: '11px',
          color: textMutedColor,
          flexShrink: 0,
          marginTop: '10px',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22D3EE" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
          {(plugin.download_count ?? 0) >= 1000
            ? `${(plugin.download_count! / 1000).toFixed(1)}K`
            : plugin.download_count}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#22D3EE">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          {plugin.stargazers_count >= 1000
            ? `${(plugin.stargazers_count / 1000).toFixed(1)}K`
            : plugin.stargazers_count}
        </span>
      </div>
    </Link>
  );
}

export function HomePage() {
  const { plugins, loading } = useRegistry();
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [isDark, setIsDark] = useState(() => !document.documentElement.classList.contains('light'));
  const [particles, setParticles] = useState(() => generateParticles(30, true));

  // Get featured plugins (max 4)
  const featuredPlugins = plugins.filter((p) => p.featured && !p.unavailable).slice(0, 4);

  useEffect(() => {
    setHeroLoaded(true);

    // Watch theme changes
    const checkDark = () => {
      const dark = document.documentElement.classList.contains('dark');
      setIsDark(dark);
      // Regenerate particles for new theme
      setParticles(generateParticles(30, dark));
    };

    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  // Theme-aware colors
  const bgColor = isDark ? '#0A0E17' : '#F8FAFC';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const textSecColor = isDark ? '#94A3B8' : '#475569';
  const textMutedColor = isDark ? '#64748B' : '#64748B';
  const surfaceColor = isDark ? 'rgba(10, 14, 23, 0.5)' : 'rgba(241, 245, 249, 0.6)';
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.06)';
  const glowIntensity = isDark ? 0.25 : 0.08;
  const cyanColor = '#06B6D4';
  const brandColor = '#3B82F6';

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Animated Background */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: -1,
          background: bgColor,
          overflow: 'hidden',
          transition: 'background 0.4s ease',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: '200%',
            height: '200%',
            top: '-50%',
            left: '-50%',
            background: isDark
              ? `
              radial-gradient(ellipse 80% 50% at 20% 40%, rgba(8, 77, 230, ${glowIntensity}) 0%, transparent 50%),
              radial-gradient(ellipse 60% 40% at 80% 20%, rgba(34, 211, 238, ${glowIntensity * 0.6}) 0%, transparent 50%),
              radial-gradient(ellipse 70% 60% at 60% 80%, rgba(139, 92, 246, ${glowIntensity * 0.5}) 0%, transparent 50%)`
              : `
              radial-gradient(ellipse 80% 50% at 20% 40%, rgba(59, 130, 246, 0.12) 0%, transparent 50%),
              radial-gradient(ellipse 60% 40% at 80% 20%, rgba(6, 182, 212, 0.08) 0%, transparent 50%),
              radial-gradient(ellipse 70% 60% at 60% 80%, rgba(99, 102, 241, 0.06) 0%, transparent 50%)`,
            animation: 'bgShift 25s ease-in-out infinite',
          }}
        />
      </div>

      {/* Rising Bubbles */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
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
              background: isDark
                ? `linear-gradient(135deg, ${cyanColor}, #A78BFA)`
                : `linear-gradient(135deg, #3B82F6, #06B6D4)`,
              opacity: p.opacity,
              boxShadow: isDark
                ? 'none'
                : `0 0 ${p.size * 4}px rgba(59, 130, 246, ${0.3 + p.opacity * 0.3}), 0 0 ${p.size * 8}px rgba(59, 130, 246, ${0.15 + p.opacity * 0.15})`,
              animation: `bubbleRise ${p.duration}s ease-in infinite`,
              animationDelay: `${p.delay}s`,
              border: isDark ? 'none' : `1px solid rgba(99, 102, 241, ${0.3 + p.opacity * 0.3})`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Hero Section */}
        <section
          style={{
            minHeight: 'calc(100vh - 56px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            padding: '100px 24px 80px',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: isDark ? 'rgba(34, 211, 238, 0.1)' : 'rgba(6, 182, 212, 0.08)',
              border: isDark ? `1px solid rgba(34, 211, 238, 0.2)` : `1px solid rgba(6, 182, 212, 0.15)`,
              borderRadius: '999px',
              fontSize: '13px',
              fontWeight: 600,
              color: isDark ? cyanColor : brandColor,
              marginBottom: '32px',
              opacity: heroLoaded ? 1 : 0,
              transform: heroLoaded ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.8s ease-out',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            Next-Gen PocketMine Plugin Registry
          </div>

          <h1
            style={{
              fontSize: 'clamp(40px, 8vw, 72px)',
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: '-3px',
              marginBottom: '24px',
              opacity: heroLoaded ? 1 : 0,
              transform: heroLoaded ? 'translateY(0)' : 'translateY(30px)',
              transition: 'all 0.8s ease-out 0.1s',
            }}
          >
            PocketMine Plugins
            <br />
            <span
              style={{
                background: `linear-gradient(135deg, ${brandColor}, ${cyanColor}, #A78BFA)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Reimagined
            </span>
          </h1>

          <p
            style={{
              fontSize: 'clamp(15px, 2vw, 18px)',
              color: textSecColor,
              maxWidth: '580px',
              marginBottom: '40px',
              lineHeight: 1.7,
              opacity: heroLoaded ? 1 : 0,
              transform: heroLoaded ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.8s ease-out 0.2s',
            }}
          >
            The most advanced community-driven plugin registry with verified builds,
            cryptographically secure attestations, and seamless GitHub integration.
          </p>

          <div
            style={{
              display: 'flex',
              gap: '16px',
              flexWrap: 'wrap' as const,
              justifyContent: 'center',
              opacity: heroLoaded ? 1 : 0,
              transform: heroLoaded ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.8s ease-out 0.3s',
            }}
          >
            <Link to="/plugins">
              <Button size="lg" rightIcon={<ArrowRight size={16} />}>
                Explore Plugins
              </Button>
            </Link>
            <Link to="/about">
              <Button size="lg" variant="secondary">
                How It Works
              </Button>
            </Link>
          </div>
        </section>

        {/* Marquee Banner */}
        <div
          style={{
            overflow: 'hidden',
            position: 'relative',
            padding: '24px 0',
            background: surfaceColor,
            borderTop: `1px solid ${borderColor}`,
            borderBottom: `1px solid ${borderColor}`,
            transition: 'all 0.4s ease',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: '200px',
              zIndex: 2,
              background: `linear-gradient(90deg, ${bgColor}, transparent)`,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              width: '200px',
              zIndex: 2,
              background: `linear-gradient(90deg, transparent, ${bgColor})`,
              pointerEvents: 'none',
            }}
          />
          <div style={{ display: 'flex', animation: 'marquee 50s linear infinite' }}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  gap: 0,
                  paddingRight: '60px',
                  whiteSpace: 'nowrap' as const,
                }}
              >
                {[
                  'SLSA Verified Builds',
                  'GitHub Native',
                  'Human Reviewed',
                  'Cryptographic Attestations',
                ].map((text) => (
                  <span
                    key={text}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '14px',
                      fontSize: '14px',
                      color: textMutedColor,
                      padding: '0 30px',
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: brandColor,
                        flexShrink: 0,
                      }}
                    />
                    {text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Featured Plugins */}
        <section style={{ padding: '180px 0' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
            <RevealSection>
              <div
                style={{
                  width: '200px',
                  height: '2px',
                  background: `linear-gradient(90deg, transparent, ${cyanColor}, transparent)`,
                  margin: '0 auto 40px',
                  position: 'relative',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    inset: '-6px',
                    background: 'inherit',
                    filter: 'blur(12px)',
                    opacity: 0.6,
                    animation: 'glow 3s ease-in-out infinite',
                  }}
                />
              </div>
            </RevealSection>

            <RevealSection delay={0.1}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '40px',
                }}
              >
                <h2
                  style={{
                    fontSize: 'clamp(24px, 4vw, 32px)',
                    fontWeight: 700,
                    color: textColor,
                  }}
                >
                  Featured <span style={{ color: cyanColor }}>Plugins</span>
                </h2>
                <Link
                  to="/plugins"
                  style={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: brandColor,
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  View all
                  <ArrowRight size={16} />
                </Link>
              </div>
            </RevealSection>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px', color: textMutedColor }}>
                Loading...
              </div>
            ) : featuredPlugins.length > 0 ? (
              <>
                {/* Horizontal scroll on mobile */}
                <style>{`
                  @media (max-width: 640px) {
                    .featured-scroll {
                      overflow-x: auto !important;
                      overflow-y: visible !important;
                      -webkit-overflow-scrolling: touch;
                      scrollbar-width: thin;
                      padding-bottom: 8px;
                    }
                    .featured-scroll::-webkit-scrollbar {
                      height: 4px;
                    }
                    .featured-scroll::-webkit-scrollbar-track {
                      background: transparent;
                    }
                    .featured-scroll::-webkit-scrollbar-thumb {
                      background: rgba(128, 128, 128, 0.3);
                      border-radius: 2px;
                    }
                  }
                  @media (min-width: 641px) {
                    .featured-scroll {
                      overflow-x: visible !important;
                      overflow-y: visible !important;
                    }
                  }
                `}</style>
                <div
                  className="featured-scroll"
                  style={{
                    marginLeft: '-24px',
                    marginRight: '-24px',
                    paddingLeft: '24px',
                    paddingRight: '24px',
                    paddingTop: '20px',
                    paddingBottom: '20px',
                    marginTop: '-20px',
                    marginBottom: '-20px',
                    overflowX: 'hidden',
                    overflowY: 'visible',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      gap: '16px',
                      flexWrap: 'nowrap',
                    }}
                  >
                    {featuredPlugins.map((plugin, i) => (
                      <div key={plugin.id} style={{ flex: '0 0 240px' }}>
                        <RevealSection delay={0.2 + i * 0.1}>
                          <FeaturedPluginCard plugin={plugin} delay={i * 0.5} />
                        </RevealSection>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px', color: textMutedColor }}>
                No featured plugins yet.
              </div>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section style={{ padding: '60px 0 100px' }}>
          <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
            <RevealSection>
              <div
                style={{
                  background: isDark
                    ? `linear-gradient(135deg, rgba(8, 77, 230, ${glowIntensity}), rgba(34, 211, 238, ${glowIntensity * 0.5}))`
                    : `linear-gradient(135deg, rgba(59, 130, 246, 0.06), rgba(6, 182, 212, 0.04))`,
                  border: isDark
                    ? `1px solid rgba(8, 77, 230, ${glowIntensity * 1.5})`
                    : `1px solid rgba(59, 130, 246, 0.15)`,
                  borderRadius: '24px',
                  padding: '64px',
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: isDark
                      ? `radial-gradient(ellipse at center, rgba(8, 77, 230, ${glowIntensity}) 0%, transparent 70%)`
                      : `radial-gradient(ellipse at center, rgba(59, 130, 246, 0.06) 0%, transparent 70%)`,
                    animation: 'pulseGlow 4s ease-in-out infinite',
                  }}
                />
                <h2
                  style={{
                    fontSize: '36px',
                    fontWeight: 800,
                    color: textColor,
                    marginBottom: '16px',
                    position: 'relative',
                  }}
                >
                  Ready to Contribute?
                </h2>
                <p
                  style={{
                    fontSize: '18px',
                    color: textSecColor,
                    maxWidth: '500px',
                    margin: '0 auto 32px',
                    position: 'relative',
                  }}
                >
                  Have a plugin to share? Fork the registry, add your entry, and submit a pull request.
                </p>
                <div
                  style={{
                    display: 'flex',
                    gap: '16px',
                    justifyContent: 'center',
                    flexWrap: 'wrap' as const,
                    position: 'relative',
                  }}
                >
                  <a
                    href={REGISTRY_FORK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button leftIcon={<Github size={16} />}>Fork Registry</Button>
                  </a>
                  <a
                    href={CONTRIBUTING_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="secondary">Submission Guide</Button>
                  </a>
                </div>
              </div>
            </RevealSection>
          </div>
        </section>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes bgShift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(3%, 2%) scale(1.02); }
        }

        @keyframes bubbleRise {
          0% {
            transform: translateY(0) scale(1);
            opacity: 0;
          }
          10% {
            opacity: 0.15;
          }
          90% {
            opacity: 0.15;
          }
          100% {
            transform: translateY(-110vh) scale(0.5);
            opacity: 0;
          }
        }

        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }

        @keyframes glow {
          0%, 100% { opacity: 0.4; transform: scaleX(0.8); }
          50% { opacity: 0.8; transform: scaleX(1); }
        }

        @keyframes pulseGlow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }

        @keyframes floatCard {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        @keyframes pulseDot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }

        @media (max-width: 1024px) {
          .featured-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .featured-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
