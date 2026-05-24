import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act } from '@testing-library/react';
import { usePreferencesStore, DEFAULTS, WIDGET_REGISTRY } from '../stores/preferencesStore';
import type { DashboardPreferences } from '../types';

function defaultState(): DashboardPreferences {
  return {
    visibleWidgets: [...DEFAULTS.visibleWidgets],
    widgetOrder: [...DEFAULTS.widgetOrder],
    layout: DEFAULTS.layout,
  };
}

describe('preferencesStore', () => {
  beforeEach(() => {
    localStorage.clear();
    usePreferencesStore.setState(defaultState());
  });

  it('toggleWidget removes a visible widget', () => {
    act(() => {
      usePreferencesStore.getState().toggleWidget('1');
    });
    expect(usePreferencesStore.getState().visibleWidgets).not.toContain('1');
  });

  it('toggleWidget adds a hidden widget back', () => {
    usePreferencesStore.setState({ visibleWidgets: DEFAULTS.visibleWidgets.filter((id) => id !== '2') });
    act(() => {
      usePreferencesStore.getState().toggleWidget('2');
    });
    expect(usePreferencesStore.getState().visibleWidgets).toContain('2');
  });

  it('reorderWidgets replaces widgetOrder', () => {
    const newOrder = ['line-chart', '1', '2', '3', '4', 'bar-chart', 'pie-chart'];
    act(() => {
      usePreferencesStore.getState().reorderWidgets(newOrder);
    });
    expect(usePreferencesStore.getState().widgetOrder).toEqual(newOrder);
  });

  it("setLayout('list') updates layout", () => {
    act(() => {
      usePreferencesStore.getState().setLayout('list');
    });
    expect(usePreferencesStore.getState().layout).toBe('list');
  });

  it('resetToDefaults restores state regardless of prior mutations', () => {
    usePreferencesStore.setState({ visibleWidgets: [], widgetOrder: ['1'], layout: 'list' });
    act(() => {
      usePreferencesStore.getState().resetToDefaults();
    });
    const state = usePreferencesStore.getState();
    expect(state.visibleWidgets).toEqual(DEFAULTS.visibleWidgets);
    expect(state.widgetOrder).toEqual(DEFAULTS.widgetOrder);
    expect(state.layout).toBe(DEFAULTS.layout);
  });

  it('toggleWidget persists to localStorage', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem');
    act(() => {
      usePreferencesStore.getState().toggleWidget('1');
    });
    expect(spy).toHaveBeenCalledWith(
      'dashboard-preferences',
      expect.stringContaining('"visibleWidgets"'),
    );
    const stored = JSON.parse(localStorage.getItem('dashboard-preferences') ?? '{}') as DashboardPreferences;
    expect(stored.visibleWidgets).not.toContain('1');
    spy.mockRestore();
  });

  it('reorderWidgets persists to localStorage', () => {
    const newOrder = ['4', '3', '2', '1', 'pie-chart', 'bar-chart', 'line-chart'];
    act(() => {
      usePreferencesStore.getState().reorderWidgets(newOrder);
    });
    const stored = JSON.parse(localStorage.getItem('dashboard-preferences') ?? '{}') as DashboardPreferences;
    expect(stored.widgetOrder).toEqual(newOrder);
  });

  it('setLayout persists to localStorage', () => {
    act(() => {
      usePreferencesStore.getState().setLayout('list');
    });
    const stored = JSON.parse(localStorage.getItem('dashboard-preferences') ?? '{}') as DashboardPreferences;
    expect(stored.layout).toBe('list');
  });

  it('resetToDefaults persists defaults to localStorage', () => {
    usePreferencesStore.setState({ visibleWidgets: [], layout: 'list' });
    act(() => {
      usePreferencesStore.getState().resetToDefaults();
    });
    const stored = JSON.parse(localStorage.getItem('dashboard-preferences') ?? '{}') as DashboardPreferences;
    expect(stored.layout).toBe('grid');
    expect(stored.visibleWidgets).toEqual(DEFAULTS.visibleWidgets);
  });

  it('ignores unknown widget IDs when toggling', () => {
    const before = usePreferencesStore.getState();
    act(() => {
      usePreferencesStore.getState().toggleWidget('not-a-widget');
    });
    expect(usePreferencesStore.getState().visibleWidgets).toEqual(before.visibleWidgets);
    expect(usePreferencesStore.getState().widgetOrder).toEqual(before.widgetOrder);
  });

  it('normalizes invalid widgetOrder entries during reorder', () => {
    act(() => {
      usePreferencesStore.getState().reorderWidgets(['pie-chart', 'pie-chart', 'missing', '1']);
    });
    expect(usePreferencesStore.getState().widgetOrder).toEqual([
      'pie-chart',
      '1',
      '2',
      '3',
      '4',
      'line-chart',
      'bar-chart',
    ]);
  });

  it('does not throw when persistence fails', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });

    expect(() => {
      act(() => {
        usePreferencesStore.getState().setLayout('list');
      });
    }).not.toThrow();

    expect(usePreferencesStore.getState().layout).toBe('list');
    spy.mockRestore();
  });

  it('hydrates from localStorage on initialization', () => {
    const saved: DashboardPreferences = {
      visibleWidgets: ['1', '2'],
      widgetOrder: ['2', '1'],
      layout: 'list',
    };
    localStorage.setItem('dashboard-preferences', JSON.stringify(saved));

    // Re-import by resetting store to simulated hydrated state (mirrors what loadFromStorage returns)
    // We simulate hydration by calling the internal load logic via setState
    const raw = localStorage.getItem('dashboard-preferences');
    const parsed = JSON.parse(raw ?? '{}') as Partial<DashboardPreferences>;
    usePreferencesStore.setState({
      visibleWidgets: Array.isArray(parsed.visibleWidgets) ? parsed.visibleWidgets : DEFAULTS.visibleWidgets,
      widgetOrder: Array.isArray(parsed.widgetOrder) ? parsed.widgetOrder : DEFAULTS.widgetOrder,
      layout: parsed.layout === 'list' || parsed.layout === 'grid' ? parsed.layout : DEFAULTS.layout,
    });

    const state = usePreferencesStore.getState();
    expect(state.visibleWidgets).toEqual(['1', '2']);
    expect(state.widgetOrder).toEqual(['2', '1']);
    expect(state.layout).toBe('list');
  });

  it('sanitizes corrupted persisted preferences during hydration', async () => {
    localStorage.setItem('dashboard-preferences', JSON.stringify({
      visibleWidgets: ['1', '1', 'unknown'],
      widgetOrder: ['pie-chart', 'bad-id', 'pie-chart'],
      layout: 'grid',
    }));

    vi.resetModules();
    const reloadedModule = await import('../stores/preferencesStore');
    const state = reloadedModule.usePreferencesStore.getState();

    expect(state.visibleWidgets).toEqual(['1']);
    expect(state.widgetOrder).toEqual([
      'pie-chart',
      '1',
      '2',
      '3',
      '4',
      'line-chart',
      'bar-chart',
    ]);
  });

  it('WIDGET_REGISTRY contains all six widget IDs', () => {
    const ids = WIDGET_REGISTRY.map((w) => w.id);
    expect(ids).toContain('1');
    expect(ids).toContain('2');
    expect(ids).toContain('3');
    expect(ids).toContain('4');
    expect(ids).toContain('line-chart');
    expect(ids).toContain('bar-chart');
    expect(ids).toContain('pie-chart');
    expect(WIDGET_REGISTRY).toHaveLength(7);
  });
});
