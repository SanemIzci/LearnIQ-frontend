/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: 'hsl(var(--color-canvas) / <alpha-value>)',
        surface: {
          DEFAULT: 'hsl(var(--color-surface) / <alpha-value>)',
          subtle: 'hsl(var(--color-surface-subtle) / <alpha-value>)',
        },
        'border-subtle': 'hsl(var(--color-border-subtle) / <alpha-value>)',
        'border-strong': 'hsl(var(--color-border-strong) / <alpha-value>)',
        'text-primary': 'hsl(var(--color-text-primary) / <alpha-value>)',
        'text-secondary': 'hsl(var(--color-text-secondary) / <alpha-value>)',
        'text-muted': 'hsl(var(--color-text-muted) / <alpha-value>)',
        brand: {
          DEFAULT: 'hsl(var(--color-brand-primary) / <alpha-value>)',
          hover: 'hsl(var(--color-brand-hover) / <alpha-value>)',
          soft: 'hsl(var(--color-brand-soft) / <alpha-value>)',
        },
        success: {
          bg: 'hsl(var(--color-success-bg) / <alpha-value>)',
          text: 'hsl(var(--color-success-text) / <alpha-value>)',
          border: 'hsl(var(--color-success-border) / <alpha-value>)',
        },
        warning: {
          bg: 'hsl(var(--color-warning-bg) / <alpha-value>)',
          text: 'hsl(var(--color-warning-text) / <alpha-value>)',
          border: 'hsl(var(--color-warning-border) / <alpha-value>)',
        },
        danger: {
          bg: 'hsl(var(--color-danger-bg) / <alpha-value>)',
          text: 'hsl(var(--color-danger-text) / <alpha-value>)',
          border: 'hsl(var(--color-danger-border) / <alpha-value>)',
        },
        /* Geriye dönük uyumluluk anahtarları */
        border: 'hsl(var(--border) / <alpha-value>)',
        input: 'hsl(var(--input) / <alpha-value>)',
        ring: 'hsl(var(--ring) / <alpha-value>)',
        background: 'hsl(var(--background) / <alpha-value>)',
        foreground: 'hsl(var(--foreground) / <alpha-value>)',
        primary: {
          DEFAULT: 'hsl(var(--primary) / <alpha-value>)',
          foreground: 'hsl(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary) / <alpha-value>)',
          foreground: 'hsl(var(--secondary-foreground) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive) / <alpha-value>)',
          foreground: 'hsl(var(--destructive-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted) / <alpha-value>)',
          foreground: 'hsl(var(--muted-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent) / <alpha-value>)',
          foreground: 'hsl(var(--accent-foreground) / <alpha-value>)',
        },
        card: {
          DEFAULT: 'hsl(var(--card) / <alpha-value>)',
          foreground: 'hsl(var(--card-foreground) / <alpha-value>)',
        },
      },
      borderRadius: {
        xl: '0.75rem',
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
      boxShadow: {
        floating: '0 10px 28px -8px rgba(24, 26, 27, 0.14)',
      },
    },
  },
  plugins: [],
};

