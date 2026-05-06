export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        soft: '0 18px 50px rgba(15, 23, 42, 0.12)'
      },
      colors: {
        safe: '#16a34a',
        warning: '#f59e0b',
        alert: '#dc2626'
      }
    }
  },
  plugins: []
};
