/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dotnet: {
          purple: '#7C4DFF',
          deep: '#512BD4',
          cyan: '#22D3EE',
          emerald: '#10B981',
          amber: '#F59E0B',
          gold: '#F5C556',
          rose: '#F43F5E',
          slate: '#0B091D',
          panel: '#121028',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
