import { useState, useEffect } from 'react';
import { Github, Heart } from 'lucide-react';
import { REGISTRY_URL } from '@/lib/constants';

export function Footer() {
  const [isDark, setIsDark] = useState(() => !document.documentElement.classList.contains('light'));

  useEffect(() => {
    const checkDark = () => setIsDark(!document.documentElement.classList.contains('light'));
    checkDark();
    const obs = new MutationObserver(checkDark);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  const bgColor = isDark ? '#09090B' : '#F8FAFC';
  const textMuted = isDark ? '#64748B' : '#94A3B8';
  const borderColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
  const cyanColor = '#06B6D4';

  return (
    <footer style={{ backgroundColor: bgColor, transition: 'background-color 0.3s ease' }}>
      <div style={{ borderTop: `1px solid ${borderColor}`, padding: '24px', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '12px', color: textMuted }}>
          © 2026 Axolotl-PM
          <span style={{ margin: '0 8px' }}>•</span>
          <a href={REGISTRY_URL} target="_blank" rel="noopener noreferrer" style={{ color: textMuted, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', transition: 'color 0.2s ease' }}>
            <Github size={12} />
            GitHub
          </a>
          <span style={{ margin: '0 8px' }}>•</span>
          Built with <Heart size={11} style={{ color: cyanColor, fill: cyanColor, margin: '0 2px' }} /> for PocketMine-MP
        </div>
      </div>
    </footer>
  );
}
