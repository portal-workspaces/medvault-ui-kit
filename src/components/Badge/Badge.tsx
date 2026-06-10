import React, { type HTMLAttributes, forwardRef } from 'react';
import { cn } from '../../utils/cn';

export type BadgeVariant = 'normal' | 'abnormal' | 'critical' | 'pending' | 'default';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Clinical status variant controlling background/text color */
  variant?: BadgeVariant;
  /** Show a small colored dot indicator before the label */
  dot?: boolean;
  /** Render as a pill (more rounded) */
  pill?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  normal: 'bg-green-50 text-green-700 ring-green-600/20',
  abnormal: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  critical: 'bg-red-50 text-red-700 ring-red-600/20',
  pending: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  default: 'bg-neutral-50 text-neutral-700 ring-neutral-600/20',
};

const dotColors: Record<BadgeVariant, string> = {
  normal: 'bg-green-500',
  abnormal: 'bg-amber-500',
  critical: 'bg-red-500',
  pending: 'bg-indigo-500',
  default: 'bg-neutral-400',
};

/**
 * Status badge for clinical results and entity states.
 *
 * @example
 * <Badge variant="critical" dot>Critical</Badge>
 * <Badge variant="normal">Within range</Badge>
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ variant = 'default', dot = false, pill = false, className, children, ...rest }, ref) => (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        pill ? 'rounded-full' : 'rounded-md',
        variantStyles[variant],
        className,
      )}
      {...rest}
    >
      {dot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full', dotColors[variant])}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  ),
);

Badge.displayName = 'Badge';
