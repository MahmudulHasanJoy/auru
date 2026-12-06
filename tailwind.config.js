/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bd: {
          green: '#006a4e',
          greenDark: '#004d38',
          greenLight: '#e8f3ec',
          greenLighter: '#f0f9f4',
          red: '#f42a41',
          redDark: '#c91e2a',
          redLight: '#fdecea',
          redLighter: '#fdf2f2',
          ink: '#1a1a1a',
          mute: '#6b7280',
          surface: '#ffffff',
          surfaceAlt: '#fafafa',
          border: '#e5e7eb',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
      borderRadius: {
        sm: '6px',
        DEFAULT: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        DEFAULT: '0 4px 6px -1px rgb(0 0 0 / 0.06), 0 2px 4px -2px rgb(0 0 0 / 0.04)',
        md: '0 10px 15px -3px rgb(0 0 0 / 0.07), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
        lg: '0 20px 25px -5px rgb(0 0 0 / 0.07), 0 8px 10px -6px rgb(0 0 0 / 0.04)',
        glow: '0 0 0 3px rgb(0 106 78 / 0.15)',
      },
      spacing: {
        1: '0.25rem',
        3: '0.75rem',
        4: '1rem',
        5: '1.25rem',
        6: '1.5rem',
        8: '2rem',
        10: '2.5rem',
        12: '3rem',
        16: '4rem',
        20: '5rem',
        24: '6rem',
        32: '8rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'pulse-green': 'pulseGreen 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGreen: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgb(0 106 78 / 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgb(0 106 78 / 0)' },
        },
      },
      backgroundImage: {
        'bd-pattern': "linear-gradient(45deg, rgba(0,106,78,0.03) 25%, transparent 25%, transparent 50%, rgba(0,106,78,0.03) 50%, rgba(0,106,78,0.03) 75%, transparent 75%, transparent)",
        'bd-gradient': 'linear-gradient(135deg, #006a4e 0%, #004d38 100%)',
      },
    },
  },
  plugins: [],
}
