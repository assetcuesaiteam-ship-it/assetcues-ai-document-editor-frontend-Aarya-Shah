/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ac: {
          teal: '#064E54',
          'teal-hover': '#04393E',
          'teal-soft': '#E6F2F3',
          blue: '#2563EB',
          'blue-hover': '#1D4ED8',
          'blue-soft': '#EFF6FF',
          cyan: '#0EA5A4',
          canvas: '#F8FAFC',
          surface: '#FFFFFF',
          border: '#E2E8F0',
          'border-strong': '#CBD5E1',
          ink: '#0F172A',
          muted: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
