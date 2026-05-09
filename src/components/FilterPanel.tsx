import type { FilterState } from '../types';

interface FilterPanelProps {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  sourceOptions: string[];
  statusOptions: string[];
}

export default function FilterPanel({ filters, onFilterChange, sourceOptions, statusOptions }: FilterPanelProps) {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFilterChange({ search: e.target.value });
  };

  const handleStatusToggle = (status: string) => {
    const current = filters.status;
    const updated = current.includes(status)
      ? current.filter((s) => s !== status)
      : [...current, status];
    onFilterChange({ status: updated });
  };

  const handleSourceToggle = (source: string) => {
    const current = filters.source;
    const updated = current.includes(source)
      ? current.filter((s) => s !== source)
      : [...current, source];
    onFilterChange({ source: updated });
  };

  const clearAll = () => {
    onFilterChange({ search: '', status: [], source: [], dateRange: null });
  };

  const hasActiveFilters = filters.search || filters.status.length > 0 || filters.source.length > 0;

  return (
    <div className="filter-panel" role="search" aria-label="Filter panel">
      <div className="filter-row">
        <input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={handleSearchChange}
          className="filter-search"
          aria-label="Search filter"
        />
        {hasActiveFilters && (
          <button onClick={clearAll} className="clear-filters-btn" aria-label="Clear all filters">
            Clear filters
          </button>
        )}
      </div>
      <div className="filter-groups">
        <div className="filter-group">
          <span className="filter-label">Status:</span>
          {statusOptions.map((status) => (
            <label key={status} className="filter-checkbox">
              <input
                type="checkbox"
                checked={filters.status.includes(status)}
                onChange={() => handleStatusToggle(status)}
              />
              {status}
            </label>
          ))}
        </div>
        <div className="filter-group">
          <span className="filter-label">Source:</span>
          {sourceOptions.map((source) => (
            <label key={source} className="filter-checkbox">
              <input
                type="checkbox"
                checked={filters.source.includes(source)}
                onChange={() => handleSourceToggle(source)}
              />
              {source}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
