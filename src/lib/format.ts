const relativeTime = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "3 hours ago", "2 days ago", "just now". `now` is only a parameter so tests can fix the clock. */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const time = new Date(iso).getTime();
  if (isNaN(time)) return iso;
  const seconds = Math.round((time - now) / 1000);
  const abs = Math.abs(seconds);
  if (abs < 60) return 'just now';
  if (abs < 3600) return relativeTime.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return relativeTime.format(Math.round(seconds / 3600), 'hour');
  return relativeTime.format(Math.round(seconds / 86400), 'day');
}

const compactNumber = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/**
 * A count as it is shown in lists and on cards: 999 stays 999, 1000 becomes 1K, 21802 becomes 21.8K, 1500000
 * becomes 1.5M. The exact number belongs in a tooltip / for screen readers (use toLocaleString for that).
 */
export function formatCount(n: number): string {
  return n < 1000 ? String(n) : compactNumber.format(n);
}

/**
 * Format a list of authors with truncation.
 * Shows up to `max` authors, then appends "+N more" if there are more.
 */
export function formatAuthors(authors: string[], max = 3): string {
  if (authors.length <= max) {
    return authors.join(', ');
  }
  const shown = authors.slice(0, max).join(', ');
  const remaining = authors.length - max;
  return `${shown} +${remaining} more`;
}

/**
 * Format a date string into a human-readable short form.
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Reduce a short Markdown description to plain text for one-line list rows
 * (the detail page renders the same description as Markdown). Only touches
 * unambiguous syntax: links, images, bold, *emphasis* and `code`. Underscores
 * are left alone so identifiers like `my_var_name` survive.
 */
export function stripMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '$1')
    .replace(/\*(\S(?:.*?\S)?)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Format a timestamp relative to now ("3 hours ago", "yesterday"). Returns the input
 * unchanged when it is not a valid date.
 */
export function formatRelativeTime(timestamp: string, now: number = Date.now()): string {
  const time = Date.parse(timestamp);
  if (Number.isNaN(time)) return timestamp;

  const elapsedSeconds = Math.max(0, Math.floor((now - time) / 1000));
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ['year', 60 * 60 * 24 * 365],
    ['month', 60 * 60 * 24 * 30],
    ['week', 60 * 60 * 24 * 7],
    ['day', 60 * 60 * 24],
    ['hour', 60 * 60],
    ['minute', 60],
    ['second', 1],
  ];
  const [unit, secondsPerUnit] = units.find(([, seconds]) => elapsedSeconds >= seconds) ?? units[units.length - 1];
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(-Math.floor(elapsedSeconds / secondsPerUnit), unit);
}
