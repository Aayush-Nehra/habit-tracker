/** Design tokens: colours (light/dark), type ramp, radii, spacing, layout and touch-target sizes. */

import { Platform } from 'react-native';

/**
 * Palette. Every text/background pair below meets WCAG AA (4.5:1); `on*` tokens are the text
 * colour to use on top of the matching fill, `*Text` tokens are the colour for text drawn on
 * `background`/`backgroundElement`/`accentSoft`. Never put text on a fill without its pair.
 * `outline` is for borders of interactive controls (>= 3:1); `separator` is decorative hairlines.
 */
export const Colors = {
  light: {
    text: '#000000',
    background: '#FFFFFF',
    backgroundElement: '#F2F2F7',
    backgroundSelected: '#E5E5EA',
    textSecondary: '#5C5F66',
    accent: '#2F5BEA',
    onAccent: '#FFFFFF',
    accentSoft: '#E6ECFD',
    accentText: '#2347C4',
    success: '#1B7F4A',
    onSuccess: '#FFFFFF',
    successSoft: '#DDF3E7',
    successText: '#177A45',
    flame: '#A65400',
    danger: '#C7261F',
    separator: '#C6C6C8',
    outline: '#8E8E93',
    scrim: 'rgba(0,0,0,0.55)',
  },
  dark: {
    text: '#FFFFFF',
    background: '#000000',
    backgroundElement: '#1C1C1E',
    backgroundSelected: '#2C2C2E',
    textSecondary: '#B5B8BE',
    accent: '#7FA2FF',
    onAccent: '#0B1B4D',
    accentSoft: '#1A2547',
    accentText: '#9DB7FF',
    success: '#3DD488',
    onSuccess: '#00290F',
    successSoft: '#12301F',
    successText: '#3DD488',
    flame: '#FFA24A',
    danger: '#FF6B63',
    separator: '#38383A',
    outline: '#8E8E93',
    scrim: 'rgba(0,0,0,0.55)',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
} as const;

/** Semantic layout constants built on the scale above. */
export const Layout = { screenPadding: 16, cardPadding: 16 } as const;

/** Corner radii: rows/inputs/buttons, cards, sheets and overlays, pills/circles. */
export const Radius = { control: 12, card: 16, sheet: 24, pill: 999 } as const;

/** Minimum touch target (iOS 44pt, Android 48dp). */
export const MinTarget = Platform.select({ android: 48, default: 44 });

/**
 * Text styles. Sizes follow the system type ramp so they scale with the user's font size;
 * compact UI should cap scaling with `maxFontSizeMultiplier` instead of fixing heights.
 */
export const Typography = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: 700 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: 700 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: 600 },
  body: { fontSize: 16, lineHeight: 24, fontWeight: 400 },
  callout: { fontSize: 15, lineHeight: 20, fontWeight: 500 },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: 500 },
  stat: { fontSize: 28, lineHeight: 34, fontWeight: 700, fontVariant: ['tabular-nums'] },
} as const;

export const MaxContentWidth = 800;
