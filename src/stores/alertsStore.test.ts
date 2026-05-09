import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { useAlertsStore } from '../stores/alertsStore';

describe('alertsStore', () => {
  beforeEach(() => {
    useAlertsStore.setState({ rules: [], loading: false, error: null });
  });

  it('fetches rules', async () => {
    await act(async () => {
      await useAlertsStore.getState().fetchRules();
    });
    expect(useAlertsStore.getState().rules.length).toBe(4);
  });

  it('adds a rule', () => {
    act(() => {
      useAlertsStore.getState().addRule({
        id: 'new',
        name: 'New Rule',
        metric: 'cpu_usage',
        condition: 'above',
        threshold: 90,
        enabled: true,
        notifyEmail: 'test@example.com',
      });
    });
    expect(useAlertsStore.getState().rules.length).toBe(1);
  });

  it('toggles a rule', async () => {
    await act(async () => {
      await useAlertsStore.getState().fetchRules();
    });
    const initialEnabled = useAlertsStore.getState().rules[0].enabled;
    act(() => {
      useAlertsStore.getState().toggleRule('1');
    });
    expect(useAlertsStore.getState().rules[0].enabled).toBe(!initialEnabled);
  });

  it('removes a rule', async () => {
    await act(async () => {
      await useAlertsStore.getState().fetchRules();
    });
    act(() => {
      useAlertsStore.getState().removeRule('1');
    });
    expect(useAlertsStore.getState().rules.length).toBe(3);
  });
});
