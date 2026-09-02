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
 * Format a number into compact notation (e.g. 1.2K, 3.4M).
 */
export function formatCompact(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}
