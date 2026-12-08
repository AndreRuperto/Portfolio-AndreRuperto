import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

/** Cor de um token, aceitando o modificador de opacidade do Tailwind. */
const token = (nome: string) => `color-mix(in srgb, var(--${nome}) calc(<alpha-value> * 100%), transparent)`;

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      // 16 px no celular; o respiro maior das telas largas fica em src/index.css (o padding por tela daqui só vale
      // para as larguras listadas em screens, e aqui só há a 2xl).
      padding: "1rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Sora', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      // Cores = tokens de função da prancha (docs/design/tokens.css). color-mix mantém os modificadores de
      // opacidade do Tailwind (bg-primary/90, border-border/50) funcionando com variáveis em hex.
      colors: {
        border: token("cor-borda-padrao"),
        input: token("cor-borda-interativa"),
        ring: token("cor-acao-foco"),
        background: token("cor-fundo-base"),
        foreground: token("cor-texto-primario"),
        primary: {
          DEFAULT: token("cor-acao-primaria"),
          foreground: token("cor-texto-na-acao"),
        },
        secondary: {
          DEFAULT: token("cor-fundo-sutil"),
          foreground: token("cor-texto-primario"),
        },
        destructive: {
          DEFAULT: token("cor-acao-destrutiva"),
          foreground: token("cor-texto-primario"),
        },
        muted: {
          DEFAULT: token("cor-fundo-selecionado"),
          foreground: token("cor-texto-secundario"),
        },
        accent: {
          DEFAULT: token("cor-fundo-elevado"),
          foreground: token("cor-texto-primario"),
        },
        popover: {
          DEFAULT: token("cor-fundo-elevado"),
          foreground: token("cor-texto-primario"),
        },
        card: {
          DEFAULT: token("cor-fundo-superficie"),
          foreground: token("cor-texto-primario"),
        },
        // Fora dos tokens: só o degradê do título usa.
        orange: { DEFAULT: "hsl(var(--orange))" },
        coral: { DEFAULT: "hsl(var(--coral))" },
        peach: { DEFAULT: "hsl(var(--peach))" },
        success: token("cor-estado-no-ar-texto"),
        danger: token("cor-estado-erro-texto"),
        warning: token("cor-estado-em-construcao-texto"),
        info: token("cor-estado-privado-texto"),
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        marquee: "marquee 30s linear infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
