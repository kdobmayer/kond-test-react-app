import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { useDashboardStore } from '../stores/dashboardStore';

describe('dashboardStore', () => {
  beforeEach(() => {
    useDashboardStore.setState({
      metrics: [],
      timeSeriesData: [],
      categoryData: [],
      distributionData: [],
      loading: false,
      error: null,
    });
  });

  it('starts with empty state', () => {
    const state = useDashboardStore.getState();
    expect(state.metrics).toEqual([]);
    expect(state.loading).toBe(false);
  });

  it('fetches dashboard data', async () => {
    await act(async () => {
      await useDashboardStore.getState().fetchDashboardData();
    });
    const state = useDashboardStore.getState();
    expect(state.metrics.length).toBe(4);
    expect(state.timeSeriesData.length).toBe(30);
    expect(state.categoryData.length).toBe(5);
    expect(state.loading).toBe(false);
  });

  it('sets loading state during fetch', async () => {
    const promise = useDashboardStore.getState().fetchDashboardData();
    expect(useDashboardStore.getState().loading).toBe(true);
    await act(async () => { await promise; });
    expect(useDashboardStore.getState().loading).toBe(false);
  });
});
