import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { useReportsStore } from '../stores/reportsStore';

describe('reportsStore', () => {
  beforeEach(() => {
    useReportsStore.setState({
      rows: [],
      filteredRows: [],
      filters: { search: '', status: [], dateRange: null, source: [] },
      pagination: { page: 1, pageSize: 10, total: 0 },
      sort: { column: 'date', direction: 'desc' },
      loading: false,
    });
  });

  it('fetches reports', async () => {
    await act(async () => {
      await useReportsStore.getState().fetchReports();
    });
    const state = useReportsStore.getState();
    expect(state.rows.length).toBe(100);
    expect(state.filteredRows.length).toBe(100);
  });

  it('filters by search term', async () => {
    await act(async () => {
      await useReportsStore.getState().fetchReports();
    });
    act(() => {
      useReportsStore.getState().setFilters({ search: 'Google' });
    });
    const state = useReportsStore.getState();
    expect(state.filteredRows.every((r) => r.source.includes('Google') || r.metric.toLowerCase().includes('google'))).toBe(true);
  });

  it('filters by status', async () => {
    await act(async () => {
      await useReportsStore.getState().fetchReports();
    });
    act(() => {
      useReportsStore.getState().setFilters({ status: ['error'] });
    });
    const state = useReportsStore.getState();
    expect(state.filteredRows.every((r) => r.status === 'error')).toBe(true);
  });

  it('sorts by column', async () => {
    await act(async () => {
      await useReportsStore.getState().fetchReports();
    });
    act(() => {
      useReportsStore.getState().setSort({ column: 'value', direction: 'asc' });
    });
    const state = useReportsStore.getState();
    for (let i = 1; i < state.filteredRows.length; i++) {
      expect(state.filteredRows[i].value).toBeGreaterThanOrEqual(state.filteredRows[i - 1].value);
    }
  });

  it('resets page on filter change', async () => {
    await act(async () => {
      await useReportsStore.getState().fetchReports();
    });
    act(() => {
      useReportsStore.getState().setPagination({ page: 3 });
      useReportsStore.getState().setFilters({ search: 'Facebook' });
    });
    expect(useReportsStore.getState().pagination.page).toBe(1);
  });
});
