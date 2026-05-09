import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Settings from '../pages/Settings';
import { useSettingsStore } from '../stores/settingsStore';

describe('Settings page', () => {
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

  it('renders settings form', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>);
    expect(screen.getByLabelText('Theme')).toBeInTheDocument();
    expect(screen.getByLabelText('Date Format')).toBeInTheDocument();
    expect(screen.getByLabelText('Timezone')).toBeInTheDocument();
  });

  it('changes theme preference', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Theme'), { target: { value: 'dark' } });
    expect(useSettingsStore.getState().preferences.theme).toBe('dark');
  });

  it('saves preferences', async () => {
    render(<MemoryRouter><Settings /></MemoryRouter>);
    fireEvent.click(screen.getByText('Save Changes'));
    await waitFor(() => {
      expect(screen.getByText('✓ Saved')).toBeInTheDocument();
    });
  });

  it('toggles notifications', () => {
    render(<MemoryRouter><Settings /></MemoryRouter>);
    fireEvent.click(screen.getByLabelText('Slack notifications'));
    expect(useSettingsStore.getState().preferences.slackNotifications).toBe(true);
  });
});
