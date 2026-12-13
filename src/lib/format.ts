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

/**
 * Format a number into compact notation (e.g. 1.2K, 3.4M).
 */
export function formatCompact(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}
