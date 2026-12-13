import { useEffect } from 'react';

const SITE_TITLE = 'Axolotl Plugin Registry';

/** Set the browser tab title: "<title> - Axolotl Plugin Registry", or just the site title when omitted. */
export function usePageTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} - ${SITE_TITLE}` : SITE_TITLE;
  }, [title]);
}
