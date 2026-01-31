/** @type {import('tailwindcss').Config} */
export default {
  // Caminhos onde o Tailwind vai procurar classes usadas no projeto.
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Paleta principal: preto/cinza + amarelo do modelo.
        loft: {
          black: "#0B0B0E",
          dark: "#111217",
          mid: "#1A1C23",
          soft: "#2A2D36",
          yellow: "#FFC700",
          yellowSoft: "rgba(255, 199, 0, 0.22)",
        },
      },
      boxShadow: {
        glow: "0 0 28px rgba(255, 199, 0, 0.35)",
        card: "0 24px 60px rgba(0, 0, 0, 0.45)",
      },
      fontFamily: {
        // Tipografia expressiva e tecnica.
        display: ["\"Space Grotesk\"", "system-ui", "sans-serif"],
        body: ["\"Chakra Petch\"", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
}

