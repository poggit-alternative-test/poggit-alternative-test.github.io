import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui';
import { cn } from '@/lib/cn';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems: number;
  showingStart: number;
  showingEnd: number;
}

/** Pages to render: first, last, and a window around the current page, with gaps as 'gap'. */
function pageWindow(current: number, total: number): Array<number | 'gap'> {
  const pages: Array<number | 'gap'> = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - current) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== 'gap') pages.push('gap');
  }
  return pages;
}

export function Pagination({ currentPage, totalPages, onPageChange, totalItems, showingStart, showingEnd }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <p className="text-sm text-muted-foreground tabular-nums" aria-live="polite">
        Showing {showingStart}&ndash;{showingEnd} of {totalItems}
      </p>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          leftIcon={<ChevronLeft size={14} aria-hidden="true" />}
        >
          Previous
        </Button>

        <ul className="flex items-center gap-1">
          {pageWindow(currentPage, totalPages).map((page, i) =>
            page === 'gap' ? (
              <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-sm text-muted-foreground">
                &hellip;
              </li>
            ) : (
              <li key={page}>
                <button
                  type="button"
                  onClick={() => onPageChange(page)}
                  aria-label={`Page ${page}`}
                  aria-current={page === currentPage ? 'page' : undefined}
                  className={cn(
                    'h-8 min-w-8 rounded-md px-2 text-sm font-medium tabular-nums transition-colors',
                    page === currentPage
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {page}
                </button>
              </li>
            ),
          )}
        </ul>

        <Button
          variant="ghost"
          size="sm"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          rightIcon={<ChevronRight size={14} aria-hidden="true" />}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
