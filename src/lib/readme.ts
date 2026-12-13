/**
 * README rendering helpers: sanitization schema, GitHub-alert preprocessing and URL
 * rewriting. Pure functions only, so they can be tested without React.
 */

import { defaultSchema, type Options as Schema } from 'rehype-sanitize';

/**
 * Sanitization schema for README HTML (ARCHITECTURE §6.1).
 *
 * Starts from rehype-sanitize's GitHub-style default schema, which drops <iframe>,
 * <form>, <style>, <base>, <script>, inline `style=` and all `on*` handlers, and
 * prefixes every `id`/`name` with `user-content-` (protects against DOM clobbering).
 * The only addition is the `github-alert*` class on <div>, produced by
 * preprocessAlerts() and consumed by the `div` renderer in ReadmeView.
 *
 * The plugin order in ReadmeView matters: rehypeRaw → rehypeSlug → rehypeSanitize.
 */
export const sanitizeSchema: Schema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    div: [
      ...(defaultSchema.attributes?.div ?? []),
      ['className', /^github-alert(-(note|tip|important|warning|caution))?$/],
    ],
  },
};

/** Prefix added to every heading/anchor id by the sanitizer. */
export const ID_PREFIX = 'user-content-';

export const ALERT_TYPES = ['note', 'tip', 'important', 'warning', 'caution'] as const;
export type AlertType = (typeof ALERT_TYPES)[number];

/**
 * Rewrite an in-page link (`#install`) so it matches the sanitized heading id
 * (`user-content-install`). Without this, README tables of contents are dead links.
 */
export function toAnchorHref(href: string): string {
  if (!href.startsWith('#') || href === '#') return href;
  let fragment = href.slice(1);
  try {
    fragment = decodeURIComponent(fragment);
  } catch {
    /* keep the raw fragment */
  }
  // GitHub generates lower-case slugs, and READMEs link to them that way; some use
  // the heading's original case, so lower-case it to match rehype-slug's output.
  return `#${ID_PREFIX}${encodeURIComponent(fragment.toLowerCase())}`;
}

/** Convert a GitHub blob URL to a raw URL by adding ?raw=true. */
export function convertToRawUrl(url: string): string {
  if (url.includes('raw.githubusercontent.com') || url.includes('?raw=true')) {
    return url;
  }
  if (url.includes('github.com') && url.includes('/blob/')) {
    return `${url}${url.includes('?') ? '&' : '?'}raw=true`;
  }
  return url;
}

/**
 * Resolve a README-relative URL (e.g. `docs/shot.png`, `./a.md`, `/img/x.png`)
 * against the plugin's repo. Absolute, protocol-relative, hash and mailto URLs
 * are returned untouched. `kind` picks raw content (images) vs the GitHub UI (links).
 */
export function resolveRepoUrl(id: string, url: string, kind: 'raw' | 'blob'): string {
  const trimmed = url.trim();
  if (trimmed === '' || trimmed.startsWith('#') || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(trimmed)) {
    return url;
  }
  const clean = trimmed.replace(/^\.?\//, '');
  return kind === 'raw'
    ? `https://raw.githubusercontent.com/${id}/HEAD/${clean}`
    : `https://github.com/${id}/blob/HEAD/${clean}`;
}

/** Only allow absolute https URLs for links built from registry data; otherwise use the fallback. */
export function safeHttpsUrl(url: string | null | undefined, fallback: string): string {
  if (!url) return fallback;
  try {
    return new URL(url).protocol === 'https:' ? url : fallback;
  } catch {
    return fallback;
  }
}

/** Convert `> [!NOTE]` style blockquotes into <div class="github-alert ..."> */
function convertAlerts(markdown: string): string {
  return markdown.replace(
    /^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*[:.]?\s*\n((?:>.*\n?)+)/gim,
    (_match: string, type: string, content: string) => {
      const cleanContent = content
        .split('\n')
        .map((line: string) => line.replace(/^>\s*/, ''))
        .join('\n')
        .trim();

      // The trailing blank line matters: a raw HTML block runs until the next blank
      // line, so without it whatever follows the alert (a heading, a paragraph, a list)
      // is swallowed into the block and shown as literal, unparsed text.
      return `<div class="github-alert github-alert-${type.toLowerCase()}">\n\n${cleanContent}\n\n</div>\n\n`;
    },
  );
}

/**
 * Convert GitHub alerts to HTML before markdown parsing. Fenced code blocks stay
 * byte-for-byte intact: splitting with a capture group puts every fence at an odd
 * index and only the text between them is rewritten.
 */
export function preprocessAlerts(markdown: string): string {
  const parts = markdown.split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)[ \t]*$)/gm);
  return parts.map((part, i) => (i % 2 === 1 ? part : convertAlerts(part))).join('');
}
