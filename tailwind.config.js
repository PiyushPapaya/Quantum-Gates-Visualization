const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Atkinson Next"', 'system-ui', 'sans-serif'],
        mono: ['"Atkinson Mono"', 'ui-monospace', 'monospace'],
      },
      colors: Object.fromEntries(
        ['paper', 'surface', 'ink', 'muted', 'line', 'phase', 'prob', 'target'].map((name) => [name, token(name)])
      ),
      minWidth: { 10: '2.5rem' },
      minHeight: { 12: '3rem', 11: '2.75rem' },
    },
  },
  plugins: [],
};
