import React, { forwardRef, type InputHTMLAttributes, type ReactNode, useId } from 'react';
import { cn } from '../../utils/cn';

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Input label */
  label?: string;
  /** Assistive text shown below the input */
  helperText?: string;
  /** Error message; when set the input enters an error visual state */
  error?: string;
  /** Marks the field as required with a red asterisk */
  required?: boolean;
  /** Element rendered inside the input on the leading edge */
  prefixIcon?: ReactNode;
  /** Element rendered inside the input on the trailing edge */
  suffixIcon?: ReactNode;
  /** Size variant */
  inputSize?: 'sm' | 'md' | 'lg';
  /** Full width */
  fullWidth?: boolean;
}

const sizeStyles = {
  sm: 'h-8 text-sm px-3',
  md: 'h-10 text-sm px-3',
  lg: 'h-12 text-base px-4',
} as const;

/**
 * Text input with label, helper text, validation error state, and
 * optional leading/trailing icon slots.
 *
 * @example
 * <TextInput
 *   label="Patient MRN"
 *   placeholder="MRN-000"
 *   required
 *   error={errors.mrn}
 *   prefixIcon={<SearchIcon />}
 * />
 */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      label,
      helperText,
      error,
      required,
      prefixIcon,
      suffixIcon,
      inputSize = 'md',
      fullWidth = true,
      className,
      id: idProp,
      'aria-describedby': ariaDescProp,
      ...rest
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? autoId;
    const helperId = `${id}-helper`;
    const errorId = `${id}-error`;
    const hasError = Boolean(error);

    const describedBy = [
      ariaDescProp,
      hasError ? errorId : undefined,
      helperText && !hasError ? helperId : undefined,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

    return (
      <div className={cn(fullWidth ? 'w-full' : 'inline-flex flex-col', className)}>
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700">
            {label}
            {required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
          </label>
        )}

        <div className="relative">
          {prefixIcon && (
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-neutral-400">
              {prefixIcon}
            </span>
          )}
          <input
            ref={ref}
            id={id}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            aria-required={required || undefined}
            className={cn(
              'block w-full rounded-lg border bg-white text-neutral-900 placeholder:text-neutral-400',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              hasError
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/30'
                : 'border-neutral-300 focus:border-blue-500 focus:ring-blue-500/30',
              'disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500',
              sizeStyles[inputSize],
              prefixIcon && 'pl-10',
              suffixIcon && 'pr-10',
            )}
            {...rest}
          />
          {suffixIcon && (
            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400">
              {suffixIcon}
            </span>
          )}
        </div>

        {hasError && (
          <p id={errorId} className="mt-1.5 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        {helperText && !hasError && (
          <p id={helperId} className="mt-1.5 text-sm text-neutral-500">
            {helperText}
          </p>
        )}
      </div>
    );
  },
);

TextInput.displayName = 'TextInput';
