import React, { forwardRef, type ImgHTMLAttributes, useState } from 'react';
import { cn } from '../../utils/cn';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away';
export type AvatarRole = 'MD' | 'RN' | 'RPh' | 'PA' | 'NP' | 'DO';

export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'size'> {
  /** Full name used to derive initials when no image is available */
  name: string;
  /** Image URL; falls back to initials on error or when omitted */
  src?: string;
  /** Size preset */
  size?: AvatarSize;
  /** Online-presence dot overlay */
  status?: AvatarStatus;
  /** Clinical role badge (MD, RN, RPh, etc.) */
  role?: AvatarRole;
}

const sizeStyles: Record<AvatarSize, { container: string; text: string; statusDot: string; roleBadge: string }> = {
  xs: { container: 'h-6 w-6', text: 'text-[10px]', statusDot: 'h-1.5 w-1.5 ring-1', roleBadge: 'hidden' },
  sm: { container: 'h-8 w-8', text: 'text-xs', statusDot: 'h-2 w-2 ring-[1.5px]', roleBadge: 'text-[8px] px-0.5' },
  md: { container: 'h-10 w-10', text: 'text-sm', statusDot: 'h-2.5 w-2.5 ring-2', roleBadge: 'text-[9px] px-1' },
  lg: { container: 'h-12 w-12', text: 'text-base', statusDot: 'h-3 w-3 ring-2', roleBadge: 'text-[10px] px-1' },
  xl: { container: 'h-16 w-16', text: 'text-lg', statusDot: 'h-3.5 w-3.5 ring-2', roleBadge: 'text-xs px-1.5' },
};

const statusColors: Record<AvatarStatus, string> = {
  online: 'bg-green-500',
  offline: 'bg-neutral-400',
  busy: 'bg-red-500',
  away: 'bg-amber-500',
};

const roleBgColors: Record<AvatarRole, string> = {
  MD: 'bg-blue-600 text-white',
  DO: 'bg-blue-600 text-white',
  RN: 'bg-teal-600 text-white',
  NP: 'bg-teal-600 text-white',
  PA: 'bg-violet-600 text-white',
  RPh: 'bg-amber-600 text-white',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/**
 * User avatar with automatic initial-fallback, presence dot, and clinical
 * role indicator badge.
 *
 * @example
 * <Avatar name="Dr. Sarah Chen" src="/photos/chen.jpg" role="MD" status="online" />
 * <Avatar name="James Wilson" size="lg" />
 */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  ({ name, src, size = 'md', status, role, className, alt, ...imgProps }, ref) => {
    const [imgFailed, setImgFailed] = useState(false);
    const styles = sizeStyles[size];
    const showImage = src && !imgFailed;
    const initials = getInitials(name);

    return (
      <span ref={ref} className={cn('relative inline-flex shrink-0', className)}>
        {/* Avatar circle */}
        {showImage ? (
          <img
            src={src}
            alt={alt ?? name}
            onError={() => setImgFailed(true)}
            className={cn(
              'inline-block rounded-full object-cover',
              styles.container,
            )}
            {...imgProps}
          />
        ) : (
          <span
            className={cn(
              'inline-flex items-center justify-center rounded-full bg-neutral-200 font-medium text-neutral-600',
              styles.container,
              styles.text,
            )}
            aria-label={name}
          >
            {initials}
          </span>
        )}

        {/* Status dot */}
        {status && (
          <span
            className={cn(
              'absolute bottom-0 right-0 block rounded-full ring-white',
              styles.statusDot,
              statusColors[status],
            )}
            aria-label={`Status: ${status}`}
          />
        )}

        {/* Role badge */}
        {role && (
          <span
            className={cn(
              'absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full font-bold leading-tight',
              styles.roleBadge,
              roleBgColors[role],
            )}
          >
            {role}
          </span>
        )}
      </span>
    );
  },
);

Avatar.displayName = 'Avatar';
