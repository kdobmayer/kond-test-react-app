import type { Metric } from '../types';

interface MetricCardProps {
  metric: Metric;
}

export default function MetricCard({ metric }: MetricCardProps) {
  const change = metric.value - metric.previousValue;
  const changePercent = ((change / metric.previousValue) * 100).toFixed(1);
  const isPositive = change >= 0;

  return (
    <div className="metric-card" data-testid={`metric-card-${metric.id}`}>
      <div className="metric-header">
        <span className="metric-name">{metric.name}</span>
        <span className={`metric-trend ${metric.trend}`}>
          {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}
        </span>
      </div>
      <div className="metric-value">
        {metric.unit === '$' && '$'}
        {metric.value.toLocaleString()}
        {metric.unit && metric.unit !== '$' && ` ${metric.unit}`}
      </div>
      <div className={`metric-change ${isPositive ? 'positive' : 'negative'}`}>
        {isPositive ? '+' : ''}{changePercent}% vs previous
      </div>
    </div>
  );
}
