import '@fontsource-variable/inter';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { TaxonomyProvider } from '@/contexts/TaxonomyContext';
import { AppRouter } from '@/routes';
import '@/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <TaxonomyProvider>
        <AppRouter />
      </TaxonomyProvider>
    </ThemeProvider>
  </StrictMode>,
);
