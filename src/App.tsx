import { Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import DataSources from './pages/DataSources';
import Alerts from './pages/Alerts';
import { LoadingSpinner } from './components';
import { useLoadingStore } from './stores/loadingStore';

export default function App() {
  const { isLoading } = useLoadingStore();
  return (
    <div className="app-layout">
      {isLoading && <LoadingSpinner />}
      <nav className="sidebar">
        <h1 className="logo">Analytics</h1>
        <ul>
          <li><NavLink to="/">Dashboard</NavLink></li>
          <li><NavLink to="/reports">Reports</NavLink></li>
          <li><NavLink to="/data-sources">Data Sources</NavLink></li>
          <li><NavLink to="/alerts">Alerts</NavLink></li>
          <li><NavLink to="/settings">Settings</NavLink></li>
        </ul>
      </nav>
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/data-sources" element={<DataSources />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}
