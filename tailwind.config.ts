import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F4F1EA",
        ink: "#0A0A0A",
        acid: "#FFE500",
        hotred: "#FF3B30",
        electric: "#2F5BFF",
        mint: "#3DFFA2",
      },
      boxShadow: {
        brutal: "6px 6px 0 0 #0A0A0A",
        "brutal-sm": "3px 3px 0 0 #0A0A0A",
        "brutal-lg": "10px 10px 0 0 #0A0A0A",
      },
      borderWidth: {
        3: "3px",
        4: "4px",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
