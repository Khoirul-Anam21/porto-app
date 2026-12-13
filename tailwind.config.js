/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./components/**/*.{js,vue,ts}",
    "./layouts/**/*.vue",
    "./pages/**/*.vue",
    "./plugins/**/*.{js,ts}",
    "./nuxt.config.{js,ts}",
    "./app.vue",
  ],
  theme: {
    extend: {
      keyframes: {
        'loop-scroll-up': {
          from: { transform: 'translatey(0)' },
          to: { transform: 'translatey(-100%)' },
        },
        'loop-scroll-down': {
          from: { transform: 'translatey(-100%)' },
          to: { transform: 'translatey(0)' },
        },
        rotate: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(180deg)' },
        },
        rotateback: {
          '0%': { transform: 'rotate(180deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        horizontalBounce: {
          '0%': {
            transform: 'none',
            'animation-timing-function': 'cubic-bezier(0.8,0,1,1)'
          },
          '50%': {
            transform: 'translateX(-25%)',
            'animation-timing-function': 'cubic-bezier(0,0,0.2,1)',
          }
        }
      },
      animation: {
        rotate: 'rotate 1s linear',
        rotateback: 'rotateback 1s linear',
        horizontalBounce: 'horizontalBounce 1s ease-out infinite',
        'loop-scroll-up': 'loop-scroll-up 60s linear infinite',
        'loop-scroll-down': 'loop-scroll-down 60s linear infinite',
      },
      colors: {
        // Paper tones. Theme-dependent values live in CSS variables
        // (assets/css/main.css), so every existing class switches with the theme.
        'paper': 'rgb(var(--c-paper) / <alpha-value>)',
        'paper-dark': 'rgb(var(--c-paper-dark) / <alpha-value>)',
        'paper-shadow': 'rgb(var(--c-paper-shadow) / <alpha-value>)',
        'paper-edge': 'rgb(var(--c-paper-edge) / <alpha-value>)',
        'page': 'rgb(var(--c-page) / <alpha-value>)',
        
        // Nature accents
        'leaf': 'rgb(var(--c-leaf) / <alpha-value>)',
        'leaf-dark': 'rgb(var(--c-leaf-dark) / <alpha-value>)',
        'leaf-light': '#A8C97A',
        'bark': 'rgb(var(--c-bark) / <alpha-value>)',
        'bark-light': 'rgb(var(--c-bark-light) / <alpha-value>)',
        'sky': '#87CEEB',
        'sky-light': '#B8E2F8',
        'sunlight': '#F4D03F',
        'sunlight-light': '#F9E79F',

        // Forest scene
        'forest': '#3F7048',
        'forest-dark': '#2F5638',
        'teal-deep': '#1D3A3A',
        'ember': '#E8913A',
        
        // Keep existing for backward compat
        'primary-dark': '#2C2D32',
        'primary-light': '#FFFFFF',
        'turquoise': '#30D5C8',
        'light-turquoise': '#D4FFFC',
        'dark-turquoise': '#06768D',
        'accent-color': '#F0BF6C'
      },
      boxShadow: {
        'paper': 'var(--sh-paper)',
        'paper-md': 'var(--sh-paper-md)',
        'paper-lg': 'var(--sh-paper-lg)',
        'paper-hover': 'var(--sh-paper-hover)',
        'paper-raised': 'var(--sh-paper-raised)',
      },
      fontFamily: {
        sans: 'Helvetica, Arial, sans-serif'
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
}

