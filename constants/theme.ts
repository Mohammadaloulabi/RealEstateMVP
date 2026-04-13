/**
 * Premium real estate app color palette - inspired by luxury properties
 * Warm earth tones with sophisticated blues and greens
 */

import { Platform } from "react-native";

const tintColorLight = "#2D5F6F"; // Deep teal
const tintColorDark = "#A8DADC"; // Light teal

export const Colors = {
  light: {
    text: "#2C3E50", // Dark charcoal
    background: "#FEFEFE", // Off-white
    tint: tintColorLight,
    icon: "#7F8C8D", // Gray
    tabIconDefault: "#BDC3C7",
    tabIconSelected: tintColorLight,
    primary: "#2D5F6F", // Deep teal
    secondary: "#F8F9FA", // Light gray
    accent: "#E8F4F8", // Very light blue
    success: "#27AE60", // Green
    warning: "#F39C12", // Orange
    error: "#E74C3C", // Red
    card: "#FFFFFF",
    border: "#E1E8ED",
    shadow: "rgba(45, 95, 111, 0.1)",
  },
  dark: {
    text: "#F8F9FA", // Light gray
    background: "#1A252F", // Dark blue-gray
    tint: tintColorDark,
    icon: "#BDC3C7", // Light gray
    tabIconDefault: "#7F8C8D",
    tabIconSelected: tintColorDark,
    primary: "#A8DADC", // Light teal
    secondary: "#2C3E50", // Dark charcoal
    accent: "#34495E", // Dark blue
    success: "#2ECC71", // Bright green
    warning: "#F1C40F", // Yellow
    error: "#E74C3C", // Red
    card: "#2C3E50",
    border: "#34495E",
    shadow: "rgba(0, 0, 0, 0.3)",
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
