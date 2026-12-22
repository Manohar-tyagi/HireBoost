/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-bg': '#090D16',
        'brand-surface': '#0F1524',
        'brand-light': '#F8FAFC',
        'brand-primary': '#8B5CF6',
        'brand-secondary': '#A78BFA',
        'brand-success': '#10B981',
        'brand-warning': '#F59E0B',
        'brand-error': '#EF4444',
        'brand-text-primary': '#E7EAF3',
        'brand-text-secondary': '#94A6C8',
        'space': {
          bg: '#090D16',
          void: '#060910',
          panel: '#0F1524',
          lift: '#141C2E',
          line: 'rgba(255,255,255,0.08)',
          text: '#E7EAF3',
          muted: '#94A6C8',
        },
        'ai-violet': {
          DEFAULT: '#8B5CF6',
          soft: 'rgba(139,92,246,0.14)',
          border: 'rgba(139,92,246,0.35)',
        },
        'score-emerald': {
          DEFAULT: '#10B981',
          soft: 'rgba(16,185,129,0.14)',
          border: 'rgba(16,185,129,0.35)',
        },
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'primary-gradient': 'linear-gradient(135deg, #8B5CF6 0%, #4F8EF7 100%)',
        'violet-glow': 'radial-gradient(ellipse at center, rgba(139,92,246,0.18), transparent 70%)',
        'emerald-glow': 'radial-gradient(ellipse at center, rgba(16,185,129,0.16), transparent 70%)',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(6, 9, 16, 0.5)',
        'violet-glow': '0 0 40px rgba(139,92,246,0.28)',
        'emerald-glow': '0 0 40px rgba(16,185,129,0.25)',
      },
    },
  },
  plugins: [],
}
