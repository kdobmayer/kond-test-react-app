import { useEffect, useState } from 'react';
import { useDashboardStore } from '../stores/dashboardStore';
import { usePreferencesStore } from '../stores/preferencesStore';
import MetricCard from '../components/MetricCard';
import LineChart from '../components/LineChart';
import BarChart from '../components/BarChart';
import PieChart from '../components/PieChart';
import DashboardCustomizer from '../components/DashboardCustomizer';

export default function Dashboard() {
  const { metrics, timeSeriesData, categoryData, distributionData, loading, error, fetchDashboardData } =
    useDashboardStore();
  const { visibleWidgets, widgetOrder } = usePreferencesStore();
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) return <div className="loading" role="status">Loading dashboard...</div>;
  if (error) return <div className="error" role="alert">Error: {error}</div>;

  const visibleWidgetSet = new Set(visibleWidgets);
  const metricsById = new Map(metrics.map((metric) => [metric.id, metric]));
  const visibleMetricIds = widgetOrder.filter((id) => visibleWidgetSet.has(id) && metricsById.has(id));
  const visibleChartIds = widgetOrder.filter((id) =>
    visibleWidgetSet.has(id) && ['line-chart', 'bar-chart', 'pie-chart'].includes(id)
  );

  return (
    <div className="page dashboard-page">
      <header className="page-header">
        <h2>Dashboard</h2>
        <span className="last-updated">Last updated: {new Date().toLocaleTimeString()}</span>
        <button type="button" onClick={() => setIsCustomizerOpen(true)}>Customize</button>
      </header>

      {isCustomizerOpen && <DashboardCustomizer onClose={() => setIsCustomizerOpen(false)} />}

      <section className="metrics-grid" aria-label="Key metrics">
        {visibleMetricIds.map((id) => (
          <MetricCard key={id} metric={metricsById.get(id)!} />
        ))}
      </section>

      <section className="charts-grid">
        {visibleChartIds.map((id) => {
          if (id === 'line-chart') {
            return (
              <div key={id} className="chart-card">
                <LineChart data={timeSeriesData} title="Traffic Over Time" width={550} height={280} />
              </div>
            );
          }

          if (id === 'bar-chart') {
            return (
              <div key={id} className="chart-card">
                <BarChart data={categoryData} title="Traffic Sources" width={400} height={280} />
              </div>
            );
          }

          return (
            <div key={id} className="chart-card">
              <PieChart data={distributionData} title="Device Distribution" size={240} />
            </div>
          );
        })}
      </section>
    </div>
  );
}
