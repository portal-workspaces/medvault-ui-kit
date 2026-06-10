/**
 * MedVault design token palette.
 *
 * Organized into semantic groups so downstream apps can import individual
 * scales without pulling the whole token set.
 */

export const neutral = {
  50: '#f8fafc',
  100: '#f1f5f9',
  200: '#e2e8f0',
  300: '#cbd5e1',
  400: '#94a3b8',
  500: '#64748b',
  600: '#475569',
  700: '#334155',
  800: '#1e293b',
  900: '#0f172a',
  950: '#020617',
} as const;

export const primary = {
  50: '#eff6ff',
  100: '#dbeafe',
  200: '#bfdbfe',
  300: '#93c5fd',
  400: '#60a5fa',
  500: '#3b82f6',
  600: '#2563eb',
  700: '#1d4ed8',
  800: '#1e40af',
  900: '#1e3a8a',
  950: '#172554',
} as const;

export const success = {
  50: '#f0fdf4',
  100: '#dcfce7',
  200: '#bbf7d0',
  300: '#86efac',
  400: '#4ade80',
  500: '#22c55e',
  600: '#16a34a',
  700: '#15803d',
  800: '#166534',
  900: '#14532d',
  950: '#052e16',
} as const;

export const warning = {
  50: '#fffbeb',
  100: '#fef3c7',
  200: '#fde68a',
  300: '#fcd34d',
  400: '#fbbf24',
  500: '#f59e0b',
  600: '#d97706',
  700: '#b45309',
  800: '#92400e',
  900: '#78350f',
  950: '#451a03',
} as const;

export const danger = {
  50: '#fef2f2',
  100: '#fee2e2',
  200: '#fecaca',
  300: '#fca5a5',
  400: '#f87171',
  500: '#ef4444',
  600: '#dc2626',
  700: '#b91c1c',
  800: '#991b1b',
  900: '#7f1d1d',
  950: '#450a0a',
} as const;

/**
 * Clinical-specific semantic colors used in patient-facing UIs.
 */
export const clinical = {
  /** Normal / within range */
  normal: '#16a34a',
  /** Abnormal / out of range */
  abnormal: '#d97706',
  /** Critical / requires immediate attention */
  critical: '#dc2626',
  /** Pending / awaiting results */
  pending: '#6366f1',
  /** Inactive / archived */
  inactive: '#94a3b8',
  /** Vital sign accent (teal) */
  vitals: '#0d9488',
  /** Lab result accent (violet) */
  labs: '#7c3aed',
  /** Medication accent (sky) */
  medications: '#0284c7',
  /** Imaging accent (rose) */
  imaging: '#e11d48',
} as const;

export const colors = {
  neutral,
  primary,
  success,
  warning,
  danger,
  clinical,
} as const;

export type NeutralShade = keyof typeof neutral;
export type PrimaryShade = keyof typeof primary;
export type ClinicalColor = keyof typeof clinical;
