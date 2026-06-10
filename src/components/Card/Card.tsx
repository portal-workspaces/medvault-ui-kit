import React, { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

/* -------------------------------------------------------------------------- */
/*  Card root                                                                 */
/* -------------------------------------------------------------------------- */

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Elevate on hover */
  hoverable?: boolean;
  /** Make the entire card a click target */
  clickable?: boolean;
  /** Remove default padding (useful when header/body/footer supply their own) */
  noPadding?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ hoverable, clickable, noPadding, className, children, ...rest }, ref) => (
    <div
      ref={ref}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      className={cn(
        'rounded-xl border border-neutral-200 bg-white shadow-sm',
        !noPadding && 'p-0',
        hoverable && 'transition-shadow duration-200 hover:shadow-md',
        clickable &&
          'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  ),
);

Card.displayName = 'Card';

/* -------------------------------------------------------------------------- */
/*  Card.Header                                                               */
/* -------------------------------------------------------------------------- */

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Primary title */
  title?: ReactNode;
  /** Optional subtitle / description */
  subtitle?: ReactNode;
  /** Element rendered on the trailing edge (actions, badges, etc.) */
  action?: ReactNode;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ title, subtitle, action, className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-start justify-between gap-4 border-b border-neutral-100 px-6 py-4', className)}
      {...rest}
    >
      <div className="min-w-0 flex-1">
        {title && <h3 className="text-base font-semibold text-neutral-900 truncate">{title}</h3>}
        {subtitle && <p className="mt-0.5 text-sm text-neutral-500 truncate">{subtitle}</p>}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  ),
);

CardHeader.displayName = 'CardHeader';

/* -------------------------------------------------------------------------- */
/*  Card.Body                                                                 */
/* -------------------------------------------------------------------------- */

export interface CardBodyProps extends HTMLAttributes<HTMLDivElement> {}

export const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(
  ({ className, children, ...rest }, ref) => (
    <div ref={ref} className={cn('px-6 py-4', className)} {...rest}>
      {children}
    </div>
  ),
);

CardBody.displayName = 'CardBody';

/* -------------------------------------------------------------------------- */
/*  Card.Footer                                                               */
/* -------------------------------------------------------------------------- */

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center gap-3 border-t border-neutral-100 px-6 py-3', className)}
      {...rest}
    >
      {children}
    </div>
  ),
);

CardFooter.displayName = 'CardFooter';
