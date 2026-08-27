import { useState, useEffect } from 'react';
import type { PluginCategory } from '../types/plugin';
import { ALL_CATEGORIES, CATEGORY_LABELS } from '../types/plugin';

interface CategoryFilterProps {
  selected: PluginCategory | 'all';
  onChange: (value: PluginCategory | 'all') => void;
}

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const brandColor = '#084DE6';
  const brandBg = isDark ? 'rgba(8, 77, 230, 0.15)' : 'rgba(8, 77, 230, 0.1)';
  const textSecondary = isDark ? '#A1A1AA' : '#475569';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      <button
        onClick={() => onChange('all')}
        style={{
          display: 'block',
          width: '100%',
          textAlign: 'left',
          padding: '8px 12px',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: selected === 'all' ? 600 : 400,
          color: selected === 'all' ? brandColor : textSecondary,
          backgroundColor: selected === 'all' ? brandBg : 'transparent',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
      >
        All categories
      </button>
      {ALL_CATEGORIES.map(cat => (
        <button
          key={cat}
          onClick={() => onChange(cat)}
          style={{
            display: 'block',
            width: '100%',
            textAlign: 'left',
            padding: '8px 12px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: selected === cat ? 600 : 400,
            color: selected === cat ? brandColor : textSecondary,
            backgroundColor: selected === cat ? brandBg : 'transparent',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          {CATEGORY_LABELS[cat]}
        </button>
      ))}
    </div>
  );
}
