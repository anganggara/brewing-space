import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cafe: {
          50: "#fdf6f0",
          100: "#fae9d8",
          500: "#c47728",
          600: "#a85e1a",
          700: "#8b4a0f",
          900: "#3d1f05",
        },
      },
    },
  },
  plugins: [],
}

export default config
