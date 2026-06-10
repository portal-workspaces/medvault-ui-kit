import React, {
  forwardRef,
  useState,
  useRef,
  useEffect,
  useCallback,
  useId,
  type ReactNode,
  type KeyboardEvent,
} from 'react';
import { cn } from '../../utils/cn';

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  /** Available options */
  options: SelectOption[];
  /** Controlled value (single string or array for multi) */
  value?: string | string[];
  /** Fires when selection changes */
  onChange?: (value: string | string[]) => void;
  /** Field label */
  label?: string;
  /** Placeholder when nothing is selected */
  placeholder?: string;
  /** Enable search/filter within the dropdown */
  searchable?: boolean;
  /** Enable multi-select mode */
  multiple?: boolean;
  /** Show a "clear" button to reset selection */
  clearable?: boolean;
  /** Error message */
  error?: string;
  /** Helper text */
  helperText?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Required indicator */
  required?: boolean;
  /** Additional class name */
  className?: string;
  /** Custom id */
  id?: string;
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Select dropdown with optional search filtering, multi-select, and clear
 * functionality. Keyboard navigable with ARIA listbox semantics.
 *
 * @example
 * <Select
 *   label="Diagnosis"
 *   options={[
 *     { value: 'J06.9', label: 'J06.9 - Acute upper respiratory infection' },
 *     { value: 'I10', label: 'I10 - Essential hypertension' },
 *   ]}
 *   searchable
 *   value={code}
 *   onChange={setCode}
 * />
 */
