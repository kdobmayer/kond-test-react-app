import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import LoadingSpinner from './LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders the spinner element', () => {
    render(<LoadingSpinner />);
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
  });

  it('does not render a message when prop is omitted', () => {
    render(<LoadingSpinner />);
    expect(screen.queryByText(/loading data\.\.\./i)).not.toBeInTheDocument();
  });

  it('renders the message when provided', () => {
    render(<LoadingSpinner message="Loading data..." />);
    expect(screen.getByText('Loading data...')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading data...' })).toBeInTheDocument();
  });
});
