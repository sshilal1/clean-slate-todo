/**
 * Clean Slate - Zen color palette
 * Soft, warm, calming colors that evoke peace and clarity
 */

import { Platform } from 'react-native';

// Zen color palette
export const ZenColors = {
  // Warm cream/yellow backgrounds
  parchment: '#FDF6E3',      // Main background - soft warm cream
  sand: '#F5EFDC',           // Slightly darker for subtle contrast

  // Text colors - soft, not harsh black
  ink: '#5C5347',            // Primary text - warm brown-gray
  inkLight: '#8B8378',       // Secondary text - lighter
  inkFaint: '#B8B0A3',       // Placeholder text - very light

  // Accent - muted sage green for completion
  sage: '#9CB4A3',           // Completion checkmark
  sageFaint: '#D4E0D8',      // Subtle highlights

  // For dark mode - still warm and calm
  night: '#2C2A26',          // Dark background
  nightLight: '#3D3A34',     // Dark surface
  moonlight: '#E8E4DC',      // Light text on dark
  moonlightFaint: '#9E9A92', // Secondary text on dark
};

export const Colors = {
  light: {
    background: ZenColors.parchment,
    surface: ZenColors.sand,
    text: ZenColors.ink,
    textSecondary: ZenColors.inkLight,
    textFaint: ZenColors.inkFaint,
    accent: ZenColors.sage,
    accentFaint: ZenColors.sageFaint,
    tint: ZenColors.sage,
    icon: ZenColors.inkLight,
    tabIconDefault: ZenColors.inkLight,
    tabIconSelected: ZenColors.sage,
  },
  dark: {
    background: ZenColors.night,
    surface: ZenColors.nightLight,
    text: ZenColors.moonlight,
    textSecondary: ZenColors.moonlightFaint,
    textFaint: '#6B675F',
    accent: ZenColors.sage,
    accentFaint: '#4A5C50',
    tint: ZenColors.sage,
    icon: ZenColors.moonlightFaint,
    tabIconDefault: ZenColors.moonlightFaint,
    tabIconSelected: ZenColors.sage,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Animation timing - slow, peaceful transitions
export const Timing = {
  fadeOut: 800,      // How long a completed todo fades
  fadeOutDelay: 200, // Brief pause before fading starts
  breathe: 4000,     // Subtle breathing animation cycle
};
