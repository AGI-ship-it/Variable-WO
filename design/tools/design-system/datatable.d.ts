/* DataTable types. The module is framework-free: createDataTable(element, props). React: DataTable.tsx. */

export type CellType =
  | 'text' | 'code' | 'number' | 'currency' | 'empty'
  | 'select-compact' | 'select-pill' | 'status-pill' | 'two-line' | 'input' | 'action';

export type Align = 'start' | 'center' | 'end';
export type SortDir = 'asc' | 'desc';
export interface Sort { id: string; dir: SortDir }
export type Option = string | number | { value: string | number; label: string };

export interface CellFormat {
  /** Fixed decimals for number, currency and numeric inputs (currency defaults to 2). */
  decimals?: number;
  /** Thousand separators (default true). */
  grouping?: boolean;
  /** Short currency code shown before the amount, e.g. 'AED'. */
  currency?: string;
  prefix?: string;
  suffix?: string;
  /** For type 'input': 'numeric' parses numbers and end-aligns. */
  inputMode?: 'text' | 'numeric' | 'decimal';
}

export interface RowAction { id: string; label: string; icon?: 'eye' | 'history' | 'ellipsis' | 'download' | 'funnel' | 'info' | 'x' | string; always?: boolean }

export interface Column<R = Row> {
  id: keyof R & string;
  label: string;
  type?: CellType;
  /** Pixels. Defaults by type. */
  width?: number;
  align?: Align;
  sortable?: boolean;
  /** Shows the pin on the header (default true). */
  pinnable?: boolean;
  format?: CellFormat;
  /** For select-compact and select-pill. */
  options?: Option[];
  /** Shown as a status pill instead of the select when the row is disabled. Set false to keep the select. */
  disabledLabel?: string | false;
  /** In a warning row, an empty required cell shows "Missing" with an icon. */
  required?: boolean;
  /** Muted text colour for secondary columns. */
  muted?: boolean;
  placeholder?: string;
  actions?: RowAction[];
}

export type Row = Record<string, unknown>;
export type RowState = 'disabled' | 'warning' | 'selected' | null | undefined | string | string[];

export interface Filter<R = Row> { id: string; label: string; test: (row: R) => boolean; tone?: 'warning'; icon?: string }

export interface EmptyState { title: string; text: string; action?: string; onAction?: () => void }

export interface RowChange<R = Row> { row: R; rowKey: string; columnId: string; value: unknown; previous: unknown }

export interface DataTableProps<R = Row> {
  columns: Column<R>[];
  rows: R[];
  rowKey?: string | ((row: R) => string);
  rowLabel?: (row: R) => string;
  title?: string;
  toolbar?: boolean;
  footer?: boolean;
  pinnedUntil?: string | number | null;
  onPinChange?: (columnId: string | null) => void;
  sort?: Sort | null;
  onSortChange?: (sort: Sort | null) => void;
  search?: string;
  onSearchChange?: (q: string) => void;
  searchKeys?: string[];
  searchPlaceholder?: string;
  filters?: Filter<R>[];
  activeFilters?: string[];
  onFilterChange?: (active: string[]) => void;
  onRowChange?: (change: RowChange<R>) => void;
  rowState?: (row: R) => RowState;
  disabledReason?: (row: R) => string;
  density?: 'default' | 'compact';
  loading?: boolean;
  skeletonRows?: number;
  emptyState?: EmptyState;
  noResultsState?: EmptyState;
  selectable?: boolean;
  selected?: string[];
  onSelectionChange?: (keys: string[]) => void;
  editing?: { row: string; col: string } | null;
  /** Rows per page. 0 or undefined turns pagination off. */
  pageSize?: number;
  page?: number;
  pageSizeOptions?: number[];
  onPageChange?: (page: number, pageSize: number) => void;
  /** Lucide icon name before the title, or false for none (default 'orbit'). */
  titleIcon?: string | false;
  height?: number | string;
  locale?: string;
  onExport?: ((visibleRows: R[]) => void) | false;
  onFilterClick?: (() => void) | false;
  onAction?: (e: { action: string; row: R; rowKey: string }) => void;
  exportFileName?: string;
  className?: string;
}

export interface DataTableState { sort: Sort | null; search: string; activeFilters: string[]; pinnedUntil: string | null; selected: string[]; page: number; pageSize: number; visibleRows: number }

export interface DataTableInstance<R = Row> {
  update(next: Partial<DataTableProps<R>>): void;
  getState(): DataTableState;
  destroy(): void;
}

export function createDataTable<R = Row>(element: HTMLElement, props: DataTableProps<R>): DataTableInstance<R>;
/** Cell sub-components. Add your own: CELLS['my-type'] = (value, ctx) => '<span>…</span>'. */
export const CELLS: Record<string, (value: unknown, ctx: { row: Row; col: Column; state: Set<string>; rowLabel: string; editing: boolean; missing: boolean; locale?: string }) => string>;
