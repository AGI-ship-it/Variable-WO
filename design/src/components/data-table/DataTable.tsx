/* React wrapper for the framework-free DataTable module.
 * Props: data-table.d.ts. Styles: the component CSS (PFX-dt classes) and tokens.css. */
import { useEffect, useRef } from 'react';
import { createDataTable } from './data-table.js';
import type { DataTableInstance, DataTableProps, Row } from './data-table';

export function DataTable<R = Row>(props: DataTableProps<R>) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<DataTableInstance<R> | null>(null);

  useEffect(() => {
    api.current = createDataTable<R>(host.current as HTMLDivElement, props);
    return () => api.current?.destroy();
    // mount once; later prop changes go through update()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    api.current?.update(props);
  });

  return <div ref={host} className={props.className} />;
}

export type { Column, DataTableProps, Filter, RowChange, Sort } from './data-table';
