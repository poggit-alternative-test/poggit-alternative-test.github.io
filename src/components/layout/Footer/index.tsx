import { ACTIONS_REPO_URL, CONTRIBUTING_URL, REGISTRY_URL } from '@/lib/constants';

const LINKS = [
  { href: REGISTRY_URL, label: 'Registry' },
  { href: CONTRIBUTING_URL, label: 'Submission guide' },
  { href: ACTIONS_REPO_URL, label: 'Build actions' },
];

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between">
        <p className="max-w-prose">
          Downloads go straight to each plugin&rsquo;s GitHub release. Nothing is hosted here.
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-sm transition-colors hover:text-foreground"
              >
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="tabular-nums">&copy; {new Date().getFullYear()} Axolotl-PM</p>
      </div>
    </footer>
  );
}
