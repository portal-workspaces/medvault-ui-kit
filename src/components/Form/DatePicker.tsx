import React, {
  forwardRef,
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
  useId,
} from 'react';
import { cn } from '../../utils/cn';

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface DatePickerProps {
  /** Controlled ISO date string (YYYY-MM-DD) */
  value?: string;
  /** Fires with an ISO date string when a date is selected */
  onChange?: (date: string) => void;
  /** Field label */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Minimum selectable date (ISO string) */
  min?: string;
  /** Maximum selectable date (ISO string) */
  max?: string;
  /** Error message */
  error?: string;
  /** Helper text */
  helperText?: string;
  /** Disabled */
  disabled?: boolean;
  /** Required indicator */
  required?: boolean;
  /** Additional class name */
  className?: string;
  /** Custom id */
  id?: string;
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIso(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return isNaN(d.getTime()) ? null : d;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Date picker with manual text entry and an inline calendar dropdown.
 * Supports min/max date constraints.
 *
 * @example
 * <DatePicker
 *   label="Date of birth"
 *   value={dob}
 *   onChange={setDob}
 *   max="2024-12-31"
 * />
 */
export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      label,
      placeholder = 'YYYY-MM-DD',
      min,
      max,
      error,
      helperText,
      disabled = false,
      required = false,
      className,
      id: idProp,
    },
    ref,
  ) => {
    const autoId = useId();
    const id = idProp ?? autoId;
    const errorId = `${id}-error`;
    const hasError = Boolean(error);

    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState(value ?? '');
    const containerRef = useRef<HTMLDivElement>(null);

    // Calendar view state
    const selectedDate = useMemo(() => (value ? parseIso(value) : null), [value]);
    const today = useMemo(() => new Date(), []);

    const [viewYear, setViewYear] = useState(selectedDate?.getFullYear() ?? today.getFullYear());
    const [viewMonth, setViewMonth] = useState(selectedDate?.getMonth() ?? today.getMonth());

    const minDate = useMemo(() => (min ? parseIso(min) : null), [min]);
    const maxDate = useMemo(() => (max ? parseIso(max) : null), [max]);

    // Sync input value when controlled value changes externally
    useEffect(() => {
      setInputValue(value ?? '');
    }, [value]);

    // Close on outside click
    useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          setIsOpen(false);
        }
      };
      document.addEventListener('mousedown', handler);
      return () => document.removeEventListener('mousedown', handler);
    }, []);

    /* ---- calendar grid --------------------------------------------------- */
    const daysInMonth = getDaysInMonth(viewYear, viewMonth);
    const firstDay = getFirstDayOfWeek(viewYear, viewMonth);

    const calendarDays = useMemo(() => {
      const cells: Array<{ day: number; date: Date; outside: boolean }> = [];

      // Leading blanks from previous month
      const prevMonthDays = getDaysInMonth(
        viewMonth === 0 ? viewYear - 1 : viewYear,
        viewMonth === 0 ? 11 : viewMonth - 1,
      );
      for (let i = firstDay - 1; i >= 0; i--) {
        const d = prevMonthDays - i;
        cells.push({
          day: d,
          date: new Date(
            viewMonth === 0 ? viewYear - 1 : viewYear,
            viewMonth === 0 ? 11 : viewMonth - 1,
            d,
          ),
          outside: true,
        });
      }

      // Current month
      for (let d = 1; d <= daysInMonth; d++) {
        cells.push({
          day: d,
          date: new Date(viewYear, viewMonth, d),
          outside: false,
        });
      }

      // Trailing blanks
      const remaining = 42 - cells.length; // 6 rows of 7
      for (let d = 1; d <= remaining; d++) {
        cells.push({
          day: d,
          date: new Date(
            viewMonth === 11 ? viewYear + 1 : viewYear,
            viewMonth === 11 ? 0 : viewMonth + 1,
            d,
          ),
          outside: true,
        });
      }

      return cells;
    }, [viewYear, viewMonth, daysInMonth, firstDay]);

    const isDisabledDate = useCallback(
      (d: Date): boolean => {
        if (minDate && d < minDate) return true;
        if (maxDate && d > maxDate) return true;
        return false;
      },
      [minDate, maxDate],
    );

    /* ---- navigation ------------------------------------------------------ */
    const goToPrevMonth = () => {
      if (viewMonth === 0) {
        setViewMonth(11);
        setViewYear((y) => y - 1);
      } else {
        setViewMonth((m) => m - 1);
      }
    };

    const goToNextMonth = () => {
      if (viewMonth === 11) {
        setViewMonth(0);
        setViewYear((y) => y + 1);
      } else {
        setViewMonth((m) => m + 1);
      }
    };

    /* ---- selection ------------------------------------------------------- */
    const handleSelectDate = useCallback(
      (d: Date) => {
        if (isDisabledDate(d)) return;
        const iso = toIso(d);
        setInputValue(iso);
        onChange?.(iso);
        setIsOpen(false);
      },
      [onChange, isDisabledDate],
    );

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setInputValue(val);

      const parsed = parseIso(val);
      if (parsed && !isDisabledDate(parsed)) {
        onChange?.(val);
        setViewYear(parsed.getFullYear());
        setViewMonth(parsed.getMonth());
      }
    };

    return (
      <div ref={ref} className={cn('w-full', className)}>
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700">
            {label}
            {required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
          </label>
        )}

        <div ref={containerRef} className="relative">
          {/* Text input */}
          <div className="relative">
            <input
              id={id}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onFocus={() => !disabled && setIsOpen(true)}
              placeholder={placeholder}
              disabled={disabled}
              aria-invalid={hasError || undefined}
              aria-describedby={hasError ? errorId : undefined}
              aria-required={required || undefined}
              className={cn(
                'block w-full rounded-lg border bg-white px-3 py-2 pr-10 text-sm text-neutral-900',
                'placeholder:text-neutral-400 transition-colors duration-150',
                'focus:outline-none focus:ring-2 focus:ring-offset-0',
                hasError
                  ? 'border-red-300 focus:border-red-500 focus:ring-red-500/30'
                  : 'border-neutral-300 focus:border-blue-500 focus:ring-blue-500/30',
                'disabled:cursor-not-allowed disabled:bg-neutral-50',
              )}
            />
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-neutral-400 hover:text-neutral-600"
              onClick={() => !disabled && setIsOpen((o) => !o)}
              aria-label="Toggle calendar"
            >
              <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  fillRule="evenodd"
                  d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>

          {/* Calendar dropdown */}
          {isOpen && (
            <div className="absolute z-20 mt-1 w-72 rounded-lg border border-neutral-200 bg-white p-3 shadow-lg">
              {/* Month / Year nav */}
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
                  onClick={goToPrevMonth}
                  aria-label="Previous month"
                >
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
                <span className="text-sm font-semibold text-neutral-900">
                  {MONTHS[viewMonth]} {viewYear}
                </span>
                <button
                  type="button"
                  className="rounded-md p-1 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700"
                  onClick={goToNextMonth}
                  aria-label="Next month"
                >
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>

              {/* Day headers */}
              <div className="mb-1 grid grid-cols-7 text-center">
                {DAYS.map((d) => (
                  <span key={d} className="py-1 text-xs font-medium text-neutral-500">
                    {d}
                  </span>
                ))}
              </div>

              {/* Day grid */}
              <div className="grid grid-cols-7">
                {calendarDays.map((cell, idx) => {
                  const isToday = isSameDay(cell.date, today);
                  const isSelected = selectedDate ? isSameDay(cell.date, selectedDate) : false;
                  const isDayDisabled = cell.outside || isDisabledDate(cell.date);

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isDayDisabled}
                      onClick={() => handleSelectDate(cell.date)}
                      className={cn(
                        'mx-auto flex h-8 w-8 items-center justify-center rounded-full text-sm transition-colors',
                        cell.outside && 'text-neutral-300',
                        !cell.outside && !isSelected && 'text-neutral-700 hover:bg-blue-50',
                        isToday && !isSelected && 'font-semibold text-blue-600',
                        isSelected && 'bg-blue-600 font-semibold text-white hover:bg-blue-700',
                        isDayDisabled && 'cursor-not-allowed opacity-40',
                      )}
                      aria-label={toIso(cell.date)}
                      aria-pressed={isSelected}
                    >
                      {cell.day}
                    </button>
                  );
                })}
              </div>

              {/* Today shortcut */}
              <div className="mt-2 border-t border-neutral-100 pt-2 text-center">
                <button
                  type="button"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  onClick={() => handleSelectDate(today)}
                >
                  Today
                </button>
              </div>
            </div>
          )}
        </div>

        {hasError && (
          <p id={errorId} className="mt-1.5 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        {helperText && !hasError && (
          <p className="mt-1.5 text-sm text-neutral-500">{helperText}</p>
        )}
      </div>
    );
  },
);

DatePicker.displayName = 'DatePicker';
