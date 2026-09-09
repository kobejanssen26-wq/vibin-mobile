/**
 * VIBIN design tokens — the same palette and rhythm as the web app
 * (tailwind.config.ts), ported to plain objects for React Native.
 */
export const colors = {
  brand: {
    50: "#eef1ff",
    100: "#dfe4ff",
    300: "#9da9ff",
    400: "#6f80ff",
    500: "#3155ff", // VIBIN Blue
    600: "#2440e6",
    700: "#1c33bd",
  },
  lime: {
    300: "#c9f166",
    400: "#b8f23d", // VIBIN Lime
    500: "#9bd91f",
    700: "#5c8314",
  },
  navy: {
    DEFAULT: "#101426",
    400: "#5b6178",
    500: "#3a4055",
    600: "#272d42",
    700: "#1a2036",
    800: "#141a2e",
  },
  paper: {
    DEFAULT: "#f7f8fc", // Soft White
    card: "#ffffff",
    soft: "#eef0f7",
    line: "#e3e6f0",
  },
  danger: { 50: "#fef2f2", 500: "#ef4444", 600: "#dc2626", 700: "#b91c1c" },
  white: "#ffffff",
} as const;

export const space = (n: number) => n * 4;

export const radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;

export const font = {
  family: undefined, // system; swap for a bundled face later
  size: { xs: 12, sm: 13, base: 15, md: 17, lg: 20, xl: 24, xxl: 30, hero: 40 },
  weight: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    extrabold: "800",
  },
} as const;

export const shadow = {
  card: {
    shadowColor: "#101426",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  pop: {
    shadowColor: "#3155ff",
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
} as const;

export const CATEGORY_ICON: Record<string, string> = {
  sport: "🏅",
  adventure: "🧗",
  food_drinks: "🍽️",
  nightlife: "🌃",
  creative: "🎨",
  relaxation: "🧖",
  culture: "🏛️",
  nature: "🌲",
  gaming: "🎮",
  entertainment: "🎬",
  learning: "📚",
  other: "✨",
};
