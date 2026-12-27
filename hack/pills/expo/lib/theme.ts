import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f7fafc",
    foreground: "#0f172a",
    card: "#ffffff",
    cardForeground: "#0f172a",
    primary: "#0f766e",
    primaryForeground: "#ffffff",
    secondary: "#e8eef3",
    secondaryForeground: "#0f172a",
    muted: "#e8eef3",
    mutedForeground: "#475569",
    destructive: "#dc2626",
    destructiveForeground: "#ffffff",
    border: "#e2e8f0",
    input: "#ebf0f5",
    safe: "#047857",
    safeSoft: "#ecfdf5",
    warn: "#b45309",
    warnSoft: "#fffbeb",
    danger: "#b91c1c",
    dangerSoft: "#fef2f2",
    bed: "#0f172a",
    bedForeground: "#f1f5f9",
    bedMuted: "#a8b5c9",
    glow: "#10b981",
  },
  dark: {
    background: "#090e1a",
    foreground: "#f1f5f9",
    card: "#151e31",
    cardForeground: "#f1f5f9",
    primary: "#2dd4bf",
    primaryForeground: "#042f2e",
    secondary: "#1e293b",
    secondaryForeground: "#f1f5f9",
    muted: "#1e293b",
    mutedForeground: "#94a3b8",
    destructive: "#f87171",
    destructiveForeground: "#450a0a",
    border: "#273349",
    input: "#1e293b",
    safe: "#34d399",
    safeSoft: "#062e25",
    warn: "#fbbf24",
    warnSoft: "#372608",
    danger: "#fca5a5",
    dangerSoft: "#3c1010",
    bed: "#111a2e",
    bedForeground: "#f1f5f9",
    bedMuted: "#a8b5c9",
    glow: "#34d399",
  },
} as const;

// The brand gradient of the scanner and the wordmark: teal into emerald.
export const brandGradient = ["#0d9488", "#10b981"] as const;

// PillsRead's idea: hold the strip to the light; one green line reads it and tells you if you already have it.

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// Ink for text set on the brand gradient: white fails contrast on emerald.
export const brandInk = "#042f2e";
