/**
 * MedVault typography design tokens.
 *
 * The scale is tuned for data-dense healthcare UIs where legibility at small
 * sizes matters and hierarchy needs to be immediately obvious.
 */

export const fontFamily = {
  sans: [
    'Inter',
    'ui-sans-serif',
    'system-ui',
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI',
    'Roboto',
    'Helvetica Neue',
    'Arial',
    'sans-serif',
  ],
  mono: [
    'JetBrains Mono',
    'ui-monospace',
    'SFMono-Regular',
    'Menlo',
    'Monaco',
    'Consolas',
    'Liberation Mono',
    'Courier New',
    'monospace',
  ],
} as const;

export const fontSize = {
  xs: '0.75rem',     // 12px
  sm: '0.8125rem',   // 13px – optimized for dense data tables
  base: '0.875rem',  // 14px – default body text
  md: '1rem',        // 16px
  lg: '1.125rem',    // 18px
  xl: '1.25rem',     // 20px
  '2xl': '1.5rem',   // 24px
  '3xl': '1.875rem', // 30px
  '4xl': '2.25rem',  // 36px
} as const;

export const fontWeight = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

export const lineHeight = {
  none: '1',
  tight: '1.25',
  snug: '1.375',
  normal: '1.5',
  relaxed: '1.625',
  loose: '2',
} as const;

export const letterSpacing = {
  tighter: '-0.05em',
  tight: '-0.025em',
  normal: '0em',
  wide: '0.025em',
  wider: '0.05em',
} as const;

/**
 * Predefined text style presets that combine size, weight, and leading.
 */
export const textStyles = {
  h1: { fontSize: fontSize['3xl'], fontWeight: fontWeight.bold, lineHeight: lineHeight.tight },
  h2: { fontSize: fontSize['2xl'], fontWeight: fontWeight.semibold, lineHeight: lineHeight.tight },
  h3: { fontSize: fontSize.xl, fontWeight: fontWeight.semibold, lineHeight: lineHeight.snug },
  h4: { fontSize: fontSize.lg, fontWeight: fontWeight.semibold, lineHeight: lineHeight.snug },
  body: { fontSize: fontSize.base, fontWeight: fontWeight.normal, lineHeight: lineHeight.normal },
  bodySmall: { fontSize: fontSize.sm, fontWeight: fontWeight.normal, lineHeight: lineHeight.normal },
  caption: { fontSize: fontSize.xs, fontWeight: fontWeight.medium, lineHeight: lineHeight.normal },
  label: { fontSize: fontSize.sm, fontWeight: fontWeight.medium, lineHeight: lineHeight.tight },
  code: { fontSize: fontSize.sm, fontWeight: fontWeight.normal, lineHeight: lineHeight.relaxed },
} as const;

export const typography = {
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  letterSpacing,
  textStyles,
} as const;
