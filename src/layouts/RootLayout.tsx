import { Outlet } from 'react-router-dom';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export function RootLayout() {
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
        <div role="note" className="border-b border-warning/50 bg-warning/15 px-4 py-1.5 text-center text-xs text-warning-fg">
          Sample data from <code className="font-mono">npm run dev:mock</code>. Nothing on this page comes from the real registry.
        </div>
      )}
      <Header />
      {/* The header is sticky (takes its own space), so no top padding is needed here. */}
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
