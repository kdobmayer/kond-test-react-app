import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ExportButton from '../components/ExportButton';

describe('ExportButton', () => {
  it('renders with CSV label', () => {
    render(<ExportButton data={[]} filename="test" format="csv" />);
    expect(screen.getByText('📥 Export CSV')).toBeInTheDocument();
  });

  it('renders with JSON label', () => {
    render(<ExportButton data={[]} filename="test" format="json" />);
    expect(screen.getByText('📥 Export JSON')).toBeInTheDocument();
  });

  it('has accessible label', () => {
    render(<ExportButton data={[]} filename="test" format="csv" />);
    expect(screen.getByRole('button', { name: 'Export as CSV' })).toBeInTheDocument();
  });
});
