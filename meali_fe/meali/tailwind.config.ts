import type { Config } from 'tailwindcss';
import forms from '@tailwindcss/forms';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Pretendard', 'sans-serif'],
      },
      fontWeight: {
        regular: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
      colors: {
        white: '#FFFFFF',
        dark: '#111928',
        gray: '#F3F4F6',
        red: '#F23030',
        background: '#FBF9F5',
        primary: '#8646F4',
        primaryDark: '#6D28D9',
        tertiary: '#EDE9FE',
        secondary: '#FF7830',
        secondaryDark: '#E34F00',
        secondaryLight: '#FFF8F4',
        stroke: '#CED4DA',
        text: {
          primary: '#4B5563',
          secondary: '#8899A8',
        },
      },
    },
  },
  plugins: [forms, typography],
};

export default config;
