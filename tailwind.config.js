/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary MedhāVatika MedhaLab™ palette (aligned with reference site)
        mv: {
          forest: '#10552d',
          'forest-mid': '#16733b',
          emerald: '#2a7f4f',
          mint: '#a8e6c3',
          lab: '#eef9f2',
          mist: '#f6faf7',
          cream: '#fafaf7',
          ice: '#f1f6fa',
          ink: '#0e2433',
          navy: '#071d36',
          slate: '#445562',
          muted: '#697884',
          border: '#d7ebde',
          amber: '#d9911e',
          gold: '#f4c95d',
          coral: '#c94e4e',
          indigo: '#3e57a6',
          teal: '#176b87',
        },
        // Keep semantic aliases used across missions & Circuit Duel
        ink: '#0e2433',
        copper: '#d9911e',
        bulb: '#f4c95d',
        verified: '#10552d',
        fault: '#c94e4e',
        gridline: '#dce7e0',
        blueprint: '#f6faf7',
      },
      fontFamily: {
        sans: ['"Poppins"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Poppins"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
