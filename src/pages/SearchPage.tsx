import { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, SlidersHorizontal, X, Loader2, ArrowUpDown, ArrowUp, ArrowDown, ChevronDown, Download, Package } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { PluginCard } from '@/components/PluginCard';
import { CategoryFilter } from '@/components/CategoryFilter';
import { Pagination } from '@/components/Pagination';
import type { PluginCategory } from '@/types/plugin';
import { useRegistry } from '@/hooks/useRegistry';
import { PLUGINS_PER_PAGE } from '@/lib/constants';

export type SortOption = 'featured-downloads' | 'downloads-desc' | 'downloads-asc' | 'name-asc' | 'name-desc' | 'date-desc' | 'date-asc';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'featured-downloads', label: 'Featured First' },
  { value: 'downloads-desc', label: 'Most Downloads' },
  { value: 'downloads-asc', label: 'Least Downloads' },
  { value: 'name-asc', label: 'Name (A-Z)' },
  { value: 'name-desc', label: 'Name (Z-A)' },
  { value: 'date-desc', label: 'Newest First' },
  { value: 'date-asc', label: 'Oldest First' },
];

export function SearchPage() {
  const { plugins, loading, error } = useRegistry();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [selectedCategory, setSelectedCategory] = useState<PluginCategory | 'all'>('all');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortOption>('featured-downloads');
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => !document.documentElement.classList.contains('light'));
  const [pageLoaded, setPageLoaded] = useState(false);
  const [particles] = useState(() => generateParticles(20, false));
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sortButtonRef = useRef<HTMLButtonElement>(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });

  // Page load animation
  useEffect(() => {
    const timer = setTimeout(() => setPageLoaded(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // Position dropdown relative to sort button (escapes hero overflow: hidden)
  useEffect(() => {
    if (!sortDropdownOpen) return;
    const updatePos = () => {
      if (sortButtonRef.current) {
        const rect = sortButtonRef.current.getBoundingClientRect();
        setDropdownPos({
          top: rect.bottom + 8,
          left: rect.left,
        });
      }
    };
    updatePos();
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [sortDropdownOpen]);

  // Theme detection
  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Page entrance animation
  useEffect(() => {
    setPageLoaded(true);
  }, []);

  // Theme-aware colors
  const bgColor = isDark ? '#09090B' : '#F8FAFC';
  const surfaceColor = isDark ? 'rgba(24, 24, 27, 0.9)' : 'rgba(255, 255, 255, 0.98)';
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.08)';
  const cardBg = isDark ? 'rgba(24, 24, 27, 0.9)' : 'rgba(255, 255, 255, 0.98)';
  const inputBg = isDark ? 'rgba(17, 17, 19, 0.95)' : 'rgba(255, 255, 255, 0.98)';
  const textPrimary = isDark ? '#FAFAFA' : '#0F172A';
  const textSecondary = isDark ? '#A1A1AA' : '#475569';
  const textMuted = isDark ? '#64748B' : '#94A3B8';
  const brandColor = '#084DE6';
  const cyanColor = '#06B6D4';
  const glowIntensity = isDark ? 0.2 : 0.06;

  // Stats
  const totalPlugins = plugins.filter(p => !p.unavailable).length;
  const totalDownloads = plugins.reduce((acc, p) => acc + (p.download_count ?? 0), 0);

  // Apply sorting logic
  const sortedPlugins = useMemo(() => {
    const sorted = [...plugins];

    switch (sortBy) {
      case 'featured-downloads':
        sorted.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          if (a.featured && b.featured) {
            return (b.download_count ?? 0) - (a.download_count ?? 0);
          }
          return new Date(b.approved_at).getTime() - new Date(a.approved_at).getTime();
        });
        break;
      case 'downloads-desc':
        sorted.sort((a, b) => (b.download_count ?? 0) - (a.download_count ?? 0));
        break;
      case 'downloads-asc':
        sorted.sort((a, b) => (a.download_count ?? 0) - (b.download_count ?? 0));
        break;
      case 'name-asc':
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        sorted.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'date-desc':
        sorted.sort((a, b) => new Date(b.approved_at).getTime() - new Date(a.approved_at).getTime());
        break;
      case 'date-asc':
        sorted.sort((a, b) => new Date(a.approved_at).getTime() - new Date(b.approved_at).getTime());
        break;
    }

    return sorted;
  }, [plugins, sortBy]);

  // Apply filters
  const filtered = useMemo(() => {
    return sortedPlugins.filter(p => {
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.description.toLowerCase().includes(query.toLowerCase()) ||
        p.author.some(a => a.toLowerCase().includes(query.toLowerCase())) ||
        p.keywords?.some(k => k.toLowerCase().includes(query.toLowerCase()));
      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
      return matchesQuery && matchesCategory && !p.unavailable;
    });
  }, [sortedPlugins, query, selectedCategory]);

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / PLUGINS_PER_PAGE);
  const showingStart = filtered.length === 0 ? 0 : (currentPage - 1) * PLUGINS_PER_PAGE + 1;
  const showingEnd = Math.min(currentPage * PLUGINS_PER_PAGE, filtered.length);

  const paginatedPlugins = useMemo(() => {
    const start = (currentPage - 1) * PLUGINS_PER_PAGE;
    return filtered.slice(start, start + PLUGINS_PER_PAGE);
  }, [filtered, currentPage]);

  // Reset to page 1 when filters change
  const handleCategoryChange = (category: PluginCategory | 'all') => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSortChange = (newSort: SortOption) => {
    setSortBy(newSort);
    setSortDropdownOpen(false);
    setCurrentPage(1);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(q => {
      if (query) q.set('q', query);
      else q.delete('q');
      return q;
    });
  };

  const clearFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setMobileFiltersOpen(false);
    setSearchParams({});
    setCurrentPage(1);
  };

  const hasFilters = selectedCategory !== 'all' || query !== '';
  const hasCategoryFilter = selectedCategory !== 'all';

  const getSortIcon = () => {
    switch (sortBy) {
      case 'downloads-desc':
      case 'name-desc':
      case 'date-desc':
        return <ArrowDown size={14} />;
      case 'downloads-asc':
      case 'name-asc':
      case 'date-asc':
        return <ArrowUp size={14} />;
      default:
        return <ArrowUpDown size={14} />;
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: bgColor,
        transition: 'background-color 0.3s ease',
      }}
    >
      {/* Hero Section - Connected to Home Page */}
      <div
        style={{
          position: 'relative',
          background: isDark
            ? `linear-gradient(180deg, rgba(8, 77, 230, 0.12) 0%, rgba(9, 9, 11, 1) 100%)`
            : `linear-gradient(180deg, rgba(59, 130, 246, 0.08) 0%, #F8FAFC 100%)`,
          overflow: 'hidden',
        }}
      >
        {/* Animated background gradient */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: isDark
              ? `radial-gradient(ellipse 80% 60% at 50% 0%, rgba(8, 77, 230, ${glowIntensity}) 0%, transparent 60%),
                  radial-gradient(ellipse 60% 40% at 20% 20%, rgba(34, 211, 238, ${glowIntensity * 0.4}) 0%, transparent 50%),
                  radial-gradient(ellipse 50% 50% at 80% 30%, rgba(139, 92, 246, ${glowIntensity * 0.3}) 0%, transparent 50%)`
              : `radial-gradient(ellipse 80% 60% at 50% 0%, rgba(59, 130, 246, ${glowIntensity}) 0%, transparent 60%),
                  radial-gradient(ellipse 60% 40% at 20% 20%, rgba(6, 182, 212, ${glowIntensity * 0.5}) 0%, transparent 50%)`,
            animation: 'bgShift 20s ease-in-out infinite',
          }}
        />

        {/* Floating bubbles like home page */}
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          {particles.map((p) => (
            <div
              key={p.id}
              style={{
                position: 'absolute',
                left: `${p.left}%`,
                bottom: '-20px',
                width: p.size,
                height: p.size,
                borderRadius: '50%',
                background: isDark
                  ? `linear-gradient(135deg, ${cyanColor}, #A78BFA)`
                  : `linear-gradient(135deg, #3B82F6, #06B6D4)`,
                opacity: p.opacity,
                boxShadow: isDark ? 'none' : `0 0 ${p.size * 3}px rgba(59, 130, 246, 0.4)`,
                animation: `bubbleRise ${p.duration}s ease-in infinite`,
                animationDelay: `${p.delay}s`,
                border: isDark ? 'none' : `1px solid rgba(99, 102, 241, 0.4)`,
              }}
            />
          ))}
        </div>

        {/* Hero content */}
        <div style={{ position: 'relative', maxWidth: '1280px', margin: '0 auto', padding: '48px 24px 32px' }}>
          {/* Header row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '24px',
              marginBottom: '32px',
              flexWrap: 'wrap',
            }}
          >
            {/* Left: Title + Stats */}
            <div style={{ flex: '1', minWidth: '300px' }}>
              <h1
                style={{
                  fontSize: 'clamp(28px, 4vw, 40px)',
                  fontWeight: 900,
                  color: textPrimary,
                  letterSpacing: '-1px',
                  marginBottom: '12px',
                }}
              >
                Plugin Registry
              </h1>

              {/* Stats row - simplified */}
              <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Package size={20} style={{ color: brandColor }} />
                  <span style={{ fontSize: '18px', fontWeight: 700, color: textPrimary }}>
                    {totalPlugins}
                  </span>
                  <span style={{ fontSize: '14px', color: textMuted }}>plugins registered</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Download size={20} style={{ color: cyanColor }} />
                  <span style={{ fontSize: '18px', fontWeight: 700, color: textPrimary }}>
                    {totalDownloads >= 1000000 ? `${(totalDownloads / 1000000).toFixed(1)}M` : totalDownloads >= 1000 ? `${(totalDownloads / 1000).toFixed(1)}K` : totalDownloads}
                  </span>
                  <span style={{ fontSize: '14px', color: textMuted }}>downloads</span>
                </div>
              </div>
            </div>

            {/* Right: Search bar */}
            <div style={{ width: '100%', maxWidth: '420px' }}>
              <form onSubmit={handleSearch}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    borderRadius: '14px',
                    border: `1px solid ${borderColor}`,
                    backgroundColor: inputBg,
                    backdropFilter: 'blur(12px)',
                    padding: '6px 6px 6px 18px',
                    boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.3)' : '0 4px 24px rgba(0,0,0,0.08)',
                  }}
                >
                  <Search size={20} style={{ color: textMuted, flexShrink: 0 }} />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={e => handleSearchChange(e.target.value)}
                    placeholder="Search by name, author, keyword..."
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      color: textPrimary,
                      fontSize: '15px',
                      padding: '8px 0',
                    }}
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => handleSearchChange('')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '32px',
                        height: '32px',
                        border: 'none',
                        background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                        color: textMuted,
                        cursor: 'pointer',
                        borderRadius: '8px',
                      }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>

          {/* Controls row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '16px',
              flexWrap: 'wrap',
            }}
          >
            {/* Left: Filters */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 16px',
                  borderRadius: '10px',
                  border: `1px solid ${borderColor}`,
                  backgroundColor: surfaceColor,
                  color: textPrimary,
                  fontSize: '13px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <SlidersHorizontal size={16} />
                Category
                {hasCategoryFilter && (
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '6px',
                      backgroundColor: brandColor,
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  >
                    {CATEGORY_LABELS_SHORT[selectedCategory as keyof typeof CATEGORY_LABELS_SHORT] || '1'}
                  </span>
                )}
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  ref={sortButtonRef}
                  onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: `1px solid ${borderColor}`,
                    backgroundColor: surfaceColor,
                    color: textPrimary,
                    fontSize: '13px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  {getSortIcon()}
                  {SORT_OPTIONS.find(o => o.value === sortBy)?.label}
                  <ChevronDown
                    size={14}
                    style={{
                      transition: 'transform 0.15s ease',
                      transform: sortDropdownOpen ? 'rotate(180deg)' : 'none',
                    }}
                  />
                </button>

                {sortDropdownOpen && createPortal(
                  <>
                    <div
                      style={{ position: 'fixed', inset: 0, zIndex: 9998 }}
                      onClick={() => setSortDropdownOpen(false)}
                    />
                    <div
                      style={{
                        position: 'fixed',
                        top: dropdownPos.top,
                        left: dropdownPos.left,
                        minWidth: '180px',
                        backgroundColor: cardBg,
                        border: `1px solid ${borderColor}`,
                        borderRadius: '12px',
                        boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(0,0,0,0.1)',
                        backdropFilter: 'blur(12px)',
                        zIndex: 9999,
                        overflow: 'hidden',
                      }}
                    >
                      {SORT_OPTIONS.map(option => (
                        <button
                          key={option.value}
                          onClick={() => handleSortChange(option.value)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            width: '100%',
                            padding: '12px 16px',
                            border: 'none',
                            backgroundColor: sortBy === option.value ? (isDark ? 'rgba(8, 77, 230, 0.15)' : 'rgba(8, 77, 230, 0.08)') : 'transparent',
                            color: sortBy === option.value ? brandColor : textSecondary,
                            fontSize: '13px',
                            fontWeight: sortBy === option.value ? 600 : 400,
                            cursor: 'pointer',
                            textAlign: 'left',
                            transition: 'background-color 0.15s ease',
                          }}
                        >
                          {sortBy === option.value && (
                            sortBy.includes('asc') ? <ArrowUp size={14} /> :
                            sortBy.includes('desc') ? <ArrowDown size={14} /> :
                            <ArrowUpDown size={14} />
                          )}
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </>,
                  document.body
                )}
              </div>

              {hasFilters && (
                <button
                  onClick={clearFilters}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: brandColor,
                    fontSize: '13px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  <X size={14} />
                  Clear
                </button>
              )}
            </div>

            {/* Right: Results with "found" */}
            <span style={{ fontSize: '14px', color: textMuted }}>
              <span style={{ fontWeight: 700, color: textPrimary }}>{filtered.length}</span> plugins found
            </span>
          </div>
        </div>
      </div>

      {/* Mobile filters */}
      {mobileFiltersOpen && (
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: '12px',
            border: `1px solid ${borderColor}`,
            padding: '16px',
            margin: '0 24px 20px',
            maxWidth: '1280px',
            marginLeft: 'auto',
            marginRight: 'auto',
            backdropFilter: 'blur(12px)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h3 style={{ fontSize: '14px', fontWeight: 600, color: textPrimary }}>Filter by Category</h3>
            <button
              onClick={() => setMobileFiltersOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '28px',
                height: '28px',
                border: 'none',
                background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                color: textMuted,
                cursor: 'pointer',
                borderRadius: '6px',
              }}
            >
              <X size={16} />
            </button>
          </div>
          <CategoryFilter selected={selectedCategory} onChange={handleCategoryChange} />
        </div>
      )}

      {/* Main content */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px 64px' }}>
        {/* Loading state */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <Loader2 size={40} style={{ color: brandColor, animation: 'spin 0.8s linear infinite', marginBottom: '16px' }} />
            <p style={{ fontSize: '14px', color: textMuted }}>Loading plugins…</p>
          </div>
        )}

        {error && !loading && (
          <div
            style={{
              padding: '20px',
              borderRadius: '12px',
              border: `1px solid ${isDark ? 'rgba(239, 68, 68, 0.3)' : '#FECACA'}`,
              backgroundColor: isDark ? 'rgba(239, 68, 68, 0.08)' : '#FEF2F2',
              textAlign: 'center',
            }}
          >
            <p style={{ fontSize: '14px', color: isDark ? '#FCA5A5' : '#991B1B' }}>Failed to load plugins: {error}</p>
          </div>
        )}

        {!loading && (
          <>
            {filtered.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '80px 20px',
                  backgroundColor: surfaceColor,
                  borderRadius: '20px',
                  border: `1px solid ${borderColor}`,
                  backdropFilter: 'blur(8px)',
                }}
              >
                <div style={{ fontSize: '56px', marginBottom: '20px' }}>🔍</div>
                <p style={{ fontSize: '18px', fontWeight: 600, color: textSecondary, marginBottom: '8px' }}>No plugins found</p>
                <p style={{ fontSize: '14px', color: textMuted, marginBottom: '24px' }}>
                  {query ? `No results for "${query}"` : 'No plugins match your filters'}
                </p>
                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    style={{
                      padding: '12px 28px',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: 'white',
                      background: `linear-gradient(135deg, ${brandColor}, ${cyanColor})`,
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      boxShadow: `0 4px 16px ${isDark ? 'rgba(8, 77, 230, 0.4)' : 'rgba(8, 77, 230, 0.2)'}`,
                    }}
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Plugin grid - 4 columns on large screens */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '16px',
                  }}
                >
                  {paginatedPlugins.map((plugin, index) => (
                    <div
                      key={plugin.id}
                      style={{
                        animation: pageLoaded ? `fadeInUp 0.4s ease-out ${0.05 + index * 0.03}s backwards` : 'none',
                      }}
                    >
                      <PluginCard plugin={plugin} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {filtered.length > PLUGINS_PER_PAGE && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    itemsPerPage={PLUGINS_PER_PAGE}
                    totalItems={filtered.length}
                    showingStart={showingStart}
                    showingEnd={showingEnd}
                  />
                )}
              </>
            )}
          </>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes bgShift {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes bubbleRise {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-100vh) scale(0.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// Short category labels for compact display
const CATEGORY_LABELS_SHORT: Record<string, string> = {
  all: 'All',
  admin: 'Admin',
  economy: 'Economy',
  chat: 'Chat',
  world: 'World',
  protection: 'Protection',
  gameplay: 'Gameplay',
  fun: 'Fun',
  api: 'API',
  tools: 'Tools',
  misc: 'Misc',
};

// Generate particles
function generateParticles(count: number, isDark: boolean) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: isDark ? Math.random() * 6 + 3 : Math.random() * 8 + 4,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 10,
    opacity: isDark ? Math.random() * 0.15 + 0.05 : Math.random() * 0.3 + 0.2,
  }));
}
