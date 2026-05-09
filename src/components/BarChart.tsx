import type { ChartDataPoint } from '../types';

interface BarChartProps {
  data: ChartDataPoint[];
  width?: number;
  height?: number;
  title?: string;
}

export default function BarChart({ data, width = 400, height = 250, title }: BarChartProps) {
  if (data.length === 0) return <div className="chart-empty">No data</div>;

  const maxValue = Math.max(...data.map((d) => d.value));
  const barWidth = (width - 60) / data.length - 8;
  const chartHeight = height - 60;

  return (
    <div className="chart-container">
      {title && <h3 className="chart-title">{title}</h3>}
      <svg width={width} height={height} role="img" aria-label={title || 'Bar chart'}>
        {/* Y-axis */}
        <line x1={50} y1={10} x2={50} y2={chartHeight + 10} stroke="#e5e7eb" strokeWidth={1} />
        {/* X-axis */}
        <line x1={50} y1={chartHeight + 10} x2={width - 10} y2={chartHeight + 10} stroke="#e5e7eb" strokeWidth={1} />

        {/* Bars */}
        {data.map((point, i) => {
          const barHeight = (point.value / maxValue) * chartHeight;
          const x = 58 + i * (barWidth + 8);
          const y = chartHeight + 10 - barHeight;
          return (
            <g key={point.label}>
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                fill={point.color || '#4f46e5'}
                rx={2}
              />
              <text
                x={x + barWidth / 2}
                y={chartHeight + 28}
                textAnchor="middle"
                fontSize={10}
                fill="#6b7280"
              >
                {point.label}
              </text>
              <text
                x={x + barWidth / 2}
                y={y - 5}
                textAnchor="middle"
                fontSize={10}
                fill="#374151"
              >
                {point.value}
              </text>
            </g>
          );
        })}

        {/* Y-axis labels */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct) => (
          <text
            key={pct}
            x={45}
            y={chartHeight + 10 - pct * chartHeight + 4}
            textAnchor="end"
            fontSize={9}
            fill="#9ca3af"
          >
            {Math.round(maxValue * pct)}
          </text>
        ))}
      </svg>
    </div>
  );
}
