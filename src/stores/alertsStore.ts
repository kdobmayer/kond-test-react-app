import { create } from 'zustand';
import type { AlertRule } from '../types';

interface AlertsState {
  rules: AlertRule[];
  loading: boolean;
  error: string | null;
  setRules: (rules: AlertRule[]) => void;
  addRule: (rule: AlertRule) => void;
  removeRule: (id: string) => void;
  updateRule: (id: string, updates: Partial<AlertRule>) => void;
  toggleRule: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchRules: () => Promise<void>;
}

const mockRules: AlertRule[] = [
  { id: '1', name: 'High Error Rate', metric: 'error_rate', condition: 'above', threshold: 5, enabled: true, lastTriggered: '2024-01-15T08:00:00Z', notifyEmail: 'ops@example.com' },
  { id: '2', name: 'Low Conversion', metric: 'conversion_rate', condition: 'below', threshold: 2, enabled: true, notifyEmail: 'marketing@example.com' },
  { id: '3', name: 'Revenue Target', metric: 'daily_revenue', condition: 'below', threshold: 5000, enabled: false, notifyEmail: 'finance@example.com' },
  { id: '4', name: 'Traffic Spike', metric: 'requests_per_second', condition: 'above', threshold: 10000, enabled: true, lastTriggered: '2024-01-14T22:30:00Z', notifyEmail: 'ops@example.com' },
];

export const useAlertsStore = create<AlertsState>((set) => ({
  rules: [],
  loading: false,
  error: null,
  setRules: (rules) => set({ rules }),
  addRule: (rule) => set((state) => ({ rules: [...state.rules, rule] })),
  removeRule: (id) => set((state) => ({ rules: state.rules.filter((r) => r.id !== id) })),
  updateRule: (id, updates) =>
    set((state) => ({
      rules: state.rules.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    })),
  toggleRule: (id) =>
    set((state) => ({
      rules: state.rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    })),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  fetchRules: async () => {
    set({ loading: true, error: null });
    await new Promise((r) => setTimeout(r, 200));
    set({ rules: mockRules, loading: false });
  },
}));
