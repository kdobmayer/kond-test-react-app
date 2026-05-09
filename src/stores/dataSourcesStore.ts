import { create } from 'zustand';
import type { DataSource } from '../types';

interface DataSourcesState {
  sources: DataSource[];
  loading: boolean;
  error: string | null;
  setSources: (sources: DataSource[]) => void;
  addSource: (source: DataSource) => void;
  removeSource: (id: string) => void;
  updateSource: (id: string, updates: Partial<DataSource>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchSources: () => Promise<void>;
  testConnection: (id: string) => Promise<boolean>;
}

const mockSources: DataSource[] = [
  { id: '1', name: 'Google Analytics', type: 'rest', url: 'https://analytics.googleapis.com/v4', status: 'connected', lastSync: '2024-01-15T10:30:00Z' },
  { id: '2', name: 'Stripe API', type: 'rest', url: 'https://api.stripe.com/v1', status: 'connected', lastSync: '2024-01-15T09:00:00Z' },
  { id: '3', name: 'Internal GraphQL', type: 'graphql', url: 'https://api.internal.com/graphql', status: 'error', lastSync: '2024-01-14T18:00:00Z' },
  { id: '4', name: 'Live Events', type: 'websocket', url: 'wss://events.internal.com/ws', status: 'disconnected', lastSync: '2024-01-13T12:00:00Z' },
];

export const useDataSourcesStore = create<DataSourcesState>((set, get) => ({
  sources: [],
  loading: false,
  error: null,
  setSources: (sources) => set({ sources }),
  addSource: (source) => set((state) => ({ sources: [...state.sources, source] })),
  removeSource: (id) => set((state) => ({ sources: state.sources.filter((s) => s.id !== id) })),
  updateSource: (id, updates) =>
    set((state) => ({
      sources: state.sources.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  fetchSources: async () => {
    set({ loading: true, error: null });
    await new Promise((r) => setTimeout(r, 300));
    set({ sources: mockSources, loading: false });
  },
  testConnection: async (id) => {
    const source = get().sources.find((s) => s.id === id);
    if (!source) return false;
    await new Promise((r) => setTimeout(r, 1000));
    const success = Math.random() > 0.3;
    get().updateSource(id, { status: success ? 'connected' : 'error' });
    return success;
  },
}));
