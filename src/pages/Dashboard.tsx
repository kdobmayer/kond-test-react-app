import { useEffect } from 'react';
import { useDashboardStore } from '../stores/dashboardStore';
import MetricCard from '../components/MetricCard';
import LineChart from '../components/LineChart';
import BarChart from '../components/BarChart';
import PieChart from '../components/PieChart';

export default function Dashboard() {
  const { metrics, timeSeriesData, categoryData, distributionData, loading, error, fetchDashboardData } =
    useDashboardStore();

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) return <div className="loading" role="status">Loading dashboard...</div>;
  if (error) return <div className="error" role="alert">Error: {error}</div>;

  return (
    <div className="page dashboard-page">
      <header className="page-header">
        <h2>Dashboard</h2>
        <span className="last-updated">Last updated: {new Date().toLocaleTimeString()}</span>
      </header>

      <section className="metrics-grid" aria-label="Key metrics">
        {metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </section>

      <section className="charts-grid">
        <div className="chart-card">
          <LineChart data={timeSeriesData} title="Traffic Over Time" width={550} height={280} />
        </div>
        <div className="chart-card">
          <BarChart data={categoryData} title="Traffic Sources" width={400} height={280} />
        </div>
        <div className="chart-card">
          <PieChart data={distributionData} title="Device Distribution" size={240} />
        </div>
      </section>
    </div>
  );
}
