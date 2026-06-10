import React, { forwardRef, type HTMLAttributes, type ReactNode, useState } from 'react';
import { cn } from '../../utils/cn';

export type AlertType = 'info' | 'success' | 'warning' | 'error';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Semantic type controlling colors and default icon */
  type?: AlertType;
  /** Bold headline */
  title?: ReactNode;
  /** Allow the user to dismiss the alert */
  dismissible?: boolean;
  /** Callback fired when dismiss button is clicked */
  onDismiss?: () => void;
  /** Custom icon override; set to `null` to hide the icon entirely */
  icon?: ReactNode | null;
  /** Render a high-contrast "clinical alert" variant with severity band */
  clinical?: boolean;
}

/* ---- style maps ---------------------------------------------------------- */

const typeStyles: Record<AlertType, string> = {
  info: 'bg-blue-50 text-blue-800 border-blue-200',
  success: 'bg-green-50 text-green-800 border-green-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  error: 'bg-red-50 text-red-800 border-red-200',
};

const clinicalBand: Record<AlertType, string> = {
  info: 'bg-blue-600',
  success: 'bg-green-600',
  warning: 'bg-amber-500',
  error: 'bg-red-600',
};

const iconSvgs: Record<AlertType, ReactNode> = {
  info: (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
        clipRule="evenodd"
      />
    </svg>
  ),
  success: (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
        clipRule="evenodd"
      />
    </svg>
  ),
  warning: (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z"
        clipRule="evenodd"
      />
    </svg>
  ),
  error: (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
        clipRule="evenodd"
      />
    </svg>
  ),
};

/**
 * Alert banner for system feedback and clinical notifications.
 *
 * The `clinical` prop adds a bold left severity band and a more prominent
 * visual treatment suited for patient-safety alerts.
 *
 * @example
 * <Alert type="error" title="Critical lab result" clinical>
 *   Potassium level 6.8 mEq/L is above the critical threshold.
 * </Alert>
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      type = 'info',
      title,
      dismissible = false,
      onDismiss,
      icon,
      clinical = false,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const [dismissed, setDismissed] = useState(false);

    if (dismissed) return null;

    const handleDismiss = () => {
      setDismissed(true);
      onDismiss?.();
    };

    const resolvedIcon = icon === null ? null : icon ?? iconSvgs[type];

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          'relative flex gap-3 rounded-lg border p-4',
          typeStyles[type],
          clinical && 'overflow-hidden pl-6',
          className,
        )}
        {...rest}
      >
        {/* clinical severity band */}
        {clinical && (
          <div
            className={cn('absolute inset-y-0 left-0 w-1.5', clinicalBand[type])}
            aria-hidden="true"
          />
        )}

        {resolvedIcon && <div className="shrink-0 mt-0.5">{resolvedIcon}</div>}

        <div className="flex-1 min-w-0">
          {title && <p className="text-sm font-semibold">{title}</p>}
          {children && (
            <div className={cn('text-sm', title && 'mt-1')}>{children}</div>
          )}
        </div>

        {dismissible && (
          <button
            type="button"
            className={cn(
              'shrink-0 -m-1 rounded-md p-1 transition-opacity hover:opacity-70',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500',
            )}
            aria-label="Dismiss"
            onClick={handleDismiss}
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        )}
      </div>
    );
  },
);

Alert.displayName = 'Alert';
