export const colors = {
  brown: {
    900: "#3D1F0A",
    800: "#5C3A1E",
    700: "#7A5432",
    600: "#986F46",
    500: "#B6895A",
  },
  gold: {
    500: "#D4821A",
    400: "#E09B3A",
    300: "#EBB45A",
    200: "#F5CD7A",
    100: "#FDE69A",
  },
  cream: "#FAF5EE",
  offWhite: "#F5F0EB",
  white: "#FFFFFF",

  // Semantic
  success: "#22C55E",
  warning: "#F59E0B",
  error: "#EF4444",
  info: "#3B82F6",
} as const;

export const gradients = {
  gold: `linear-gradient(135deg, ${colors.gold[500]}, ${colors.gold[400]})`,
  goldHover: `linear-gradient(135deg, ${colors.gold[400]}, ${colors.gold[300]})`,
  brown: `linear-gradient(135deg, ${colors.brown[900]}, ${colors.brown[700]})`,
  hero: `linear-gradient(160deg, ${colors.brown[900]} 0%, ${colors.brown[800]} 40%, ${colors.brown[700]} 100%)`,
} as const;

export const spacing = {
  section: {
    x: "px-4 sm:px-6 lg:px-8",
    y: "py-16 sm:py-20 lg:py-24",
  },
  container: "max-w-7xl mx-auto",
} as const;

export const transitions = {
  default: "transition-all duration-300 ease-in-out",
  fast: "transition-all duration-150 ease-in-out",
  slow: "transition-all duration-500 ease-in-out",
} as const;
