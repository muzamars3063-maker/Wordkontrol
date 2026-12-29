/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        bg: '#090909',
        'bg-secondary': '#101010',
        card: '#151515',
        elevated: '#1C1C1C',
        border: '#292929',
        accent: '#6366F1',
        success: '#22C55E',
        error: '#EF4444',
      },
      maxWidth: {
        content: '1280px',
      },
      borderRadius: {
        card: '16px',
        control: '10px',
      },
    },
  },
  plugins: [],
};
