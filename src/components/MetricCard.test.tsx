import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import MetricCard from '../components/MetricCard';
import type { Metric } from '../types';

const mockMetric: Metric = {
  id: '1',
  name: 'Total Users',
  value: 12453,
  previousValue: 11200,
  unit: '',
  trend: 'up',
};

describe('MetricCard', () => {
  it('renders metric name and value', () => {
    render(<MetricCard metric={mockMetric} />);
    expect(screen.getByText('Total Users')).toBeInTheDocument();
    expect(screen.getByText('12,453')).toBeInTheDocument();
  });

  it('shows trend indicator', () => {
    render(<MetricCard metric={mockMetric} />);
    expect(screen.getByText('↑')).toBeInTheDocument();
  });

  it('shows percentage change', () => {
    render(<MetricCard metric={mockMetric} />);
    expect(screen.getByText('+11.2% vs previous')).toBeInTheDocument();
  });

  it('shows dollar sign for currency metrics', () => {
    const currencyMetric = { ...mockMetric, unit: '$', value: 84320 };
    render(<MetricCard metric={currencyMetric} />);
    expect(screen.getByText(/\$84,320/)).toBeInTheDocument();
  });

  it('shows down trend', () => {
    const downMetric = { ...mockMetric, trend: 'down' as const };
    render(<MetricCard metric={downMetric} />);
    expect(screen.getByText('↓')).toBeInTheDocument();
  });
});
