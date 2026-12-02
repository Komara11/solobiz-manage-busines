/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        canvas: "#0A0A0C",
        surface: "#141418",
        surfaceElevated: "#1C1C22",
        surfaceSubtle: "#24242C",
        borderSubtle: "#23232A",
        brand: "#F25C19",
        brandLight: "#FF7A3D",
        textPrimary: "#FFFFFF",
        textSecondary: "#9A9AA6",
        textMuted: "#63636E",
        success: "#10B981",
        warning: "#F59E0B",
        danger: "#EF4444",
      },
      fontFamily: {
        sans: ["Inter_400Regular"],
        medium: ["Inter_500Medium"],
        semibold: ["Inter_600SemiBold"],
        bold: ["Inter_700Bold"],
      },
    },
  },
  plugins: [],
};
