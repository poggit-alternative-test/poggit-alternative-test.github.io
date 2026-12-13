import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

/**
 * A single-page app swaps content without a page load, so nothing tells a keyboard or
 * screen-reader user that the page changed: focus stays on a link that no longer exists
 * (the browser drops it to <body>). After every route change, move focus to the new page's
 * <h1> (or <main> while the page is still loading) so the next Tab starts at the top.
 * Query-string changes (filters, paging) are not route changes and keep focus where it is.
 */
function useFocusOnRouteChange() {
  const { pathname } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    if (previous.current === pathname) return; // first load, or only the query string changed
    previous.current = pathname;

    const target = document.querySelector<HTMLElement>('main h1') ?? document.getElementById('main');
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.tabIndex = -1; // focusable by script, not by Tab
    target.focus({ preventScroll: true });
  }, [pathname]);
}

export function RootLayout() {
  useFocusOnRouteChange();

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>
      {/* Dev only (`npm run dev:mock`): makes it impossible to mistake sample data for the real registry. */}
      {__USE_MOCK__ && (
        <div
          role="region"
          aria-label="Sample data notice"
          className="border-b border-warning/50 bg-warning/15 px-4 py-1.5 text-center text-xs text-warning-fg"
        >
          Sample data from <code className="font-mono">npm run dev:mock</code>. Nothing on this page comes from the real registry.
        </div>
      )}
      <Header />
      {/* The header is sticky (takes its own space), so no top padding is needed here. */}
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
      {/* New pages open at the top; Back/Forward restore the previous scroll position. */}
      <ScrollRestoration />
    </div>
  );
}
