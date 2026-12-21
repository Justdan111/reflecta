/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  // The app is dark by design and uses no `dark:` variants. "class" stops NativeWind on web
  // from throwing when its stylesheet loads after the JS ("dark mode is type 'media'").
  darkMode: "class",
  theme: {
    extend: {},
  },
  plugins: [],
}