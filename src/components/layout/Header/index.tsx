import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Sun, Moon, Menu, X } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export function Header() {
  const { resolvedMode, toggleMode } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isDark = resolvedMode === 'dark';

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 640) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Track scroll for effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Colors - theme-aware
  const bg = isDark ? 'rgba(15, 23, 42, 0.9)' : 'rgba(255, 255, 255, 0.9)';
  const border = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
  const borderHover = isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)';
  const text = isDark ? '#F1F5F9' : '#0F172A';
  const muted = isDark ? '#64748B' : '#94A3B8';
  const activeColor = isDark ? '#38BDF8' : '#0EA5E9';
  const activeBg = isDark ? 'rgba(56, 189, 248, 0.1)' : 'rgba(14, 165, 233, 0.08)';
  const accentColor = isDark ? '#38BDF8' : '#0EA5E9';

  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: bg,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: `1px solid ${scrolled ? border : 'transparent'}`,
        transition: 'all 0.3s ease',
      }}
    >
      {/* Subtle top line accent */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(90deg, ${accentColor}, transparent 50%)`,
          opacity: scrolled ? 0.8 : 0,
          transition: 'opacity 0.3s ease',
        }}
      />

      <nav
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 24px',
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            transition: 'transform 0.2s ease',
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          <img
            src="/axolotl-logo.svg"
            alt="Axolotl"
            style={{
              height: '30px',
              width: '30px',
              borderRadius: '6px',
            }}
          />
        </Link>

        {/* Desktop Nav */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '2px',
          }}
          className="desktop-nav"
        >
          <NavLink
            to="/"
            end
            style={({ isActive }) => ({
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? activeColor : muted,
              backgroundColor: isActive ? activeBg : 'transparent',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            })}
          >
            Home
          </NavLink>
          <NavLink
            to="/plugins"
            style={({ isActive }) => ({
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? activeColor : muted,
              backgroundColor: isActive ? activeBg : 'transparent',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            })}
          >
            Plugins
          </NavLink>
          <NavLink
            to="/about"
            style={({ isActive }) => ({
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? activeColor : muted,
              backgroundColor: isActive ? activeBg : 'transparent',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            })}
          >
            About
          </NavLink>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Theme Toggle */}
          <button
            onClick={toggleMode}
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              border: `1px solid ${border}`,
              borderRadius: '8px',
              cursor: 'pointer',
              color: muted,
              transition: 'all 0.2s ease',
            }}
            aria-label="Toggle theme"
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = borderHover;
              e.currentTarget.style.color = text;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = border;
              e.currentTarget.style.color = muted;
            }}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="mobile-menu-btn"
            style={{
              width: '36px',
              height: '36px',
              display: 'none',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'transparent',
              border: `1px solid ${border}`,
              borderRadius: '8px',
              cursor: 'pointer',
              color: muted,
              transition: 'all 0.2s ease',
            }}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      {/* Mobile Nav */}
      <div
        style={{
          padding: '16px 24px',
          borderTop: `1px solid ${border}`,
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          transition: 'all 0.3s ease',
        }}
        className={mobileOpen ? 'mobile-nav-open' : 'mobile-nav-closed'}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            style={({ isActive }) => ({
              padding: '12px 14px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? activeColor : text,
              backgroundColor: isActive ? activeBg : 'transparent',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            })}
          >
            Home
          </NavLink>
          <NavLink
            to="/plugins"
            onClick={() => setMobileOpen(false)}
            style={({ isActive }) => ({
              padding: '12px 14px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? activeColor : text,
              backgroundColor: isActive ? activeBg : 'transparent',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            })}
          >
            Plugins
          </NavLink>
          <NavLink
            to="/about"
            onClick={() => setMobileOpen(false)}
            style={({ isActive }) => ({
              padding: '12px 14px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              color: isActive ? activeColor : text,
              backgroundColor: isActive ? activeBg : 'transparent',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            })}
          >
            About
          </NavLink>
        </div>

        {/* Mobile GitHub Button - Hidden for now */}
      </div>

      {/* CSS */}
      <style>{`
        @media (max-width: 640px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
          .mobile-nav-open { display: block !important; }
          .mobile-nav-closed { display: none !important; }
        }
        @media (min-width: 641px) {
          .mobile-nav-open, .mobile-nav-closed { display: none !important; }
        }

        /* Desktop nav hover */
        .desktop-nav a:not([aria-current="page"]):hover {
          color: var(--color-text-primary) !important;
          background: var(--color-surface) !important;
        }
      `}</style>
    </header>
  );
}
