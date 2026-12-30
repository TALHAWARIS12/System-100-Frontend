/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'Satoshi', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        /* Canonical Gold Circle Capital Palette */
        navy: {
          950: '#060B18',
          900: '#091124', // Primary Background
          850: '#0C1632',
          800: '#0E1A3C', // Gradient End
          700: '#13224B', // Surface / Glassmorphic Base
          600: '#172C63',
        },
        cobalt: {
          50:  '#EDF2FD',
          100: '#D4E1FA',
          200: '#A6C1F4',
          300: '#6E98EC',
          400: '#3D6ED6',
          500: '#1B3D8A', // Vivid Royal Cobalt Blue (Brand Core)
          600: '#163170',
          700: '#13224B', // Glass Surface Base
          800: '#0E1A3C', // Background Gradient End
          900: '#091124', // Primary Background
          950: '#060B18',
          DEFAULT: '#1B3D8A',
        },
        gold: {
          50:  '#FFFBE6',
          100: '#FFF2B2',
          200: '#F5DC86',
          300: '#FFD700', // Highlight Gold
          400: '#E5B83B', // Warm Muted / Soft Gold
          500: '#D4AF37', // Primary Brushed Metallic Gold
          600: '#BC9629',
          700: '#A37E1E', // Deep Gold
          800: '#7C5E14',
          900: '#553F0C',
          DEFAULT: '#D4AF37',
          highlight: '#FFD700',
          muted: '#E5B83B',
          deep: '#A37E1E',
        },
        status: {
          success: '#10B981',
          danger: '#EF4444',
          warning: '#FFD700',
        },
        /* Semantic Tailwind Aliases Mapped to Gold Circle Capital Tokens */
        primary: {
          50:  '#FFFBE6',
          100: '#FFF2B2',
          200: '#F5DC86',
          300: '#FFD700',
          400: '#E5B83B',
          500: '#D4AF37',
          600: '#BC9629',
          700: '#A37E1E',
          800: '#7C5E14',
          900: '#553F0C',
        },
        dark: {
          50:  '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8', // Muted Slate-Blue
          500: '#64748B',
          600: '#1B3D8A', // Core Royal Cobalt
          700: '#13224B', // Sapphire-Cobalt Surface
          800: '#0E1A3C', // Deep Royal Gradient End
          900: '#091124', // Primary Deep Navy Background
          950: '#060B18',
        },
        info: {
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          900: '#1B3D8A',
        },
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        'gcc-card': '0 4px 20px rgba(27, 61, 138, 0.25), 0 0 1px rgba(212, 175, 55, 0.15)',
        'gcc-card-hover': '0 10px 30px rgba(27, 61, 138, 0.36), 0 0 18px rgba(212, 175, 55, 0.18)',
        'gcc-nav-active': '0 0 16px rgba(212, 175, 55, 0.14), inset 0 0 12px rgba(212, 175, 55, 0.06)',
        'gcc-gold': '0 4px 20px rgba(212, 175, 55, 0.30)',
        'gcc-gold-lg': '0 6px 28px rgba(255, 215, 0, 0.40)',
        'gcc-cobalt': '0 6px 24px rgba(27, 61, 138, 0.45)',
      },
      backgroundImage: {
        'gcc-navy': 'linear-gradient(145deg, #091124 0%, #0C1632 48%, #0E1A3C 100%)',
        'gcc-gold': 'linear-gradient(135deg, #FFD700 0%, #E5B83B 35%, #D4AF37 70%, #A37E1E 100%)',
        'gcc-cobalt': 'linear-gradient(135deg, #1B3D8A 0%, #13224B 100%)',
        'gcc-card-top': 'linear-gradient(90deg, transparent 0%, rgba(212, 175, 55, 0.55) 50%, transparent 100%)',
      },
      keyframes: {
        'gold-pulse': {
          '0%, 100%': {
            boxShadow: '0 0 14px rgba(212, 175, 55, 0.22), 0 0 1px rgba(212, 175, 55, 0.40)',
          },
          '50%': {
            boxShadow: '0 0 26px rgba(255, 215, 0, 0.42), 0 0 4px rgba(212, 175, 55, 0.65)',
          },
        },
        'gold-shimmer': {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        'orbital-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'slide-up-fade': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'gold-pulse': 'gold-pulse 2.6s ease-in-out infinite',
        'gold-shimmer': 'gold-shimmer 3.5s linear infinite',
        'orbital-slow': 'orbital-slow 24s linear infinite',
        'slide-up-fade': 'slide-up-fade 0.42s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
