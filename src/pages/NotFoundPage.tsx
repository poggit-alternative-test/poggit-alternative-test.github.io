import { Link } from 'react-router-dom';
import { buttonStyles } from '@/components/ui';
import { usePageTitle } from '@/hooks/usePageTitle';

export function NotFoundPage() {
  usePageTitle('Page not found');

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-foreground">Page not found</h1>
      <p className="mt-2 text-base leading-7 text-muted-foreground">
        There is nothing at this address. The link may be mistyped, or the page may have moved.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link to="/plugins" className={buttonStyles('secondary')}>
          Browse plugins
        </Link>
        <Link to="/" className={buttonStyles('ghost')}>
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
