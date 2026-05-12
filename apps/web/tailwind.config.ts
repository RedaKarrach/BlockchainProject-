import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}", "../../packages/ui/src/**/*.{ts,tsx}"] ,
  theme: {
    extend: {
      colors: {
        ink: "#0A0F1F",
        mist: "#EEF2F7",
        cloud: "#F7F8FB",
        steel: "#4B5567",
        glacier: "#C9D6E7",
        glow: "#7CC4FF",
        coral: "#FF7A59",
        mint: "#6EE7B7",
        ember: "#FFB347"
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui"],
        body: ["var(--font-body)", "system-ui"]
      },
      boxShadow: {
        soft: "0 25px 60px -40px rgba(8, 14, 30, 0.65)",
        glass: "0 10px 35px -15px rgba(12, 24, 48, 0.35)",
        inset: "inset 0 1px 0 rgba(255,255,255,0.6)"
      },
      backgroundImage: {
        "hero-grid": "radial-gradient(circle at 10% 10%, rgba(124, 196, 255, 0.35), transparent 40%), radial-gradient(circle at 80% 20%, rgba(255, 122, 89, 0.25), transparent 35%), linear-gradient(120deg, rgba(238, 242, 247, 0.7), rgba(255, 255, 255, 0.4))"
      },
      borderRadius: {
        xl: "1.5rem",
        "2xl": "2rem"
      },
      keyframes: {
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" }
        }
      },
      animation: {
        "float-slow": "float-slow 6s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
