import tailwindcssAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      /* shadcn/ui 主题（使用 CSS 变量） */
      borderRadius: {
        lg: "var(--radius-lg)",
        md: "var(--radius-md)",
        sm: "var(--radius-sm)",
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        /* 保留项目原有语义色（覆盖上面的 accent 会破坏 shadcn，故用 custom 前缀或保留其一） */
        base: "#08090d",
        surface: "#0e1017",
        elevated: "#141620",
        overlay: "#1a1d2a",
        hover: "#1f2233",
        active: "#262a3d",
        accent: {
          DEFAULT: "#6366f1",
          foreground: "#ffffff",
          light: "#818cf8",
          glow: "rgba(99,102,241,0.15)",
        },
        accent2: {
          DEFAULT: "#f97316",
          glow: "rgba(249,115,22,0.15)",
        },
        accent3: {
          DEFAULT: "#22d3ee",
          glow: "rgba(34,211,238,0.12)",
        },
        success: "#10b981",
        danger: "#f43f5e",
        warning: "#fbbf24",
        pink: "#ec4899",
        purple: "#a855f7",
        border: {
          subtle: "rgba(255,255,255,0.06)",
          DEFAULT: "rgba(255,255,255,0.08)",
          strong: "rgba(255,255,255,0.12)",
        },
        text: {
          primary: "#eef0f6",
          secondary: "#8b8fa7",
          tertiary: "#5a5e73",
          disabled: "#3d4055",
        },
      },
      fontFamily: {
        sans: ["Inter", "Noto Sans SC", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
      },
      fontSize: {
        "2xs": ["10px", { lineHeight: "14px" }],
      },
      borderRadius: {
        DEFAULT: "8px",
        sm: "4px",
        md: "8px",
        lg: "12px",
        xl: "16px",
      },
      boxShadow: {
        glow: "0 0 20px rgba(99,102,241,0.1)",
        "glow-lg": "0 0 40px rgba(99,102,241,0.15)",
        deep: "0 12px 40px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
