/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        utama: {
          DEFAULT: '#50e1d8',
          hover: '#3CD0C7',
          muda: '#E6FAF8',
          batas: '#A3F3EE',
          gelap: '#0D9488',
          teks: '#0F172A',
        },
        batas: {
          DEFAULT: '#D1D5DB',
          muda: '#E5E7EB',
        },
      },
      spacing: {
        'kartu': '1.85rem',
        'header-tabel': '1.35rem',
        'cell-head': '1.05rem',
        'cell-y': '1.15rem',
        'cell-x': '1.25rem',
        'edge': '1.5rem',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        'tombol': '10px',
        'kartu': '16px',
        'inner-tabel': '12px',
      },
    },
  },
  plugins: [],
}
