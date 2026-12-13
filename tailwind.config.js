import defaultTheme from 'tailwindcss/defaultTheme';

/**
 * Design tokens live as CSS variables in src/index.css (RGB triplets, light on
 * :root and dark on .dark). Tailwind only maps them to utility names, so a theme
 * change never needs a rebuild and `bg-primary/10`-style opacity still works.
 */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: token('background'),
        foreground: token('foreground'),
        card: token('card'),
        muted: {
          DEFAULT: token('muted'),
          foreground: token('muted-foreground'),
        },
        border: token('border'),
        ring: token('ring'),
        primary: {
          DEFAULT: token('primary'),
          foreground: token('primary-foreground'),
        },
        // Text/link colour. Brand blue fails contrast on the dark background,
        // so it flips to Catppuccin blue there.
        link: token('link'),
        success: { DEFAULT: token('success'), fg: token('success-fg') },
        warning: { DEFAULT: token('warning'), fg: token('warning-fg') },
        danger: {
          DEFAULT: token('danger'),
          fg: token('danger-fg'),
          foreground: token('danger-foreground'),
        },

        // Legacy brand scale — only for pages not yet migrated to the tokens above.
        brand: {
          50: '#EBF5FF',
          100: '#D9EBFF',
          200: '#BAD6FF',
          300: '#8BBAFF',
          400: '#508DFF',
          500: '#1F65FF',
          600: '#084DE6',
          700: '#0137C1',
          800: '#012A98',
          900: '#012170',
          950: '#010B2E',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', ...defaultTheme.fontFamily.sans],
        // Only for versions, tags and code — not for decorative labels.
        mono: defaultTheme.fontFamily.mono,
      },
      borderRadius: {
        DEFAULT: '8px',
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
        '3xl': '24px',
      },
    },
  },
  plugins: [],
};
