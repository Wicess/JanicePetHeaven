import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  darkMode: "class",
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        md: "2rem",
        lg: "2.5rem",
      },
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      // Verification bar: the track holds two copies of the list, so moving
      // it by -50% → 0 travels left to right with no visible seam.
      keyframes: {
        // Developer credit in the footer: a slow metallic pass across the text.
        sheen: {
          "0%": { backgroundPosition: "200% center" },
          "100%": { backgroundPosition: "-200% center" },
        },
        "marquee-right": {
          from: { transform: "translateX(-50%)" },
          to: { transform: "translateX(0)" },
        },
      },
      animation: {
        sheen: "sheen 6s linear infinite",
        "marquee-right": "marquee-right 45s linear infinite",
      },
      colors: {
        cream: {
          50: "#FCFAF6",
          100: "#FAF7F2",
          200: "#F2EBE0",
          300: "#E8DCC9",
        },
        ink: {
          DEFAULT: "#11110F",
          soft: "#2A2924",
          muted: "#5C5A53",
        },
        terracotta: {
          DEFAULT: "#E2725B",
          dark: "#C95A45",
          light: "#F2A78F",
        },
        sage: {
          DEFAULT: "#B7C4A6",
          dark: "#94A584",
          light: "#D5DEC8",
        },
        teal: {
          DEFAULT: "#1F6A78",
          dark: "#124B57",
          light: "#3F8C9B",
          soft: "#D8E8EC",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        serif: ["var(--font-serif)", "Cormorant Garamond", "Georgia", "serif"],
        body: ["var(--font-body)", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "4xl": "2rem",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
