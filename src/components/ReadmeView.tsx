import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeSanitize from 'rehype-sanitize';
import {
  convertToRawUrl,
  preprocessAlerts,
  resolveRepoUrl,
  sanitizeSchema,
  toAnchorHref,
  type AlertType,
} from '@/lib/readme';
import { cn } from '@/lib/cn';

const ALERTS: Record<AlertType, { label: string; box: string; title: string }> = {
  note: { label: 'Note', box: 'border-link', title: 'text-link' },
  tip: { label: 'Tip', box: 'border-success-fg', title: 'text-success-fg' },
  important: { label: 'Important', box: 'border-foreground', title: 'text-foreground' },
  warning: { label: 'Warning', box: 'border-warning-fg', title: 'text-warning-fg' },
  caution: { label: 'Caution', box: 'border-danger-fg', title: 'text-danger-fg' },
};

/** Small outline icons drawn with currentColor so they follow the alert's title colour. */
function AlertIcon({ type }: { type: AlertType }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: 'shrink-0',
  };
  switch (type) {
    case 'tip':
      return (
        <svg {...common}>
          <path d="M8 1.5c-2.2 0-4 1.7-4 3.9 0 1.4.7 2.4 1.5 3.2.5.5.8 1 .9 1.6h3.2c.1-.6.4-1.1.9-1.6.8-.8 1.5-1.8 1.5-3.2 0-2.2-1.8-3.9-4-3.9z" />
          <path d="M6.2 12.2h3.6M6.6 14h2.8" />
        </svg>
      );
    case 'important':
      return (
        <svg {...common}>
          <path d="M2 3.5c0-.8.7-1.5 1.5-1.5h9c.8 0 1.5.7 1.5 1.5v6c0 .8-.7 1.5-1.5 1.5H6.8L4 13.8V11H3.5C2.7 11 2 10.3 2 9.5v-6z" />
          <path d="M8 4.6v2.6M8 9h.01" />
        </svg>
      );
    case 'warning':
      return (
        <svg {...common}>
          <path d="M8 2.2 1.6 13.2c-.3.5.1 1.1.7 1.1h11.4c.6 0 1-.6.7-1.1L8.7 2.2c-.3-.5-1-.5-1.3 0z" />
          <path d="M8 6.3v3M8 11.6h.01" />
        </svg>
      );
    case 'caution':
      return (
        <svg {...common}>
          <path d="M5.2 1.8h5.6l3.4 3.4v5.6l-3.4 3.4H5.2L1.8 10.8V5.2z" />
          <path d="M8 5.4v3.2M8 10.6h.01" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="6.3" />
          <path d="M8 7.2v4M8 4.9h.01" />
        </svg>
      );
  }
}

const ALERT_PREFIX = 'github-alert github-alert-';

interface ReadmeViewProps {
  /** Markdown source of the README. */
  source: string;
  /** Repo id (`owner/repo`), used to resolve relative links and images. */
  repoId: string;
}

/**
 * Renders a plugin README safely. Raw HTML is parsed by rehype-raw, then rehypeSlug adds
 * heading ids, and rehype-sanitize (which must come last) filters everything. Visual
 * styling lives in the `.readme` class in index.css.
 */
export function ReadmeView({ source, repoId }: ReadmeViewProps) {
  return (
    <div className="readme">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSlug, [rehypeSanitize, sanitizeSchema]]}
        components={{
          // The page already has an <h1> (the plugin name) and an <h2> ("README"), so the README's own
          // headings are shifted down two levels for assistive tech. aria-level overrides the native
          // level, and the styling (which keys off the tag) stays exactly as authored.
          h1: ({ node: _node, ...props }) => <h1 {...props} aria-level={3} />,
          h2: ({ node: _node, ...props }) => <h2 {...props} aria-level={4} />,
          h3: ({ node: _node, ...props }) => <h3 {...props} aria-level={5} />,
          h4: ({ node: _node, ...props }) => <h4 {...props} aria-level={6} />,
          h5: ({ node: _node, ...props }) => <h5 {...props} aria-level={6} />,
          h6: ({ node: _node, ...props }) => <h6 {...props} aria-level={6} />,
          // GFM task-list checkboxes are disabled and have no label of their own. Hide the control from
          // assistive tech and say its state in text instead, e.g. "Done: Per-world prices".
          input: ({ node: _node, ...props }) => {
            if (props.type !== 'checkbox') return <input {...props} />;
            return (
              <>
                <input {...props} aria-hidden="true" tabIndex={-1} />
                <span className="sr-only">{props.checked ? 'Done: ' : 'To do: '}</span>
              </>
            );
          },
          a: ({ href, children }) => {
            if (!href || href.toLowerCase().startsWith('javascript:')) return <span>{children}</span>;
            // In-page links stay in this tab and point at the sanitized heading ids.
            if (href.startsWith('#')) return <a href={toAnchorHref(href)}>{children}</a>;
            return (
              <a href={resolveRepoUrl(repoId, href, 'blob')} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            );
          },
          img: (props) => {
            const { src, alt } = props;
            // `align` is a legacy <img> attribute that the sanitize schema keeps;
            // React's ImgHTMLAttributes typing doesn't know it.
            const align = (props as { align?: string }).align;
            return (
              <img
                src={convertToRawUrl(resolveRepoUrl(repoId, src || '', 'raw'))}
                alt={alt || ''}
                loading="lazy"
                decoding="async"
                className={cn(
                  align === 'left' && 'float-left mr-4',
                  align === 'right' && 'float-right ml-4',
                  align === 'center' && 'mx-auto block',
                )}
              />
            );
          },
          div: ({ className, children, ...rest }) => {
            if (typeof className === 'string' && className.startsWith(ALERT_PREFIX)) {
              const type = className.slice(ALERT_PREFIX.length) as AlertType;
              const alert = ALERTS[type] ?? ALERTS.note;
              return (
                <div className={cn('my-4 border-l-4 py-0.5 pl-4', alert.box)}>
                  {/* `!` beats the `.readme p` margin, which would otherwise open a big gap here. */}
                  <p className={cn('!my-0 flex items-center gap-2 font-semibold', alert.title)}>
                    <AlertIcon type={type in ALERTS ? type : 'note'} />
                    {alert.label}
                  </p>
                  <div className="mt-1 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">{children}</div>
                </div>
              );
            }
            return (
              <div className={className} {...rest}>
                {children}
              </div>
            );
          },
        }}
      >
        {preprocessAlerts(source)}
      </ReactMarkdown>
    </div>
  );
}
