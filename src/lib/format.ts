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
