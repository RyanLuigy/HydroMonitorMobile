/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./context/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#1A2E4A",
        },
        app: {
          bg: "#EFF1F5",
          card: "#FFFFFF",
          secondary: "#E8EDF5",
          border: "#E2E8F0",
          text: "#1A2332",
          muted: "#6B7A99",
        },
        safe: {
          DEFAULT: "#10B981",
          muted: "#D1FAE5",
        },
        warning: {
          DEFAULT: "#F59E0B",
          muted: "#FEF3C7",
        },
        critical: {
          DEFAULT: "#DC2626",
          muted: "#FEE2E2",
        },
      },
    },
  },
  plugins: [],
};
