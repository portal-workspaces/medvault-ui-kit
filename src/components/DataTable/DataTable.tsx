import React, { useState, useMemo, useCallback, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export type SortDirection = 'asc' | 'desc';

export interface ColumnDef<T> {
  /** Unique column identifier */
  id: string;
  /** Column header label */
  header: ReactNode;
  /** Accessor that extracts the cell value from a row */
  accessor: (row: T) => ReactNode;
  /** Enable sorting for this column */
  sortable?: boolean;
  /** Custom sort comparator; defaults to string locale compare on the accessor value */
  compare?: (a: T, b: T) => number;
  /** Column width hint (e.g. '200px', '20%') */
  width?: string;
  /** Align cell content */
  align?: 'left' | 'center' | 'right';
}

export interface DataTableProps<T> {
  /** Column definitions */
  columns: ColumnDef<T>[];
  /** Row data */
  data: T[];
  /** Unique key extractor for each row */
  rowKey: (row: T, index: number) => string | number;
  /** Enable row selection checkboxes */
  selectable?: boolean;
  /** Controlled selected row keys */
  selectedKeys?: Set<string | number>;
  /** Fires when selection changes */
  onSelectionChange?: (keys: Set<string | number>) => void;
  /** Rows per page; set to 0 or omit to disable pagination */
  pageSize?: number;
  /** Content rendered when `data` is empty */
  emptyState?: ReactNode;
  /** Show loading skeleton rows */
  loading?: boolean;
  /** Number of skeleton rows to display */
  skeletonRows?: number;
  /** Additional className for the wrapper */
  className?: string;
  /** Callback when a sortable column header is clicked */
  onSort?: (columnId: string, direction: SortDirection) => void;
}

/* -------------------------------------------------------------------------- */
/*  Skeleton row                                                              */
/* -------------------------------------------------------------------------- */

function SkeletonRow({ cols }: { cols: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
        </td>
      ))}
    </tr>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sort icon                                                                 */
/* -------------------------------------------------------------------------- */

