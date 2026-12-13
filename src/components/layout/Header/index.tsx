import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Github, Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { CONTRIBUTING_URL, REGISTRY_URL, SITE_LOGO } from '@/lib/constants';
import { cn } from '@/lib/cn';

const NAV_ITEMS = [
  { to: '/plugins', label: 'Plugins' },
  { to: '/about', label: 'About' },
];

const iconButton =
  'inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground ' +
  'transition-colors hover:bg-muted hover:text-foreground';

const navLink = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-md px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  );

export function Header() {
  const { resolvedMode, toggleMode } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  const nextTheme = resolvedMode === 'dark' ? 'light' : 'dark';

  // Close the mobile menu after navigating, and on Escape.
  useEffect(() => setMenuOpen(false), [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      // The focused link disappears with the menu; hand focus back to the button that opened it.
      menuButtonRef.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link
          to="/"
          className="mr-2 flex items-center gap-2.5 rounded-md py-1 text-foreground"
          aria-label="Axolotl Plugins, home"
        >
          <img src={SITE_LOGO} alt="" width={28} height={28} className="h-7 w-7" />
          <span className="text-base font-semibold tracking-tight">Axolotl Plugins</span>
        </Link>

        <nav aria-label="Main" className="ml-2 hidden items-center gap-1 sm:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLink}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <a
            href={CONTRIBUTING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:inline-block"
          >
            Submit a plugin
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            href={REGISTRY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={iconButton}
            aria-label="Registry on GitHub (opens in a new tab)"
          >
            <Github size={18} aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={toggleMode}
            className={iconButton}
            aria-label={`Switch to ${nextTheme} theme`}
          >
            {resolvedMode === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className={cn(iconButton, 'sm:hidden')}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-border px-4 py-3 sm:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} className={(state) => cn(navLink(state), 'block py-2.5')}>
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <a
                href={CONTRIBUTING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Submit a plugin
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
