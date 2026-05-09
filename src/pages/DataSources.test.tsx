import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import DataSources from '../pages/DataSources';

describe('DataSources page', () => {
  it('shows loading state', () => {
    render(<MemoryRouter><DataSources /></MemoryRouter>);
    expect(screen.getByText('Loading data sources...')).toBeInTheDocument();
  });

  it('renders sources after loading', async () => {
    render(<MemoryRouter><DataSources /></MemoryRouter>);
    await waitFor(() => {
      expect(screen.getByText('Google Analytics')).toBeInTheDocument();
    });
    expect(screen.getByText('Stripe API')).toBeInTheDocument();
  });

  it('has add source button', async () => {
    render(<MemoryRouter><DataSources /></MemoryRouter>);
    await waitFor(() => {
      expect(screen.getByText('+ Add Source')).toBeInTheDocument();
    });
  });
});
