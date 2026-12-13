import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { HomePage } from '@/pages/HomePage';
import { SearchPage } from '@/pages/SearchPage';
import { PluginDetail } from '@/pages/PluginDetail';
import { AboutPage } from '@/pages/AboutPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { StyleguidePage } from '@/pages/StyleguidePage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'plugins', element: <SearchPage /> },
      { path: 'search', element: <Navigate to="/plugins" replace /> },
      { path: 'plugins/:slug', element: <PluginDetail /> },
      { path: 'about', element: <AboutPage /> },
      // Design-system reference: dev server only, never in the production bundle.
      ...(import.meta.env.DEV ? [{ path: 'styleguide', element: <StyleguidePage /> }] : []),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
