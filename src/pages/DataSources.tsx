import { useEffect, useState } from 'react';
import { useDataSourcesStore } from '../stores/dataSourcesStore';
import type { DataSource } from '../types';

// INTENTIONAL ROUGH EDGE: Duplicated fetch/retry logic instead of using shared API client
async function fetchWithRetryDuplicated(url: string, retries = 3): Promise<Response> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (response.ok) return response;
      if (response.status >= 500 && attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }
      return response;
    } catch (err) {
      lastError = err as Error;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      }
    }
  }
  throw lastError ?? new Error('Fetch failed');
}

export default function DataSources() {
  const { sources, loading, fetchSources, addSource, removeSource, testConnection } = useDataSourcesStore();
  const [showForm, setShowForm] = useState(false);
  const [testing, setTesting] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<DataSource>>({
    name: '',
    type: 'rest',
    url: '',
  });

  useEffect(() => {
    fetchSources();
  }, [fetchSources]);

  const handleAdd = () => {
    if (!formData.name || !formData.url) return;
    addSource({
      id: Date.now().toString(),
      name: formData.name,
      type: formData.type || 'rest',
      url: formData.url,
      status: 'disconnected',
      lastSync: new Date().toISOString(),
    });
    setFormData({ name: '', type: 'rest', url: '' });
    setShowForm(false);
  };

  const handleTest = async (id: string) => {
    setTesting(id);
    // Uses duplicated fetch logic (intentional rough edge)
    try {
      await fetchWithRetryDuplicated('/api/datasources/test');
    } catch {
      // Fallback to store method
    }
    await testConnection(id);
    setTesting(null);
  };

  if (loading) return <div className="loading" role="status">Loading data sources...</div>;

  return (
    <div className="page datasources-page">
      <header className="page-header">
        <h2>Data Sources</h2>
        <button onClick={() => setShowForm(!showForm)} className="add-btn">
          {showForm ? 'Cancel' : '+ Add Source'}
        </button>
      </header>

      {showForm && (
        <div className="add-source-form" role="form" aria-label="Add data source">
          <div className="form-row">
            <label htmlFor="ds-name">Name</label>
            <input
              id="ds-name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Source name"
            />
          </div>
          <div className="form-row">
            <label htmlFor="ds-type">Type</label>
            <select
              id="ds-type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as DataSource['type'] })}
            >
              <option value="rest">REST API</option>
              <option value="graphql">GraphQL</option>
              <option value="websocket">WebSocket</option>
            </select>
          </div>
          <div className="form-row">
            <label htmlFor="ds-url">URL</label>
            <input
              id="ds-url"
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://api.example.com"
            />
          </div>
          <button onClick={handleAdd} className="submit-btn">Add Source</button>
        </div>
      )}

      <div className="sources-list">
        {sources.map((source) => (
          <div key={source.id} className="source-card" data-testid={`source-${source.id}`}>
            <div className="source-info">
              <h3>{source.name}</h3>
              <span className="source-type">{source.type}</span>
              <span className={`source-status status-${source.status}`}>{source.status}</span>
            </div>
            <div className="source-details">
              <span className="source-url">{source.url}</span>
              <span className="source-sync">Last sync: {new Date(source.lastSync).toLocaleString()}</span>
            </div>
            <div className="source-actions">
              <button
                onClick={() => handleTest(source.id)}
                disabled={testing === source.id}
                className="test-btn"
              >
                {testing === source.id ? 'Testing...' : 'Test Connection'}
              </button>
              <button onClick={() => removeSource(source.id)} className="remove-btn">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
