import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { useDataSourcesStore } from '../stores/dataSourcesStore';

describe('dataSourcesStore', () => {
  beforeEach(() => {
    useDataSourcesStore.setState({ sources: [], loading: false, error: null });
  });

  it('fetches sources', async () => {
    await act(async () => {
      await useDataSourcesStore.getState().fetchSources();
    });
    expect(useDataSourcesStore.getState().sources.length).toBe(4);
  });

  it('adds a source', () => {
    act(() => {
      useDataSourcesStore.getState().addSource({
        id: 'new',
        name: 'New Source',
        type: 'rest',
        url: 'https://example.com',
        status: 'disconnected',
        lastSync: new Date().toISOString(),
      });
    });
    expect(useDataSourcesStore.getState().sources.length).toBe(1);
    expect(useDataSourcesStore.getState().sources[0].name).toBe('New Source');
  });

  it('removes a source', async () => {
    await act(async () => {
      await useDataSourcesStore.getState().fetchSources();
    });
    act(() => {
      useDataSourcesStore.getState().removeSource('1');
    });
    expect(useDataSourcesStore.getState().sources.length).toBe(3);
  });

  it('updates a source', async () => {
    await act(async () => {
      await useDataSourcesStore.getState().fetchSources();
    });
    act(() => {
      useDataSourcesStore.getState().updateSource('1', { status: 'error' });
    });
    expect(useDataSourcesStore.getState().sources.find((s) => s.id === '1')?.status).toBe('error');
  });
});
