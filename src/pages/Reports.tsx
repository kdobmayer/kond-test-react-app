import { useEffect } from 'react';
import { useReportsStore } from '../stores/reportsStore';
import DataTable from '../components/DataTable';
import FilterPanel from '../components/FilterPanel';
import DateRangePicker from '../components/DateRangePicker';
import ExportButton from '../components/ExportButton';
import ErrorBoundary from '../components/ErrorBoundary';
import type { ReportRow } from '../types';

export default function Reports() {
  const { filteredRows, filters, loading, fetchReports, setFilters, setSort } = useReportsStore();

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const columns = [
    { key: 'date' as keyof ReportRow, label: 'Date', sortable: true },
    { key: 'source' as keyof ReportRow, label: 'Source', sortable: true },
    { key: 'metric' as keyof ReportRow, label: 'Metric', sortable: true },
    { key: 'value' as keyof ReportRow, label: 'Value', sortable: true, render: (v: ReportRow[keyof ReportRow]) => Number(v).toLocaleString() },
    {
      key: 'status' as keyof ReportRow,
      label: 'Status',
      sortable: true,
      render: (v: ReportRow[keyof ReportRow]) => (
        <span className={`status-badge status-${v}`}>{String(v)}</span>
      ),
    },
  ];

  if (loading) return <div className="loading" role="status">Loading reports...</div>;

  return (
    <ErrorBoundary>
    <div className="page reports-page">
      <header className="page-header">
        <h2>Reports</h2>
        <div className="page-actions">
          <DateRangePicker value={filters.dateRange} onChange={(range) => setFilters({ dateRange: range })} />
          <ExportButton data={filteredRows} filename="reports" format="csv" />
          <ExportButton data={filteredRows} filename="reports" format="json" />
        </div>
      </header>

      <FilterPanel
        filters={filters}
        onFilterChange={setFilters}
        sourceOptions={['Google Ads', 'Facebook', 'Twitter', 'LinkedIn', 'Email']}
        statusOptions={['success', 'warning', 'error']}
      />

      <DataTable
        data={filteredRows}
        columns={columns}
        pageSize={10}
        onSort={setSort}
        externalSort
      />
    </div>
    </ErrorBoundary>
  );
}
