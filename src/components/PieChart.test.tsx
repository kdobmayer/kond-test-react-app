import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import PieChart from '../components/PieChart';
import type { ChartDataPoint } from '../types';

const mockData: ChartDataPoint[] = [
  { label: 'Desktop', value: 55, color: '#4f46e5' },
  { label: 'Mobile', value: 35, color: '#06b6d4' },
  { label: 'Tablet', value: 10, color: '#10b981' },
];

describe('PieChart', () => {
  it('renders SVG with slices', () => {
    const { container } = render(<PieChart data={mockData} title="Devices" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    const paths = container.querySelectorAll('path');
    expect(paths.length).toBe(3);
  });

  it('renders title', () => {
    render(<PieChart data={mockData} title="Devices" />);
    expect(screen.getByText('Devices')).toBeInTheDocument();
  });

  it('renders legend items', () => {
    render(<PieChart data={mockData} />);
    expect(screen.getByText('Desktop')).toBeInTheDocument();
    expect(screen.getByText('Mobile')).toBeInTheDocument();
    expect(screen.getByText('Tablet')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(<PieChart data={[]} />);
    expect(screen.getByText('No data')).toBeInTheDocument();
  });

  it('shows percentages', () => {
    render(<PieChart data={mockData} />);
    expect(screen.getByText('55.0%')).toBeInTheDocument();
    expect(screen.getByText('35.0%')).toBeInTheDocument();
    expect(screen.getByText('10.0%')).toBeInTheDocument();
  });
});
