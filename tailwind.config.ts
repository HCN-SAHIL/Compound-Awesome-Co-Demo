import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50: 'var(--bg-panel)',
          100: 'var(--bg-page)',
          200: 'var(--bg-cream)',
          300: 'var(--border-subtle)',
          400: 'var(--border-input)',
        },
        iron: {
          700: 'var(--text-muted)',
          800: 'var(--text-body)',
          900: 'var(--text-ink)',
          950: '#05060B',
        },
        rust: {
          400: '#FF5252',
          500: '#EF233C',
          600: '#D90429',
          700: '#A8001D',
          800: '#7A0014',
        },
        brass: {
          300: '#FFE875',
          400: '#FFD100',
          500: '#F5B700',
          600: 'var(--gold-accent)',
        },
        patina: {
          500: '#0077FF',
          600: 'var(--cobalt-accent)',
        },
        comic: {
          red: '#D90429',
          yellow: '#FFD100',
          blue: '#0055CC',
          ink: 'var(--comic-border)',
          paper: 'var(--bg-page)',
        },
      },
      fontFamily: {
        comic: ['var(--font-comic)', 'Georgia', 'serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'Arial', 'sans-serif'],
        mono: ['var(--font-mono)', 'Consolas', 'monospace'],
      },
      backgroundImage: {
        'workshop-grid':
          'radial-gradient(rgba(13, 15, 24, 0.14) 1px, transparent 1px)',
        'comic-halftone':
          'radial-gradient(var(--halftone-dot) 1.5px, transparent 1.5px)',
      },
    },
  },
  plugins: [],
};

export default config;
