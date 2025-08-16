import type { Config } from 'tailwindcss';
import { fontFamily } from 'tailwindcss/defaultTheme';

// TODO: Configure Stylelint to catch missing or misspelled CSS variables instead of failing silently
const config = {
  darkMode: ['class'],
  content: [
    './src/views/**/*.{ts,tsx}',
    './src/pages/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
    './src/app/**/*.{ts,tsx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1.5rem',
        lg: '0rem',
      },
      screens: {
        '2xl': '1400px',
        xl: '1300px',
        lg: '1024px',
        xs: '376px',
      },
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-manrope)', ...fontFamily.sans],
      },
      fontSize: {
        h1: '3rem',
        h2: '2.5rem',
        h3: '2rem',
        h4: '1.5rem',
        h5: '1.25rem',
        h6: '1.125rem',
        xl: '1.125rem',
        lg: '1rem',
        md: '0.875rem',
        sm: '0.75rem',
        xs: '0.625rem',
      },
      lineHeight: {
        h1: '58px',
        h2: '48px',
        h3: '40px',
        h4: '31px',
        h5: '28px',
        h6: '25px',
        xl: '27px',
        lg: '24px',
        md: '22px',
        sm: '19px',
        xs: '16px',
      },
      fontWeight: {
        bold: '700',
        semibold: '600',
        medium: '500',
        regular: '400',
      },
      colors: {
        'pure-white': 'var(--color-pure-white)',
        border: 'var(--color-border)',
        input: 'var(--color-input)',
        ring: 'var(--color-ring)',
        background: 'var(--color-background)',
        foreground: 'var(--color-foreground)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          400: 'var(--color-primary-400)',
          300: 'var(--color-primary-300)',
          200: 'var(--color-primary-200)',
          100: 'var(--color-primary-100)',
          foreground: 'var(--color-primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--color-secondary)',
          400: 'var(--color-secondary-400)',
          300: 'var(--color-secondary-300)',
          200: 'var(--color-secondary-200)',
          100: 'var(--color-secondary-100)',
          foreground: 'var(--color-secondary-foreground)',
        },
        greyscale: {
          900: 'var(--color-greyscale-900)',
          800: 'var(--color-greyscale-800)',
          700: 'var(--color-greyscale-700)',
          600: 'var(--color-greyscale-600)',
          500: 'var(--color-greyscale-500)',
          400: 'var(--color-greyscale-400)',
          300: 'var(--color-greyscale-300)',
          200: 'var(--color-greyscale-200)',
          100: 'var(--color-greyscale-100)',
          50: 'var(--color-greyscale-50)',
        },
        yellow: {
          DEFAULT: 'var(--color-yellow)',
          400: 'var(--color-yellow-400)',
          300: 'var(--color-yellow-300)',
          200: 'var(--color-yellow-200)',
          100: 'var(--color-yellow-100)',
        },
        alert: {
          success: {
            DEFAULT: 'var(--color-alert-success-base)',
            dark: 'var(--color-alert-success-dark)',
            light: 'var(--color-alert-success-light)',
          },
          warning: {
            DEFAULT: 'var(--color-alert-warning-base)',
            dark: 'var(--color-alert-warning-dark)',
            light: 'var(--color-alert-warning-light)',
          },
          error: {
            DEFAULT: 'var(--color-alert-error-base)',
            dark: 'var(--color-alert-error-dark)',
            light: 'var(--color-alert-error-light)',
          },
        },
        destructive: {
          DEFAULT: 'var(--color-destructive)',
          foreground: 'var(--color-destructive-foreground)',
        },
        muted: {
          DEFAULT: 'var(--color-muted)',
          foreground: 'var(--color-muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          foreground: 'var(--color-accent-foreground)',
        },
        popover: {
          DEFAULT: 'var(--color-popover)',
          foreground: 'var(--color-popover-foreground)',
        },
        card: {
          DEFAULT: 'var(--color-card)',
          foreground: 'var(--color-card-foreground)',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    function ({ addUtilities }: { addUtilities: (utilities: any) => void }) {
      const newUtilities = {
        '.no-scrollbar::-webkit-scrollbar': {
          display: 'none',
        },
        '.no-scrollbar': {
          '-ms-overflow-style': 'none',
          'scrollbar-width': 'none',
        },
      };
      addUtilities(newUtilities);
    },
  ],
} satisfies Config;

export default config;
