import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DateRangePicker from '../components/DateRangePicker';

describe('DateRangePicker', () => {
  it('renders trigger button', () => {
    render(<DateRangePicker value={null} onChange={() => {}} />);
    expect(screen.getByText(/Select date range/)).toBeInTheDocument();
  });

  it('opens dropdown on click', () => {
    render(<DateRangePicker value={null} onChange={() => {}} />);
    fireEvent.click(screen.getByText(/Select date range/));
    expect(screen.getByText('Last 7 days')).toBeInTheDocument();
    expect(screen.getByText('Last 30 days')).toBeInTheDocument();
  });

  it('applies preset', () => {
    const onChange = vi.fn();
    render(<DateRangePicker value={null} onChange={onChange} />);
    fireEvent.click(screen.getByText(/Select date range/));
    fireEvent.click(screen.getByText('Last 7 days'));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ start: expect.any(Date), end: expect.any(Date) }));
  });

  it('shows current range when value provided', () => {
    const range = { start: new Date('2024-01-01'), end: new Date('2024-01-31') };
    render(<DateRangePicker value={range} onChange={() => {}} />);
    expect(screen.getByText(/1\/1\/2024/)).toBeInTheDocument();
  });

  it('clears selection', () => {
    const onChange = vi.fn();
    render(<DateRangePicker value={{ start: new Date(), end: new Date() }} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { expanded: false }));
    fireEvent.click(screen.getByText('Clear'));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
