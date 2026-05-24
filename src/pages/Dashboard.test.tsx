import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import { usePreferencesStore, DEFAULTS } from '../stores/preferencesStore';
import { useDashboardStore } from '../stores/dashboardStore';

beforeEach(() => {
  localStorage.clear();
  usePreferencesStore.setState({
    visibleWidgets: [...DEFAULTS.visibleWidgets],
    widgetOrder: [...DEFAULTS.widgetOrder],
    layout: DEFAULTS.layout,
  });
  useDashboardStore.setState({
    metrics: [],
    timeSeriesData: [],
    categoryData: [],
    distributionData: [],
    loading: false,
    error: null,
  });
});

describe('Dashboard page', () => {
  it('shows loading state initially', () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );
    expect(screen.getByText('Loading dashboard...')).toBeInTheDocument();
  });

  it('renders metrics after loading', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('Total Users')).toBeInTheDocument();
    });
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('Conversion Rate')).toBeInTheDocument();
  });

  it('renders charts after loading', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('Traffic Over Time')).toBeInTheDocument();
    });
    expect(screen.getByText('Traffic Sources')).toBeInTheDocument();
    expect(screen.getByText('Device Distribution')).toBeInTheDocument();
  });

  it('hides widgets that are not visible in preferences', async () => {
    usePreferencesStore.setState({
      visibleWidgets: ['1', '2', 'line-chart'],
      widgetOrder: [...DEFAULTS.widgetOrder],
      layout: DEFAULTS.layout,
    });

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Total Users')).toBeInTheDocument();
    });
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.queryByText('Conversion Rate')).not.toBeInTheDocument();
    expect(screen.queryByText('Avg Session')).not.toBeInTheDocument();
    expect(screen.getByText('Traffic Over Time')).toBeInTheDocument();
    expect(screen.queryByText('Traffic Sources')).not.toBeInTheDocument();
    expect(screen.queryByText('Device Distribution')).not.toBeInTheDocument();
  });

  it('renders metrics in the configured widget order', async () => {
    usePreferencesStore.setState({
      visibleWidgets: ['4', '2', '1'],
      widgetOrder: ['4', '2', '1', '3', 'line-chart', 'bar-chart', 'pie-chart'],
      layout: DEFAULTS.layout,
    });

    const { container } = render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Avg Session')).toBeInTheDocument();
    });

    const metricTitles = Array.from(container.querySelectorAll('.metrics-grid .metric-name')).map((node) => node.textContent);
    expect(metricTitles).toEqual(['Avg Session', 'Revenue', 'Total Users']);
  });
});
