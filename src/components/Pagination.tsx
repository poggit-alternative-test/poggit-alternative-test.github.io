import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  itemsPerPage: number;
  totalItems: number;
  showingStart: number;
  showingEnd: number;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  showingStart,
  showingEnd,
  totalItems,
}: PaginationProps) {
  const { colors } = useTheme();

  if (totalPages <= 1) return null;

  // Generate page numbers to show
  const getPageNumbers = (): (number | 'ellipsis')[] => {
    const pages: (number | 'ellipsis')[] = [];
    const delta = 1; // Pages to show on each side of current

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== 'ellipsis') {
        pages.push('ellipsis');
      }
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  const buttonBase: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '36px',
    height: '36px',
    padding: '0 8px',
    borderRadius: '8px',
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.surface,
    color: colors.textSecondary,
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  };

  const buttonHover: React.CSSProperties = {
    ...buttonBase,
    borderColor: colors.brand,
    color: colors.brand,
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '16px',
        marginTop: '32px',
        paddingTop: '24px',
        borderTop: `1px solid ${colors.border}`,
      }}
    >
      {/* Results info */}
      <p
        style={{
          fontSize: '13px',
          color: colors.textMuted,
        }}
      >
        Showing <span style={{ fontWeight: 600, color: colors.textSecondary }}>{showingStart}</span>
        {' '}-{' '}
        <span style={{ fontWeight: 600, color: colors.textSecondary }}>{showingEnd}</span>
        {' '}of{' '}
        <span style={{ fontWeight: 600, color: colors.textSecondary }}>{totalItems}</span>
        {' '}plugins
      </p>

      {/* Page buttons */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}
      >
        {/* First page */}
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          style={{
            ...buttonBase,
            opacity: currentPage === 1 ? 0.5 : 1,
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
          }}
          aria-label="Go to first page"
        >
          <ChevronsLeft size={16} />
        </button>

        {/* Previous page */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            ...buttonBase,
            opacity: currentPage === 1 ? 0.5 : 1,
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
          }}
          aria-label="Go to previous page"
        >
          <ChevronLeft size={16} />
        </button>

        {/* Page numbers */}
        {pageNumbers.map((page, index) =>
          page === 'ellipsis' ? (
            <span
              key={`ellipsis-${index}`}
              style={{
                ...buttonBase,
                border: 'none',
                background: 'transparent',
                cursor: 'default',
              }}
            >
              …
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              style={
                currentPage === page
                  ? {
                      ...buttonBase,
                      backgroundColor: colors.brand,
                      borderColor: colors.brand,
                      color: '#FFFFFF',
                      fontWeight: 600,
                    }
                  : buttonBase
              }
              onMouseEnter={(e) => {
                if (currentPage !== page) {
                  Object.assign(e.currentTarget.style, buttonHover);
                }
              }}
              onMouseLeave={(e) => {
                if (currentPage !== page) {
                  e.currentTarget.style.borderColor = colors.border;
                  e.currentTarget.style.color = colors.textSecondary;
                }
              }}
              aria-label={`Go to page ${page}`}
              aria-current={currentPage === page ? 'page' : undefined}
            >
              {page}
            </button>
          )
        )}

        {/* Next page */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            ...buttonBase,
            opacity: currentPage === totalPages ? 0.5 : 1,
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
          }}
          aria-label="Go to next page"
        >
          <ChevronRight size={16} />
        </button>

        {/* Last page */}
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          style={{
            ...buttonBase,
            opacity: currentPage === totalPages ? 0.5 : 1,
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
          }}
          aria-label="Go to last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>

      {/* Items per page selector */}
      <ItemsPerPageSelector />
    </div>
  );
}

// Small component for selecting items per page
interface ItemsPerPageSelectorProps {
  // Could be extended to accept props for controlled items per page
}

function ItemsPerPageSelector() {
  // Placeholder for future items-per-page selector
  // Currently hardcoded to constant
  return null;
}
