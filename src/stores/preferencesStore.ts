import { create } from 'zustand';
import type { WidgetConfig, DashboardPreferences } from '../types';

export const WIDGET_REGISTRY: WidgetConfig[] = [
  { id: '1', label: 'Total Users', section: 'metric' },
  { id: '2', label: 'Revenue', section: 'metric' },
  { id: '3', label: 'Conversion Rate', section: 'metric' },
  { id: '4', label: 'Avg Session', section: 'metric' },
  { id: 'line-chart', label: 'Time Series', section: 'chart' },
  { id: 'bar-chart', label: 'Traffic by Source', section: 'chart' },
  { id: 'pie-chart', label: 'Device Distribution', section: 'chart' },
];

const ALL_IDS = WIDGET_REGISTRY.map((w) => w.id);
const ALL_ID_SET = new Set(ALL_IDS);

export const DEFAULTS: DashboardPreferences = {
  visibleWidgets: [...ALL_IDS],
  widgetOrder: [...ALL_IDS],
  layout: 'grid',
};

const STORAGE_KEY = 'dashboard-preferences';

function cloneDefaults(): DashboardPreferences {
  return {
    visibleWidgets: [...DEFAULTS.visibleWidgets],
    widgetOrder: [...DEFAULTS.widgetOrder],
    layout: DEFAULTS.layout,
  };
}

function sanitizeVisibleWidgets(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [...DEFAULTS.visibleWidgets];
  }

  const seen = new Set<string>();
  return value.filter((id): id is string => {
    if (typeof id !== 'string' || !ALL_ID_SET.has(id) || seen.has(id)) {
      return false;
    }

    seen.add(id);
    return true;
  });
}

function sanitizeWidgetOrder(value: unknown, fallback: readonly string[] = ALL_IDS): string[] {
  const source = Array.isArray(value) ? value : [];
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const id of source) {
    if (typeof id !== 'string' || !ALL_ID_SET.has(id) || seen.has(id)) {
      continue;
    }

    seen.add(id);
    normalized.push(id);
  }

  for (const id of fallback) {
    if (!seen.has(id)) {
      seen.add(id);
      normalized.push(id);
    }
  }

  for (const id of ALL_IDS) {
    if (!seen.has(id)) {
      seen.add(id);
      normalized.push(id);
    }
  }

  return normalized;
}

function loadFromStorage(): DashboardPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return cloneDefaults();
    }

    const parsed = JSON.parse(raw) as Partial<DashboardPreferences>;
    return {
      visibleWidgets: sanitizeVisibleWidgets(parsed.visibleWidgets),
      widgetOrder: sanitizeWidgetOrder(parsed.widgetOrder),
      layout: parsed.layout === 'list' || parsed.layout === 'grid' ? parsed.layout : DEFAULTS.layout,
    };
  } catch {
    return cloneDefaults();
  }
}

function persist(state: DashboardPreferences): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep UI state usable when storage is unavailable or quota-limited.
  }
}

interface PreferencesState extends DashboardPreferences {
  toggleWidget: (id: string) => void;
  reorderWidgets: (newOrder: string[]) => void;
  setLayout: (layout: 'grid' | 'list') => void;
  resetToDefaults: () => void;
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  ...loadFromStorage(),

  toggleWidget: (id) => {
    if (!ALL_ID_SET.has(id)) {
      return;
    }

    const { visibleWidgets } = get();
    const next = visibleWidgets.includes(id)
      ? visibleWidgets.filter((w) => w !== id)
      : [...visibleWidgets, id];
    set({ visibleWidgets: next });
    persist({ visibleWidgets: next, widgetOrder: get().widgetOrder, layout: get().layout });
  },

  reorderWidgets: (newOrder) => {
    const nextOrder = sanitizeWidgetOrder(newOrder, get().widgetOrder);
    set({ widgetOrder: nextOrder });
    persist({ visibleWidgets: get().visibleWidgets, widgetOrder: nextOrder, layout: get().layout });
  },

  setLayout: (layout) => {
    set({ layout });
    persist({ visibleWidgets: get().visibleWidgets, widgetOrder: get().widgetOrder, layout });
  },

  resetToDefaults: () => {
    const defaults = cloneDefaults();
    set(defaults);
    persist(defaults);
  },
}));
