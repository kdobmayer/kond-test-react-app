import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import DataTable from '../components/DataTable';

interface TestRow {
  id: string;
  name: string;
  value: number;
  status: string;
}

const mockData: TestRow[] = Array.from({ length: 25 }, (_, i) => ({
  id: `${i}`,
  name: `Item ${i}`,
  value: i * 10,
  status: i % 2 === 0 ? 'active' : 'inactive',
}));

const columns = [
  { key: 'name' as keyof TestRow, label: 'Name', sortable: true },
  { key: 'value' as keyof TestRow, label: 'Value', sortable: true },
  { key: 'status' as keyof TestRow, label: 'Status', sortable: false },
];

describe('DataTable', () => {
  it('renders table with headers', () => {
    render(<DataTable data={mockData} columns={columns} />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('paginates data', () => {
    render(<DataTable data={mockData} columns={columns} pageSize={10} />);
    expect(screen.getByText('Item 0')).toBeInTheDocument();
    expect(screen.queryByText('Item 15')).not.toBeInTheDocument();
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
  });

  it('navigates pages', () => {
    render(<DataTable data={mockData} columns={columns} pageSize={10} />);
    fireEvent.click(screen.getByText('Next'));
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Item 10')).toBeInTheDocument();
  });

  it('sorts by column', () => {
    render(<DataTable data={mockData} columns={columns} pageSize={5} />);
    const header = screen.getByText('Value');
    fireEvent.click(header);
    // After sort asc, first item should be value 0
    expect(screen.getByText('Item 0')).toBeInTheDocument();
    // Click again to sort desc — header now contains "Value ▲"
    fireEvent.click(screen.getByRole('columnheader', { name: /Value/ }));
    // After sort desc, first item should be highest value
    expect(screen.getByText('Item 24')).toBeInTheDocument();
  });

  it('shows empty state', () => {
    render(<DataTable data={[]} columns={columns} />);
    expect(screen.getByText('No data available')).toBeInTheDocument();
  });

  it('disables prev on first page', () => {
    render(<DataTable data={mockData} columns={columns} pageSize={10} />);
    expect(screen.getByText('Prev')).toBeDisabled();
    expect(screen.getByText('First')).toBeDisabled();
  });
});
