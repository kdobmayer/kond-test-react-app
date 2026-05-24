export interface Metric {
  id: string;
  name: string;
  value: number;
  previousValue: number;
  unit: string;
  trend: 'up' | 'down' | 'flat';
}

export interface ChartDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface TimeSeriesPoint {
  timestamp: string;
  value: number;
}

export interface ReportRow {
  id: string;
  date: string;
  source: string;
  metric: string;
  value: number;
  status: 'success' | 'warning' | 'error';
}

export interface DataSource {
  id: string;
  name: string;
  type: 'rest' | 'graphql' | 'websocket';
  url: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSync: string;
  apiKey?: string;
}

export interface AlertRule {
  id: string;
  name: string;
  metric: string;
  condition: 'above' | 'below' | 'equals';
  threshold: number;
  enabled: boolean;
  lastTriggered?: string;
  notifyEmail: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';
  timezone: string;
  refreshInterval: number;
  emailNotifications: boolean;
  slackNotifications: boolean;
  defaultDateRange: number;
}

export interface DateRange {
  start: Date;
  end: Date;
}

export interface FilterState {
  search: string;
  status: string[];
  dateRange: DateRange | null;
  source: string[];
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export type SortDirection = 'asc' | 'desc';

export interface SortState {
  column: string;
  direction: SortDirection;
}

export interface WidgetConfig {
  id: string;
  label: string;
  section: 'metric' | 'chart';
}

export interface DashboardPreferences {
  visibleWidgets: string[];
  widgetOrder: string[];
  layout: 'grid' | 'list';
}
