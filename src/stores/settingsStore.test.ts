import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';
import { useSettingsStore } from '../stores/settingsStore';

describe('settingsStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.setState({
      preferences: {
        theme: 'system',
        dateFormat: 'YYYY-MM-DD',
        timezone: 'UTC',
        refreshInterval: 30,
        emailNotifications: true,
        slackNotifications: false,
        defaultDateRange: 7,
      },
      saving: false,
      saved: false,
    });
  });

  it('sets individual preference', () => {
    act(() => {
      useSettingsStore.getState().setPreference('theme', 'dark');
    });
    expect(useSettingsStore.getState().preferences.theme).toBe('dark');
  });

  it('marks as unsaved on change', () => {
    act(() => {
      useSettingsStore.setState({ saved: true });
      useSettingsStore.getState().setPreference('theme', 'light');
    });
    expect(useSettingsStore.getState().saved).toBe(false);
  });

  it('saves to localStorage', async () => {
    act(() => {
      useSettingsStore.getState().setPreference('timezone', 'America/New_York');
    });
    await act(async () => {
      await useSettingsStore.getState().savePreferences();
    });
    const stored = JSON.parse(localStorage.getItem('preferences')!);
    expect(stored.timezone).toBe('America/New_York');
    expect(useSettingsStore.getState().saved).toBe(true);
  });

  it('loads from localStorage', async () => {
    localStorage.setItem('preferences', JSON.stringify({ ...useSettingsStore.getState().preferences, theme: 'dark' }));
    await act(async () => {
      await useSettingsStore.getState().loadPreferences();
    });
    expect(useSettingsStore.getState().preferences.theme).toBe('dark');
  });
});
