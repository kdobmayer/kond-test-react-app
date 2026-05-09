import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import FilterPanel from '../components/FilterPanel';
import type { FilterState } from '../types';

const defaultFilters: FilterState = {
  search: '',
  status: [],
  dateRange: null,
  source: [],
};

describe('FilterPanel', () => {
  it('renders search input', () => {
    render(
      <FilterPanel
        filters={defaultFilters}
        onFilterChange={() => {}}
        sourceOptions={['Google', 'Facebook']}
        statusOptions={['success', 'error']}
      />
    );
    expect(screen.getByPlaceholderText('Search...')).toBeInTheDocument();
  });

  it('calls onFilterChange on search input', () => {
    const onChange = vi.fn();
    render(
      <FilterPanel
        filters={defaultFilters}
        onFilterChange={onChange}
        sourceOptions={['Google']}
        statusOptions={['success']}
      />
    );
    fireEvent.change(screen.getByPlaceholderText('Search...'), { target: { value: 'test' } });
    expect(onChange).toHaveBeenCalledWith({ search: 'test' });
  });

  it('toggles status filter', () => {
    const onChange = vi.fn();
    render(
      <FilterPanel
        filters={defaultFilters}
        onFilterChange={onChange}
        sourceOptions={[]}
        statusOptions={['success', 'error']}
      />
    );
    fireEvent.click(screen.getByLabelText('success'));
    expect(onChange).toHaveBeenCalledWith({ status: ['success'] });
  });

  it('toggles source filter', () => {
    const onChange = vi.fn();
    render(
      <FilterPanel
        filters={defaultFilters}
        onFilterChange={onChange}
        sourceOptions={['Google', 'Facebook']}
        statusOptions={[]}
      />
    );
    fireEvent.click(screen.getByLabelText('Google'));
    expect(onChange).toHaveBeenCalledWith({ source: ['Google'] });
  });

  it('shows clear button when filters active', () => {
    const activeFilters = { ...defaultFilters, search: 'test' };
    render(
      <FilterPanel
        filters={activeFilters}
        onFilterChange={() => {}}
        sourceOptions={[]}
        statusOptions={[]}
      />
    );
    expect(screen.getByText('Clear filters')).toBeInTheDocument();
  });

  it('hides clear button when no filters active', () => {
    render(
      <FilterPanel
        filters={defaultFilters}
        onFilterChange={() => {}}
        sourceOptions={[]}
        statusOptions={[]}
      />
    );
    expect(screen.queryByText('Clear filters')).not.toBeInTheDocument();
  });
});
