import { create } from 'zustand';
import type { UserPreferences } from '../types';

interface SettingsState {
  preferences: UserPreferences;
  saving: boolean;
  saved: boolean;
  setPreference: <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => void;
  savePreferences: () => Promise<void>;
  loadPreferences: () => Promise<void>;
}

const defaultPreferences: UserPreferences = {
  theme: 'system',
  dateFormat: 'YYYY-MM-DD',
  timezone: 'UTC',
  refreshInterval: 30,
  emailNotifications: true,
  slackNotifications: false,
  defaultDateRange: 7,
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  preferences: defaultPreferences,
  saving: false,
  saved: false,
  setPreference: (key, value) => {
    set((state) => ({
      preferences: { ...state.preferences, [key]: value },
      saved: false,
    }));
  },
  savePreferences: async () => {
    set({ saving: true });
    await new Promise((r) => setTimeout(r, 500));
    localStorage.setItem('preferences', JSON.stringify(get().preferences));
    set({ saving: false, saved: true });
  },
  loadPreferences: async () => {
    const stored = localStorage.getItem('preferences');
    if (stored) {
      set({ preferences: JSON.parse(stored) });
    }
  },
}));
