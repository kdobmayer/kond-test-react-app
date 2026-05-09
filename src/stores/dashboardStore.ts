import { create } from 'zustand';
import type { Metric, TimeSeriesPoint, ChartDataPoint } from '../types';

interface DashboardState {
  metrics: Metric[];
  timeSeriesData: TimeSeriesPoint[];
  categoryData: ChartDataPoint[];
  distributionData: ChartDataPoint[];
  loading: boolean;
  error: string | null;
  setMetrics: (metrics: Metric[]) => void;
  setTimeSeriesData: (data: TimeSeriesPoint[]) => void;
  setCategoryData: (data: ChartDataPoint[]) => void;
  setDistributionData: (data: ChartDataPoint[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  fetchDashboardData: () => Promise<void>;
}

const mockMetrics: Metric[] = [
  { id: '1', name: 'Total Users', value: 12453, previousValue: 11200, unit: '', trend: 'up' },
  { id: '2', name: 'Revenue', value: 84320, previousValue: 79100, unit: '$', trend: 'up' },
  { id: '3', name: 'Conversion Rate', value: 3.2, previousValue: 3.5, unit: '%', trend: 'down' },
  { id: '4', name: 'Avg Session', value: 4.7, previousValue: 4.3, unit: 'min', trend: 'up' },
];

const mockTimeSeries: TimeSeriesPoint[] = Array.from({ length: 30 }, (_, i) => ({
  timestamp: new Date(2024, 0, i + 1).toISOString(),
  value: Math.floor(Math.random() * 500) + 200,
}));

const mockCategories: ChartDataPoint[] = [
  { label: 'Organic', value: 4200, color: '#4f46e5' },
  { label: 'Paid', value: 3100, color: '#06b6d4' },
  { label: 'Social', value: 2800, color: '#10b981' },
  { label: 'Referral', value: 1900, color: '#f59e0b' },
  { label: 'Direct', value: 1400, color: '#ef4444' },
];

const mockDistribution: ChartDataPoint[] = [
  { label: 'Desktop', value: 55, color: '#4f46e5' },
  { label: 'Mobile', value: 35, color: '#06b6d4' },
  { label: 'Tablet', value: 10, color: '#10b981' },
];

export const useDashboardStore = create<DashboardState>((set) => ({
  metrics: [],
  timeSeriesData: [],
  categoryData: [],
  distributionData: [],
  loading: false,
  error: null,
  setMetrics: (metrics) => set({ metrics }),
  setTimeSeriesData: (data) => set({ timeSeriesData: data }),
  setCategoryData: (data) => set({ categoryData: data }),
  setDistributionData: (data) => set({ distributionData: data }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  fetchDashboardData: async () => {
    set({ loading: true, error: null });
    try {
      // Simulate API call
      await new Promise((r) => setTimeout(r, 300));
      set({
        metrics: mockMetrics,
        timeSeriesData: mockTimeSeries,
        categoryData: mockCategories,
        distributionData: mockDistribution,
        loading: false,
      });
    } catch (err) {
      set({ error: (err as Error).message, loading: false });
    }
  },
}));