export const Select = forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      options,
      value,
      onChange,
      label,
      placeholder = 'Select...',
      searchable = false,
      multiple = false,
      clearable = false,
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
    const listboxId = `${id}-listbox`;
    const errorId = `${id}-error`;

    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [highlightIdx, setHighlightIdx] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    /* ---- derived state --------------------------------------------------- */
    const selectedValues = multiple
      ? (Array.isArray(value) ? value : value ? [value] : [])
      : (typeof value === 'string' ? [value] : []);

    const filtered = options.filter(
      (o) => !search || o.label.toLowerCase().includes(search.toLowerCase()),
    );

    const displayLabel = multiple
      ? selectedValues.length === 0
        ? placeholder
        : `${selectedValues.length} selected`
      : options.find((o) => o.value === selectedValues[0])?.label ?? placeholder;

    /* ---- close on outside click ------------------------------------------ */
    useEffect(() => {
      const handler = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          setIsOpen(false);
          setSearch('');
        }
      };
      document.addEventListener('mousedown', handler);
      return () => document.removeEventListener('mousedown', handler);
    }, []);

    /* ---- selection handlers ---------------------------------------------- */
    const selectOption = useCallback(
      (opt: SelectOption) => {
        if (opt.disabled) return;
        if (multiple) {
          const next = selectedValues.includes(opt.value)
            ? selectedValues.filter((v) => v !== opt.value)
            : [...selectedValues, opt.value];
          onChange?.(next);
        } else {
          onChange?.(opt.value);
          setIsOpen(false);
          setSearch('');
        }
      },
      [multiple, selectedValues, onChange],
    );

    const handleClear = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange?.(multiple ? [] : '');
      },
      [multiple, onChange],
    );

    /* ---- keyboard navigation --------------------------------------------- */
    const handleKeyDown = useCallback(
      (e: KeyboardEvent) => {
        if (disabled) return;
        switch (e.key) {
          case 'ArrowDown':
            e.preventDefault();
            if (!isOpen) {
              setIsOpen(true);
            } else {
              setHighlightIdx((i) => Math.min(i + 1, filtered.length - 1));
            }
            break;
          case 'ArrowUp':
            e.preventDefault();
            setHighlightIdx((i) => Math.max(i - 1, 0));
            break;
          case 'Enter':
            e.preventDefault();
            if (isOpen && filtered[highlightIdx]) {
              selectOption(filtered[highlightIdx]);
            } else {
              setIsOpen(true);
            }
            break;
          case 'Escape':
            setIsOpen(false);
            setSearch('');
            break;
        }
      },
      [disabled, isOpen, filtered, highlightIdx, selectOption],
    );

    const hasError = Boolean(error);
    const showClear = clearable && selectedValues.length > 0;

    return (
      <div ref={ref} className={cn('w-full', className)}>
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-700">
            {label}
            {required && <span className="ml-0.5 text-red-500" aria-hidden="true">*</span>}
          </label>
        )}

        <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
          {/* Trigger */}
          <button
            type="button"
            id={id}
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            aria-controls={listboxId}
            aria-invalid={hasError || undefined}
            disabled={disabled}
            className={cn(
              'flex w-full items-center justify-between rounded-lg border bg-white px-3 py-2 text-sm text-left',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-offset-0',
              hasError
                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/30'
                : 'border-neutral-300 focus:border-blue-500 focus:ring-blue-500/30',
              'disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500',
            )}
            onClick={() => {
              if (!disabled) {
                setIsOpen((o) => !o);
                if (!isOpen && searchable) {
                  setTimeout(() => inputRef.current?.focus(), 0);
                }
              }
            }}
          >
            <span className={cn(!selectedValues.length && 'text-neutral-400', 'truncate')}>
              {displayLabel}
            </span>
            <span className="flex items-center gap-1 ml-2">
              {showClear && (
                <span
                  role="button"
                  tabIndex={-1}
                  className="rounded p-0.5 hover:bg-neutral-100"
                  onClick={handleClear}
                  aria-label="Clear selection"
                >
                  <svg className="h-4 w-4 text-neutral-400" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                  </svg>
                </span>
              )}
              <svg
                className={cn('h-4 w-4 text-neutral-400 transition-transform', isOpen && 'rotate-180')}
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </button>

          {/* Dropdown */}
          {isOpen && (
            <div className="absolute z-10 mt-1 w-full rounded-lg border border-neutral-200 bg-white shadow-lg">
              {searchable && (
                <div className="border-b border-neutral-100 p-2">
                  <input
                    ref={inputRef}
                    type="text"
                    className="w-full rounded-md border border-neutral-200 px-3 py-1.5 text-sm placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setHighlightIdx(0);
                    }}
                    aria-label="Filter options"
                  />
                </div>
              )}
              <ul
                id={listboxId}
                role="listbox"
                aria-multiselectable={multiple || undefined}
                className="max-h-60 overflow-y-auto py-1"
              >
                {filtered.length === 0 ? (
                  <li className="px-3 py-2 text-sm text-neutral-500">No options found</li>
                ) : (
                  filtered.map((opt, idx) => {
                    const isSelected = selectedValues.includes(opt.value);
                    return (
                      <li
                        key={opt.value}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={opt.disabled || undefined}
                        className={cn(
                          'flex cursor-pointer items-center px-3 py-2 text-sm',
                          idx === highlightIdx && 'bg-blue-50',
                          isSelected && 'font-medium text-blue-700',
                          opt.disabled && 'cursor-not-allowed opacity-50',
                          !opt.disabled && 'hover:bg-neutral-50',
                        )}
                        onClick={() => selectOption(opt)}
                        onMouseEnter={() => setHighlightIdx(idx)}
                      >
                        {multiple && (
                          <span
                            className={cn(
                              'mr-2 flex h-4 w-4 shrink-0 items-center justify-center rounded border',
                              isSelected
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-neutral-300',
                            )}
                            aria-hidden="true"
                          >
                            {isSelected && (
                              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="currentColor">
                                <path d="M9.854 3.146a.5.5 0 010 .708l-4.5 4.5a.5.5 0 01-.708 0l-2-2a.5.5 0 01.708-.708L5 7.293l4.146-4.147a.5.5 0 01.708 0z" />
                              </svg>
                            )}
                          </span>
                        )}
                        <span className="truncate">{opt.label}</span>
                        {!multiple && isSelected && (
                          <svg className="ml-auto h-4 w-4 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </li>
                    );
                  })
                )}
              </ul>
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

Select.displayName = 'Select';
