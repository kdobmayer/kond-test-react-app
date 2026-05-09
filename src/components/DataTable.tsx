import { useState, useMemo } from 'react';
import type { SortState, SortDirection } from '../types';

interface Column<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  data: T[];
  columns: Column<T>[];
  pageSize?: number;
  onSort?: (sort: SortState) => void;
  externalSort?: boolean;
}

export default function DataTable<T extends { id: string }>({
  data,
  columns,
  pageSize = 10,
  onSort,
  externalSort = false,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<SortState>({ column: '', direction: 'asc' });

  const sortedData = useMemo(() => {
    if (externalSort || !sort.column) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sort.column as keyof T];
      const bVal = b[sort.column as keyof T];
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sort.direction === 'asc' ? cmp : -cmp;
    });
  }, [data, sort, externalSort]);

  const totalPages = Math.ceil(sortedData.length / pageSize);
  const paginatedData = sortedData.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (column: string) => {
    const direction: SortDirection = sort.column === column && sort.direction === 'asc' ? 'desc' : 'asc';
    const newSort = { column, direction };
    setSort(newSort);
    onSort?.(newSort);
  };

  return (
    <div className="data-table">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                onClick={col.sortable ? () => handleSort(String(col.key)) : undefined}
                className={col.sortable ? 'sortable' : ''}
                aria-sort={sort.column === col.key ? sort.direction === 'asc' ? 'ascending' : 'descending' : undefined}
              >
                {col.label}
                {sort.column === col.key && (sort.direction === 'asc' ? ' ▲' : ' ▼')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paginatedData.length === 0 ? (
            <tr><td colSpan={columns.length} className="empty-row">No data available</td></tr>
          ) : (
            paginatedData.map((row) => (
              <tr key={row.id}>
                {columns.map((col) => (
                  <td key={String(col.key)}>
                    {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="pagination" role="navigation" aria-label="Table pagination">
          <button onClick={() => setPage(1)} disabled={page === 1}>First</button>
          <button onClick={() => setPage(page - 1)} disabled={page === 1}>Prev</button>
          <span className="page-info">Page {page} of {totalPages}</span>
          <button onClick={() => setPage(page + 1)} disabled={page === totalPages}>Next</button>
          <button onClick={() => setPage(totalPages)} disabled={page === totalPages}>Last</button>
        </div>
      )}
    </div>
  );
}
