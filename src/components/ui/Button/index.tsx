import { forwardRef, type ButtonHTMLAttributes, type ReactNode, useState, useEffect } from 'react';
import { Spinner } from '../Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const sizeStyles: Record<ButtonSize, { h: string; px: string; py: string; text: string; gap: string }> = {
  sm: { h: '32px', px: '12px', py: '6px', text: '12px', gap: '6px' },
  md: { h: '40px', px: '16px', py: '10px', text: '14px', gap: '8px' },
  lg: { h: '48px', px: '24px', py: '14px', text: '15px', gap: '10px' },
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    leftIcon,
    rightIcon,
    disabled,
    children,
    style,
    ...rest
  },
  ref
) {
  const s = sizeStyles[size];
  const [isHovered, setIsHovered] = useState(false);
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

  // Base styles shared across variants
  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: s.gap,
    height: s.h,
    paddingLeft: s.px,
    paddingRight: s.px,
    fontSize: s.text,
    fontWeight: 600,
    borderRadius: '12px',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    whiteSpace: 'nowrap',
    opacity: disabled || loading ? 0.6 : 1,
    ...style,
  };

  // Variant-specific styles with theme awareness
  const getVariantStyles = (): React.CSSProperties => {
    switch (variant) {
      case 'primary':
        return {
          background: 'linear-gradient(135deg, #084DE6, #22D3EE)',
          color: '#FFFFFF',
          border: 'none',
          boxShadow: '0 4px 20px rgba(8, 77, 230, 0.3)',
        };
      case 'secondary':
        if (isDark) {
          return {
            background: 'rgba(255, 255, 255, 0.05)',
            color: '#F8FAFC',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            backdropFilter: 'blur(10px)',
          };
        } else {
          return {
            background: 'rgba(255, 255, 255, 0.8)',
            color: '#0F172A',
            border: '1px solid rgba(0, 0, 0, 0.1)',
            backdropFilter: 'blur(10px)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
          };
        }
      case 'ghost':
        if (isDark) {
          return {
            background: 'transparent',
            color: '#A1A1AA',
            border: '1px solid transparent',
          };
        } else {
          return {
            background: 'transparent',
            color: '#475569',
            border: '1px solid transparent',
          };
        }
      case 'danger':
        return {
          background: '#EF4444',
          color: '#FFFFFF',
          border: '1px solid #EF4444',
          boxShadow: '0 4px 20px rgba(239, 68, 68, 0.3)',
        };
      default:
        return {};
    }
  };

  const getHoverStyles = (): React.CSSProperties => {
    if (disabled || loading) return {};
    switch (variant) {
      case 'primary':
        return {
          transform: 'translateY(-3px)',
          boxShadow: '0 8px 35px rgba(8, 77, 230, 0.4)',
        };
      case 'secondary':
        if (isDark) {
          return {
            background: 'rgba(255, 255, 255, 0.1)',
            borderColor: 'rgba(255, 255, 255, 0.15)',
          };
        } else {
          return {
            background: 'rgba(255, 255, 255, 1)',
            borderColor: 'rgba(0, 0, 0, 0.15)',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
          };
        }
      case 'ghost':
        if (isDark) {
          return {
            background: 'rgba(255, 255, 255, 0.05)',
            color: '#F8FAFC',
          };
        } else {
          return {
            background: 'rgba(0, 0, 0, 0.05)',
            color: '#0F172A',
          };
        }
      case 'danger':
        return {
          background: '#DC2626',
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 30px rgba(239, 68, 68, 0.4)',
        };
      default:
        return {};
    }
  };

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      style={{
        ...baseStyle,
        ...getVariantStyles(),
        ...(isHovered ? getHoverStyles() : {}),
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...rest}
    >
      {loading && <Spinner size="sm" />}
      {!loading && leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
});
