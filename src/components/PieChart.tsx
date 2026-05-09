import type { ChartDataPoint } from '../types';

interface PieChartProps {
  data: ChartDataPoint[];
  size?: number;
  title?: string;
}

export default function PieChart({ data, size = 220, title }: PieChartProps) {
  if (data.length === 0) return <div className="chart-empty">No data</div>;

  const total = data.reduce((sum, d) => sum + d.value, 0);
  const center = size / 2;
  const radius = size / 2 - 20;

  let currentAngle = -Math.PI / 2;
  const slices = data.map((point) => {
    const angle = (point.value / total) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    const x1 = center + radius * Math.cos(startAngle);
    const y1 = center + radius * Math.sin(startAngle);
    const x2 = center + radius * Math.cos(endAngle);
    const y2 = center + radius * Math.sin(endAngle);
    const largeArc = angle > Math.PI ? 1 : 0;

    const midAngle = startAngle + angle / 2;
    const labelX = center + (radius * 0.65) * Math.cos(midAngle);
    const labelY = center + (radius * 0.65) * Math.sin(midAngle);

    return {
      path: `M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`,
      color: point.color || '#4f46e5',
      label: point.label,
      percentage: ((point.value / total) * 100).toFixed(1),
      labelX,
      labelY,
    };
  });

  return (
    <div className="chart-container">
      {title && <h3 className="chart-title">{title}</h3>}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <svg width={size} height={size} role="img" aria-label={title || 'Pie chart'}>
          {slices.map((slice) => (
            <g key={slice.label}>
              <path d={slice.path} fill={slice.color} stroke="white" strokeWidth={2} />
              <text
                x={slice.labelX}
                y={slice.labelY}
                textAnchor="middle"
                fontSize={10}
                fill="white"
                fontWeight="bold"
              >
                {slice.percentage}%
              </text>
            </g>
          ))}
        </svg>
        <div className="chart-legend">
          {data.map((point) => (
            <div key={point.label} className="legend-item" style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <span style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: point.color, display: 'inline-block' }} />
              <span style={{ fontSize: 12 }}>{point.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
