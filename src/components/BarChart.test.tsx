import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import BarChart from '../components/BarChart';
import type { ChartDataPoint } from '../types';

const mockData: ChartDataPoint[] = [
  { label: 'A', value: 100, color: '#4f46e5' },
  { label: 'B', value: 200, color: '#06b6d4' },
  { label: 'C', value: 150, color: '#10b981' },
];

describe('BarChart', () => {
  it('renders SVG with bars', () => {
    const { container } = render(<BarChart data={mockData} title="Test Chart" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    const rects = container.querySelectorAll('rect');
    expect(rects.length).toBe(3);
  });

  it('renders title', () => {
    render(<BarChart data={mockData} title="Test Chart" />);
    expect(screen.getByText('Test Chart')).toBeInTheDocument();
  });

  it('renders labels', () => {
    render(<BarChart data={mockData} />);
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('B')).toBeInTheDocument();
    expect(screen.getByText('C')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    render(<BarChart data={[]} />);
    expect(screen.getByText('No data')).toBeInTheDocument();
  });

  it('renders with custom dimensions', () => {
    const { container } = render(<BarChart data={mockData} width={600} height={400} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('600');
    expect(svg?.getAttribute('height')).toBe('400');
  });
});
