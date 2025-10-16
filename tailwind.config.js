/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 统一颜色Token系统
        ink: 'var(--color-ink)',
        panel: 'var(--color-panel)',
        'accent-a': 'var(--color-accent-a)',
        'accent-b': 'var(--color-accent-b)',
        'grad-top': 'var(--color-grad-top)',
        'grad-mid': 'var(--color-grad-mid)',
        'grad-bottom': 'var(--color-grad-bottom)',
        muted: 'var(--color-muted)',
        
        // 兼容性保留
        primary: {
          DEFAULT: 'var(--color-accent-a)',
          50: '#FFF4F0',
          100: '#FFE8E0',
          200: '#FFD1C1',
          300: '#FFBA9F',
          400: '#FF9D6D',
          500: 'var(--color-accent-a)',
          600: '#E55A2B',
          700: '#CC4A21',
          800: '#B33A17',
          900: '#992A0D'
        },
        secondary: {
          DEFAULT: 'var(--color-accent-b)',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: 'var(--color-accent-b)',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A'
        }
      },
      backgroundImage: {
        'gradient-hero': 'var(--gradient-hero)',
        'gradient-subtle': 'var(--gradient-subtle)',
        'gradient-badge': 'var(--gradient-badge)',
      },
      borderRadius: {
        'card': 'var(--radius-card)',
        'button': 'var(--radius-button)',
        'badge': 'var(--radius-badge)',
        'input': 'var(--radius-input)',
      },
      boxShadow: {
        'light': 'var(--shadow-light)',
        'medium': 'var(--shadow-medium)',
        'heavy': 'var(--shadow-heavy)',
      },
      opacity: {
        'muted': 'var(--opacity-muted)',
        'subtle': 'var(--opacity-subtle)',
        'badge': 'var(--opacity-badge)',
        'overlay': 'var(--opacity-overlay)',
      },
      scale: {
        '108': '1.08',
        '112': '1.12',
      },
      translate: {
        '14': '3.5rem', // 56px
        '8': '2rem',    // 32px
      }
    },
  },
  plugins: [],
};
