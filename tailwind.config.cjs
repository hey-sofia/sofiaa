/** @type {import('tailwindcss').Config} */

const typography = require("@tailwindcss/typography");
const noise = require("tailwindcss-noise");

module.exports = {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      fontFamily: {
        excalifont: ['"Excalifont"'],
      },
      colors: {
        periwinkle: {
          regular: "#B7C3F3",
          medium: "#6875ad",
          dark: "#565491",
          darker: "#201F51",
          light: "#D1DAFC",
          lighter: "#e3e8fc",
        },
        // Dark mode
        dusk: {
          page: "#2F2E57",
          card: "#403F73",
          border: "#1B1A42",
          header: "#201F51",
          text: "#D9DFF7",
        },
        "paynes-grey": "#4F6272",
        "light-green": "#7CEA9C",
      },
      boxShadow: {
        periwinkle: "-4px 4px 0 #B7C3F3",
        "periwinkle-hover": "-2px 2px 0 #B7C3F3",
        dusk: "-4px 4px 0 #1B1A42",
        "dusk-small": "-1px 1px 0 #1B1A42",
        "dusk-hover": "-2px 2px 0 #1B1A42",
        "dusk-small-hover": "0px 0px 0 #1B1A42",
      },
    },
  },
  plugins: [typography, noise],
};
