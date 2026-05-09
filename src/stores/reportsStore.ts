import { create } from 'zustand';
import type { ReportRow, FilterState, PaginationState, SortState } from '../types';

interface ReportsState {
  rows: ReportRow[];
  filteredRows: ReportRow[];
  filters: FilterState;
  pagination: PaginationState;
  sort: SortState;
  loading: boolean;
  setRows: (rows: ReportRow[]) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  setPagination: (pagination: Partial<PaginationState>) => void;
  setSort: (sort: SortState) => void;
  setLoading: (loading: boolean) => void;
  applyFilters: () => void;
  fetchReports: () => Promise<void>;
}

const mockRows: ReportRow[] = Array.from({ length: 100 }, (_, i) => ({
  id: `row-${i}`,
  date: new Date(2024, 0, (i % 28) + 1).toISOString().split('T')[0],
  source: ['Google Ads', 'Facebook', 'Twitter', 'LinkedIn', 'Email'][i % 5],
  metric: ['Impressions', 'Clicks', 'Conversions', 'Revenue', 'CTR'][i % 5],
  value: Math.floor(Math.random() * 10000),
  status: (['success', 'warning', 'error'] as const)[i % 3],
}));

export const useReportsStore = create<ReportsState>((set, get) => ({
  rows: [],
  filteredRows: [],
  filters: { search: '', status: [], dateRange: null, source: [] },
  pagination: { page: 1, pageSize: 10, total: 0 },
  sort: { column: 'date', direction: 'desc' },
  loading: false,
  setRows: (rows) => set({ rows }),
  setFilters: (filters) => {
    set((state) => ({ filters: { ...state.filters, ...filters } }));
    get().applyFilters();
  },
  setPagination: (pagination) => set((state) => ({ pagination: { ...state.pagination, ...pagination } })),
  setSort: (sort) => {
    set({ sort });
    get().applyFilters();
  },
  setLoading: (loading) => set({ loading }),
  applyFilters: () => {
    const { rows, filters, sort } = get();
    let filtered = [...rows];

    if (filters.search) {
      const term = filters.search.toLowerCase();
      filtered = filtered.filter(
        (r) => r.source.toLowerCase().includes(term) || r.metric.toLowerCase().includes(term)
      );
    }
    if (filters.status.length > 0) {
      filtered = filtered.filter((r) => filters.status.includes(r.status));
    }
    if (filters.source.length > 0) {
      filtered = filtered.filter((r) => filters.source.includes(r.source));
    }

    filtered.sort((a, b) => {
      const aVal = a[sort.column as keyof ReportRow];
      const bVal = b[sort.column as keyof ReportRow];
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sort.direction === 'asc' ? cmp : -cmp;
    });

    set({ filteredRows: filtered, pagination: { ...get().pagination, total: filtered.length, page: 1 } });
  },
  fetchReports: async () => {
    set({ loading: true });
    await new Promise((r) => setTimeout(r, 200));
    set({ rows: mockRows, loading: false });
    get().applyFilters();
  },
}));
