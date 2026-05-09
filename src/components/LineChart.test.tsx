import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import LineChart from '../components/LineChart';
import type { TimeSeriesPoint } from '../types';

const mockData: TimeSeriesPoint[] = [
  { timestamp: '2024-01-01T00:00:00Z', value: 100 },
  { timestamp: '2024-01-02T00:00:00Z', value: 150 },
  { timestamp: '2024-01-03T00:00:00Z', value: 120 },
  { timestamp: '2024-01-04T00:00:00Z', value: 200 },
  { timestamp: '2024-01-05T00:00:00Z', value: 180 },
];

describe('LineChart', () => {
  it('renders SVG with path', () => {
    const { container } = render(<LineChart data={mockData} title="Traffic" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    const paths = container.querySelectorAll('path');
    expect(paths.length).toBeGreaterThanOrEqual(2); // line + area
  });

  it('renders title', () => {
    render(<LineChart data={mockData} title="Traffic" />);
    expect(screen.getByText('Traffic')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(<LineChart data={[]} />);
    expect(screen.getByText('No data')).toBeInTheDocument();
  });

  it('uses custom color', () => {
    const { container } = render(<LineChart data={mockData} color="#ff0000" />);
    const path = container.querySelector('path[stroke="#ff0000"]');
    expect(path).toBeInTheDocument();
  });
});
