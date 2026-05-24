import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import { usePreferencesStore, DEFAULTS } from '../stores/preferencesStore';
import { useDashboardStore } from '../stores/dashboardStore';
import type { Metric } from '../types';

const mockMetrics: Metric[] = [
  { id: '1', name: 'Total Users', value: 12453, previousValue: 11200, unit: '', trend: 'up' },
  { id: '2', name: 'Revenue', value: 84320, previousValue: 79100, unit: '$', trend: 'up' },
  { id: '3', name: 'Conversion Rate', value: 3.2, previousValue: 3.5, unit: '%', trend: 'down' },
  { id: '4', name: 'Avg Session', value: 4.7, previousValue: 4.3, unit: 'min', trend: 'up' },
];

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

    const metricTitles = Array.from(container.querySelectorAll('.metric-name')).map((node) => node.textContent);
    expect(metricTitles).toEqual(['Avg Session', 'Revenue', 'Total Users']);
  });
});

describe('drag-and-drop reordering', () => {
  it('moves dragged widget before drop target in widgetOrder', async () => {
    usePreferencesStore.setState({
      visibleWidgets: [...DEFAULTS.visibleWidgets],
      widgetOrder: ['1', '2', '3', '4', 'line-chart', 'bar-chart', 'pie-chart'],
      layout: 'grid',
    });

    const { container } = render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await screen.findByTestId('metric-card-1');

    const widget1 = container.querySelector('[data-widget-id="1"]')!;
    const widget2 = container.querySelector('[data-widget-id="2"]')!;

    fireEvent.dragStart(widget1);
    fireEvent.dragOver(widget2);
    fireEvent.drop(widget2);

    const { widgetOrder } = usePreferencesStore.getState();
    expect(widgetOrder[0]).toBe('2');
    expect(widgetOrder[1]).toBe('1');
  });

  it('renders widgets in new order after drop', async () => {
    usePreferencesStore.setState({
      visibleWidgets: ['1', '2'],
      widgetOrder: ['1', '2', '3', '4', 'line-chart', 'bar-chart', 'pie-chart'],
      layout: 'grid',
    });

    const { container } = render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await screen.findByTestId('metric-card-1');

    const widget1 = container.querySelector('[data-widget-id="1"]')!;
    const widget2 = container.querySelector('[data-widget-id="2"]')!;

    fireEvent.dragStart(widget1);
    fireEvent.dragOver(widget2);
    fireEvent.drop(widget2);

    const widgetDivs = Array.from(container.querySelectorAll('[data-widget-id]'));
    expect(widgetDivs[0].getAttribute('data-widget-id')).toBe('2');
    expect(widgetDivs[1].getAttribute('data-widget-id')).toBe('1');
  });

  it('does not change visibleWidgets when reordering', async () => {
    usePreferencesStore.setState({
      visibleWidgets: ['1', '2'],
      widgetOrder: ['1', '2', '3', '4', 'line-chart', 'bar-chart', 'pie-chart'],
      layout: 'grid',
    });

    const { container } = render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await screen.findByTestId('metric-card-1');

    const originalVisible = [...usePreferencesStore.getState().visibleWidgets];
    const widget1 = container.querySelector('[data-widget-id="1"]')!;
    const widget2 = container.querySelector('[data-widget-id="2"]')!;

    fireEvent.dragStart(widget1);
    fireEvent.dragOver(widget2);
    fireEvent.drop(widget2);

    expect(usePreferencesStore.getState().visibleWidgets).toEqual(originalVisible);
  });

  it('does not change order when dropping a widget onto itself', async () => {
    usePreferencesStore.setState({
      visibleWidgets: [...DEFAULTS.visibleWidgets],
      widgetOrder: ['1', '2', '3', '4', 'line-chart', 'bar-chart', 'pie-chart'],
      layout: 'grid',
    });

    const { container } = render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    await screen.findByTestId('metric-card-1');

    const originalOrder = [...usePreferencesStore.getState().widgetOrder];
    const widget1 = container.querySelector('[data-widget-id="1"]')!;

    fireEvent.dragStart(widget1);
    fireEvent.dragOver(widget1);
    fireEvent.drop(widget1);

    expect(usePreferencesStore.getState().widgetOrder).toEqual(originalOrder);
  });
});
