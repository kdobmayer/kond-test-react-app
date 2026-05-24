import { useEffect, useRef, useState } from 'react';
import { useDashboardStore } from '../stores/dashboardStore';
import { usePreferencesStore } from '../stores/preferencesStore';
import MetricCard from '../components/MetricCard';
import LineChart from '../components/LineChart';
import BarChart from '../components/BarChart';
import PieChart from '../components/PieChart';
import DashboardCustomizer from '../components/DashboardCustomizer';

const CHART_WIDGET_IDS = new Set(['line-chart', 'bar-chart', 'pie-chart']);

export default function Dashboard() {
  const { metrics, timeSeriesData, categoryData, distributionData, loading, error, fetchDashboardData } =
    useDashboardStore();
  const { visibleWidgets, widgetOrder, reorderWidgets } = usePreferencesStore();
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const draggedIdRef = useRef<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading) return <div className="loading" role="status">Loading dashboard...</div>;
  if (error) return <div className="error" role="alert">Error: {error}</div>;

  const visibleWidgetSet = new Set(visibleWidgets);
  const metricsById = new Map(metrics.map((metric) => [metric.id, metric]));
  const orderedVisible = widgetOrder.filter((id) => {
    if (!visibleWidgetSet.has(id)) {
      return false;
    }

    return metricsById.has(id) || CHART_WIDGET_IDS.has(id);
  });

  function handleDrop(targetId: string) {
    const sourceId = draggedIdRef.current;
    draggedIdRef.current = null;
    if (!sourceId || sourceId === targetId) return;
    const newOrder = [...widgetOrder];
    const sourceIdx = newOrder.indexOf(sourceId);
    const targetIdx = newOrder.indexOf(targetId);
    if (sourceIdx === -1 || targetIdx === -1) return;
    newOrder.splice(sourceIdx, 1);
    newOrder.splice(targetIdx, 0, sourceId);
    reorderWidgets(newOrder);
  }

  function renderWidgetContent(id: string) {
    const metric = metricsById.get(id);
    if (metric) return <MetricCard metric={metric} />;
    if (id === 'line-chart') {
      return (
        <div className="chart-card">
          <LineChart data={timeSeriesData} title="Traffic Over Time" width={550} height={280} />
        </div>
      );
    }
    if (id === 'bar-chart') {
      return (
        <div className="chart-card">
          <BarChart data={categoryData} title="Traffic Sources" width={400} height={280} />
        </div>
      );
    }
    if (id === 'pie-chart') {
      return (
        <div className="chart-card">
          <PieChart data={distributionData} title="Device Distribution" size={240} />
        </div>
      );
    }
    return null;
  }

  return (
    <div className="page dashboard-page">
      <header className="page-header">
        <h2>Dashboard</h2>
        <span className="last-updated">Last updated: {new Date().toLocaleTimeString()}</span>
        <button type="button" onClick={() => setIsCustomizerOpen(true)}>Customize</button>
      </header>

      {isCustomizerOpen && <DashboardCustomizer onClose={() => setIsCustomizerOpen(false)} />}

      <div className="widgets-grid">
        {orderedVisible.map((id) => (
          <div
            key={id}
            data-widget-id={id}
            draggable
            onDragStart={() => { draggedIdRef.current = id; }}
            onDragEnd={() => { draggedIdRef.current = null; }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(id)}
          >
            {renderWidgetContent(id)}
          </div>
        ))}
      </div>
    </div>
  );
}
