import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Taken from the ranch at dusk: aubergine sky, the red dress, the last light.
        paper: "#FFFFFF",
        mist: "#F7F0F4",
        ink: "#2A1023",
        scarlet: { DEFAULT: "#C4122F", dark: "#9A0C24" },
        marigold: "#F7B24A",
        rose: "#E7B9C4",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
