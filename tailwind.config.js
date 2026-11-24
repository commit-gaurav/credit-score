/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#E6E4DF",
        surface: "#E6E4DF",
        'text-main': "#1C2026",
        'text-muted': "#575D66",
        'accent-blue': "#3B6790", // Muted Cobalt / Slate Blue

        // Tasteful Earthy Color Accent Palette (GEMINI.md Spec)
        sage: {
          DEFAULT: "#4F7A65",
          tint: "#DCE6DF",
          wash: "rgba(79, 122, 101, 0.12)",
        },
        'slate-blue': {
          DEFAULT: "#3B6790",
          tint: "#DCE5EE",
          wash: "rgba(59, 103, 144, 0.12)",
        },
        terracotta: {
          DEFAULT: "#C46D4E",
          tint: "#EFE0DA",
          wash: "rgba(196, 109, 78, 0.12)",
        },
        'warm-ochre': {
          DEFAULT: "#C58B32",
          tint: "#F0E6D2",
          wash: "rgba(197, 139, 50, 0.12)",
        },

        // Calibrated Risk Tiers in Earthy Palette
        'tier-prime': "#4F7A65",   // Sage Green
        'tier-near': "#C58B32",    // Warm Ochre
        'tier-high': "#C46D4E",    // Terracotta
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'neu-raised': '-6px -6px 14px rgba(255, 254, 250, 0.88), 6px 6px 14px rgba(178, 173, 164, 0.55)',
        'neu-raised-sm': '-3px -3px 8px rgba(255, 254, 250, 0.88), 3px 3px 8px rgba(178, 173, 164, 0.55)',
        'neu-inset': 'inset 4px 4px 8px rgba(178, 173, 164, 0.55), inset -4px -4px 8px rgba(255, 254, 250, 0.85)',
        'neu-inset-sm': 'inset 2px 2px 5px rgba(178, 173, 164, 0.55), inset -2px -2px 5px rgba(255, 254, 250, 0.85)',
        'neu-primary': '-4px -4px 10px rgba(255, 254, 250, 0.65), 5px 5px 12px rgba(45, 78, 109, 0.45)',
      },
      borderRadius: {
        'neu-card': '20px',
        'neu-pill': '9999px',
      },
    },
  },
  plugins: [],
};
