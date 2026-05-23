import { useEffect, useState } from 'react';
import { useAlertsStore } from '../stores/alertsStore';
import ErrorBoundary from '../components/ErrorBoundary';
import type { AlertRule } from '../types';

// INTENTIONAL ROUGH EDGE: Duplicated fetch/retry logic (same as DataSources, not using shared client)
async function fetchWithRetryDuplicated(url: string, options: RequestInit = {}, retries = 3): Promise<Response> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { ...options, signal: AbortSignal.timeout(5000) });
      if (res.ok || res.status < 500 || attempt === retries) return res;
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  }
  throw new Error('Fetch failed');
}

// Alert Rule Editor component — INTENTIONALLY has ZERO tests
function AlertRuleEditor({
  rule,
  onSave,
  onCancel,
}: {
  rule?: AlertRule;
  onSave: (rule: Omit<AlertRule, 'id'>) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(rule?.name || '');
  const [metric, setMetric] = useState(rule?.metric || '');
  const [condition, setCondition] = useState<AlertRule['condition']>(rule?.condition || 'above');
  const [threshold, setThreshold] = useState(rule?.threshold || 0);
  const [notifyEmail, setNotifyEmail] = useState(rule?.notifyEmail || '');
  const [enabled, setEnabled] = useState(rule?.enabled ?? true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !metric || !notifyEmail) return;
    onSave({ name, metric, condition, threshold, enabled, notifyEmail });
  };

  const metricOptions = [
    'error_rate',
    'conversion_rate',
    'daily_revenue',
    'requests_per_second',
    'response_time_p95',
    'cpu_usage',
    'memory_usage',
  ];

  return (
    <form onSubmit={handleSubmit} className="alert-rule-form" aria-label="Alert rule editor">
      <div className="form-row">
        <label htmlFor="alert-name">Rule Name</label>
        <input id="alert-name" type="text" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div className="form-row">
        <label htmlFor="alert-metric">Metric</label>
        <select id="alert-metric" value={metric} onChange={(e) => setMetric(e.target.value)} required>
          <option value="">Select metric...</option>
          {metricOptions.map((m) => (
            <option key={m} value={m}>{m.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>
      <div className="form-row">
        <label htmlFor="alert-condition">Condition</label>
        <select id="alert-condition" value={condition} onChange={(e) => setCondition(e.target.value as AlertRule['condition'])}>
          <option value="above">Above</option>
          <option value="below">Below</option>
          <option value="equals">Equals</option>
        </select>
      </div>
      <div className="form-row">
        <label htmlFor="alert-threshold">Threshold</label>
        <input id="alert-threshold" type="number" value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} />
      </div>
      <div className="form-row">
        <label htmlFor="alert-email">Notify Email</label>
        <input id="alert-email" type="email" value={notifyEmail} onChange={(e) => setNotifyEmail(e.target.value)} required />
      </div>
      <div className="form-row">
        <label htmlFor="alert-enabled">Enabled</label>
        <input id="alert-enabled" type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
      </div>
      <div className="form-actions">
        <button type="submit" className="save-btn">Save Rule</button>
        <button type="button" onClick={onCancel} className="cancel-btn">Cancel</button>
      </div>
    </form>
  );
}

export default function Alerts() {
  const { rules, loading, fetchRules, addRule, removeRule, toggleRule, updateRule } = useAlertsStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  useEffect(() => {
    fetchRules();
    // Duplicated fetch call (intentional rough edge — not using shared client)
    fetchWithRetryDuplicated('/api/alerts/status').catch(() => {});
  }, [fetchRules]);

  const handleSaveNew = (data: Omit<AlertRule, 'id'>) => {
    addRule({ ...data, id: Date.now().toString() });
    setShowNew(false);
  };

  const handleSaveEdit = (data: Omit<AlertRule, 'id'>) => {
    if (editingId) {
      updateRule(editingId, data);
      setEditingId(null);
    }
  };

  if (loading) return <div className="loading" role="status">Loading alerts...</div>;

  return (
    <ErrorBoundary>
    <div className="page alerts-page">
      <header className="page-header">
        <h2>Alert Rules</h2>
        <button onClick={() => setShowNew(!showNew)} className="add-btn">
          {showNew ? 'Cancel' : '+ New Rule'}
        </button>
      </header>

      {showNew && <AlertRuleEditor onSave={handleSaveNew} onCancel={() => setShowNew(false)} />}

      <div className="alerts-list">
        {rules.map((rule) => (
          <div key={rule.id} className="alert-card" data-testid={`alert-${rule.id}`}>
            {editingId === rule.id ? (
              <AlertRuleEditor rule={rule} onSave={handleSaveEdit} onCancel={() => setEditingId(null)} />
            ) : (
              <>
                <div className="alert-info">
                  <h3>{rule.name}</h3>
                  <span className={`alert-status ${rule.enabled ? 'enabled' : 'disabled'}`}>
                    {rule.enabled ? 'Active' : 'Disabled'}
                  </span>
                </div>
                <div className="alert-condition">
                  <code>{rule.metric}</code> {rule.condition} <strong>{rule.threshold}</strong>
                </div>
                <div className="alert-meta">
                  <span>Notify: {rule.notifyEmail}</span>
                  {rule.lastTriggered && (
                    <span>Last triggered: {new Date(rule.lastTriggered).toLocaleString()}</span>
                  )}
                </div>
                <div className="alert-actions">
                  <button onClick={() => toggleRule(rule.id)} className="toggle-btn">
                    {rule.enabled ? 'Disable' : 'Enable'}
                  </button>
                  <button onClick={() => setEditingId(rule.id)} className="edit-btn">Edit</button>
                  <button onClick={() => removeRule(rule.id)} className="remove-btn">Delete</button>
                </div>
              </>
            )}
          </div>
        ))}
        {rules.length === 0 && <p className="empty-state">No alert rules configured.</p>}
      </div>
    </div>
    </ErrorBoundary>
  );
}
