import React, { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type StatusIndicatorStatus =
  | 'online'
  | 'offline'
  | 'active'
  | 'inactive'
  | 'connected'
  | 'disconnected'
  | 'busy'
  | 'away';

export interface StatusIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  /** Current status value */
  status: StatusIndicatorStatus;
  /** Optional text label; when omitted the status name is title-cased automatically */
  label?: string;
  /** Dot size */
  size?: 'sm' | 'md' | 'lg';
  /** Pulse animation on "live" statuses (online, active, connected) */
  pulse?: boolean;
}

const dotColor: Record<StatusIndicatorStatus, string> = {
  online: 'bg-green-500',
  active: 'bg-green-500',
  connected: 'bg-green-500',
  busy: 'bg-amber-500',
  away: 'bg-amber-500',
  offline: 'bg-neutral-400',
  inactive: 'bg-neutral-400',
  disconnected: 'bg-red-500',
};

const pulseColor: Record<StatusIndicatorStatus, string> = {
  online: 'bg-green-400',
  active: 'bg-green-400',
  connected: 'bg-green-400',
  busy: 'bg-amber-400',
  away: 'bg-amber-400',
  offline: 'bg-neutral-300',
  inactive: 'bg-neutral-300',
  disconnected: 'bg-red-400',
};

const dotSizes: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
  lg: 'h-2.5 w-2.5',
};

function titleCase(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Colored dot + label indicating entity status (e.g. device connectivity,
 * user presence, service health).
 *
 * @example
 * <StatusIndicator status="online" pulse />
 * <StatusIndicator status="disconnected" label="Server unreachable" />
 */
export const StatusIndicator = forwardRef<HTMLSpanElement, StatusIndicatorProps>(
  ({ status, label, size = 'md', pulse = false, className, ...rest }, ref) => {
    const displayLabel = label ?? titleCase(status);
    const shouldPulse =
      pulse && ['online', 'active', 'connected'].includes(status);

    return (
      <span
        ref={ref}
        className={cn('inline-flex items-center gap-2 text-sm text-neutral-700', className)}
        {...rest}
      >
        <span className="relative inline-flex" aria-hidden="true">
          {shouldPulse && (
            <span
              className={cn(
                'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
                pulseColor[status],
              )}
            />
          )}
          <span className={cn('relative inline-flex rounded-full', dotSizes[size], dotColor[status])} />
        </span>
        {displayLabel}
      </span>
    );
  },
);

StatusIndicator.displayName = 'StatusIndicator';