function SortIcon({ direction }: { direction?: SortDirection }) {
  return (
    <svg
      className={cn('ml-1 inline-block h-4 w-4 text-neutral-400', direction && 'text-neutral-700')}
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d="M8 3.5l3 4H5l3-4z"
        className={cn(direction === 'asc' ? 'opacity-100' : 'opacity-30')}
      />
      <path
        d="M8 12.5l-3-4h6l-3 4z"
        className={cn(direction === 'desc' ? 'opacity-100' : 'opacity-30')}
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  DataTable                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * Generic data table with column definitions, client-side sorting,
 * pagination, row selection, and loading/empty states.
 *
 * @example
 * <DataTable
 *   columns={[
 *     { id: 'name', header: 'Patient', accessor: r => r.name, sortable: true },
 *     { id: 'mrn', header: 'MRN', accessor: r => r.mrn },
 *   ]}
 *   data={patients}
 *   rowKey={r => r.id}
 *   pageSize={10}
 * />
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  selectable = false,
  selectedKeys: controlledSelected,
  onSelectionChange,
  pageSize = 0,
  emptyState,
  loading = false,
  skeletonRows = 5,
  className,
  onSort,
}: DataTableProps<T>) {
  /* ---- local sort state -------------------------------------------------- */
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  /* ---- pagination state -------------------------------------------------- */
  const [currentPage, setCurrentPage] = useState(1);

  /* ---- selection state (uncontrolled fallback) --------------------------- */
  const [internalSelected, setInternalSelected] = useState<Set<string | number>>(new Set());
  const selected = controlledSelected ?? internalSelected;
  const setSelected = onSelectionChange ?? setInternalSelected;

  /* ---- sort data --------------------------------------------------------- */
  const sortedData = useMemo(() => {
    if (!sortColumn) return data;
    const col = columns.find((c) => c.id === sortColumn);
    if (!col) return data;

    const sorted = [...data].sort((a, b) => {
      if (col.compare) return col.compare(a, b);
      const aVal = String(col.accessor(a) ?? '');
      const bVal = String(col.accessor(b) ?? '');
      return aVal.localeCompare(bVal);
    });
    return sortDir === 'desc' ? sorted.reverse() : sorted;
  }, [data, sortColumn, sortDir, columns]);

  /* ---- paginate ---------------------------------------------------------- */
  const isPaginated = pageSize > 0;
  const totalPages = isPaginated ? Math.max(1, Math.ceil(sortedData.length / pageSize)) : 1;
  const pageData = isPaginated
    ? sortedData.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : sortedData;

  /* ---- handlers ---------------------------------------------------------- */
  const handleSort = useCallback(
    (colId: string) => {
      const newDir: SortDirection =
        sortColumn === colId && sortDir === 'asc' ? 'desc' : 'asc';
      setSortColumn(colId);
      setSortDir(newDir);
      onSort?.(colId, newDir);
    },
    [sortColumn, sortDir, onSort],
  );

  const toggleRow = useCallback(
    (key: string | number) => {
      const next = new Set(selected);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      setSelected(next);
    },
    [selected, setSelected],
  );

  const toggleAll = useCallback(() => {
    if (selected.size === pageData.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(pageData.map((r, i) => rowKey(r, i))));
    }
  }, [selected, pageData, rowKey, setSelected]);

  /* ---- render ------------------------------------------------------------ */
  const colCount = columns.length + (selectable ? 1 : 0);

  return (
    <div className={cn('overflow-hidden rounded-lg border border-neutral-200', className)}>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-200 text-sm">
          {/* Head */}
          <thead className="bg-neutral-50">
            <tr>
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                    checked={pageData.length > 0 && selected.size === pageData.length}
                    onChange={toggleAll}
                    aria-label="Select all rows"
                  />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  style={col.width ? { width: col.width } : undefined}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500',
                    col.align === 'center' && 'text-center',
                    col.align === 'right' && 'text-right',
                    col.sortable && 'cursor-pointer select-none hover:text-neutral-700',
                  )}
                  onClick={col.sortable ? () => handleSort(col.id) : undefined}
                  aria-sort={
                    sortColumn === col.id
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  <span className="inline-flex items-center">
                    {col.header}
                    {col.sortable && (
                      <SortIcon direction={sortColumn === col.id ? sortDir : undefined} />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-neutral-100 bg-white">
            {loading
              ? Array.from({ length: skeletonRows }).map((_, i) => (
                  <SkeletonRow key={i} cols={colCount} />
                ))
              : pageData.length === 0
                ? (
                    <tr>
                      <td colSpan={colCount} className="px-4 py-12 text-center text-neutral-500">
                        {emptyState ?? 'No data available'}
                      </td>
                    </tr>
                  )
                : pageData.map((row, idx) => {
                    const key = rowKey(row, idx);
                    const isSelected = selected.has(key);
                    return (
                      <tr
                        key={key}
                        className={cn(
                          'transition-colors hover:bg-neutral-50',
                          isSelected && 'bg-blue-50',
                        )}
                      >
                        {selectable && (
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              className="h-4 w-4 rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                              checked={isSelected}
                              onChange={() => toggleRow(key)}
                              aria-label={`Select row ${key}`}
                            />
                          </td>
                        )}
                        {columns.map((col) => (
                          <td
                            key={col.id}
                            className={cn(
                              'whitespace-nowrap px-4 py-3 text-neutral-700',
                              col.align === 'center' && 'text-center',
                              col.align === 'right' && 'text-right',
                            )}
                          >
                            {col.accessor(row)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {isPaginated && totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-neutral-200 bg-neutral-50 px-4 py-3 text-sm">
          <span className="text-neutral-500">
            Showing {(currentPage - 1) * pageSize + 1}
            {' - '}
            {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="rounded-md px-3 py-1 text-neutral-600 hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setCurrentPage(i + 1)}
                className={cn(
                  'rounded-md px-3 py-1',
                  currentPage === i + 1
                    ? 'bg-blue-600 text-white'
                    : 'text-neutral-600 hover:bg-neutral-200',
                )}
                aria-label={`Page ${i + 1}`}
                aria-current={currentPage === i + 1 ? 'page' : undefined}
              >
                {i + 1}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md px-3 py-1 text-neutral-600 hover:bg-neutral-200 disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

DataTable.displayName = 'DataTable';
