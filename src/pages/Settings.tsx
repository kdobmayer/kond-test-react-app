import { useEffect } from 'react';
import { useSettingsStore } from '../stores/settingsStore';

export default function Settings() {
  const { preferences, saving, saved, setPreference, savePreferences, loadPreferences } = useSettingsStore();

  useEffect(() => {
    loadPreferences();
  }, [loadPreferences]);

  return (
    <div className="page settings-page">
      <header className="page-header">
        <h2>Settings</h2>
        <button onClick={savePreferences} disabled={saving} className="save-btn">
          {saving ? 'Saving...' : saved ? '✓ Saved' : 'Save Changes'}
        </button>
      </header>

      <section className="settings-section">
        <h3>Appearance</h3>
        <div className="setting-row">
          <label htmlFor="theme">Theme</label>
          <select
            id="theme"
            value={preferences.theme}
            onChange={(e) => setPreference('theme', e.target.value as 'light' | 'dark' | 'system')}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>
      </section>

      <section className="settings-section">
        <h3>Date & Time</h3>
        <div className="setting-row">
          <label htmlFor="dateFormat">Date Format</label>
          <select id="dateFormat" value={preferences.dateFormat} onChange={(e) => setPreference('dateFormat', e.target.value as 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD')}>
            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          </select>
        </div>
        <div className="setting-row">
          <label htmlFor="timezone">Timezone</label>
          <select id="timezone" value={preferences.timezone} onChange={(e) => setPreference('timezone', e.target.value)}>
            <option value="UTC">UTC</option>
            <option value="America/New_York">Eastern</option>
            <option value="America/Los_Angeles">Pacific</option>
            <option value="Europe/London">London</option>
            <option value="Europe/Berlin">Berlin</option>
          </select>
        </div>
      </section>

      <section className="settings-section">
        <h3>Data</h3>
        <div className="setting-row">
          <label htmlFor="refreshInterval">Auto-refresh interval (seconds)</label>
          <input
            id="refreshInterval"
            type="number"
            min={5}
            max={300}
            value={preferences.refreshInterval}
            onChange={(e) => setPreference('refreshInterval', Number(e.target.value))}
          />
        </div>
        <div className="setting-row">
          <label htmlFor="defaultDateRange">Default date range (days)</label>
          <input
            id="defaultDateRange"
            type="number"
            min={1}
            max={365}
            value={preferences.defaultDateRange}
            onChange={(e) => setPreference('defaultDateRange', Number(e.target.value))}
          />
        </div>
      </section>

      <section className="settings-section">
        <h3>Notifications</h3>
        <div className="setting-row">
          <label htmlFor="emailNotifications">Email notifications</label>
          <input
            id="emailNotifications"
            type="checkbox"
            checked={preferences.emailNotifications}
            onChange={(e) => setPreference('emailNotifications', e.target.checked)}
          />
        </div>
        <div className="setting-row">
          <label htmlFor="slackNotifications">Slack notifications</label>
          <input
            id="slackNotifications"
            type="checkbox"
            checked={preferences.slackNotifications}
            onChange={(e) => setPreference('slackNotifications', e.target.checked)}
          />
        </div>
      </section>
    </div>
  );
}
