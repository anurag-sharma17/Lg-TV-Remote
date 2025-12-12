// Theme and styling constants

export const Colors = {
  dark: {
    background: "#0a0a0a",
    surface: "#1a1a1a",
    surfaceElevated: "#252525",
    surfaceHighlight: "#333333",
    primary: "#a855f7",
    primaryDark: "#7c3aed",
    secondary: "#22d3ee",
    text: "#ffffff",
    textSecondary: "#a0a0a0",
    textMuted: "#666666",
    border: "#333333",
    error: "#ef4444",
    success: "#22c55e",
    warning: "#f59e0b",
    // Button colors
    buttonRed: "#ef4444",
    buttonGreen: "#22c55e",
    buttonYellow: "#eab308",
    buttonBlue: "#3b82f6",
  },
  light: {
    background: "#f5f5f5",
    surface: "#ffffff",
    surfaceElevated: "#f0f0f0",
    surfaceHighlight: "#e5e5e5",
    primary: "#9333ea",
    primaryDark: "#7c3aed",
    secondary: "#0891b2",
    text: "#1a1a1a",
    textSecondary: "#666666",
    textMuted: "#999999",
    border: "#e5e5e5",
    error: "#dc2626",
    success: "#16a34a",
    warning: "#d97706",
    // Button colors
    buttonRed: "#dc2626",
    buttonGreen: "#16a34a",
    buttonYellow: "#ca8a04",
    buttonBlue: "#2563eb",
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 24,
  xxxl: 32,
} as const;

export const Shadows = {
  sm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
} as const;

export type ThemeColors = typeof Colors.dark;
