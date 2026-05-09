import type { TimeSeriesPoint } from '../types';

interface LineChartProps {
  data: TimeSeriesPoint[];
  width?: number;
  height?: number;
  title?: string;
  color?: string;
}

export default function LineChart({ data, width = 500, height = 250, title, color = '#4f46e5' }: LineChartProps) {
  if (data.length === 0) return <div className="chart-empty">No data</div>;

  const values = data.map((d) => d.value);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values);
  const range = maxValue - minValue || 1;

  const chartWidth = width - 70;
  const chartHeight = height - 50;
  const offsetX = 55;
  const offsetY = 15;

  const points = data.map((point, i) => {
    const x = offsetX + (i / (data.length - 1)) * chartWidth;
    const y = offsetY + chartHeight - ((point.value - minValue) / range) * chartHeight;
    return { x, y, ...point };
  });

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x} ${offsetY + chartHeight} L ${points[0].x} ${offsetY + chartHeight} Z`;

  return (
    <div className="chart-container">
      {title && <h3 className="chart-title">{title}</h3>}
      <svg width={width} height={height} role="img" aria-label={title || 'Line chart'}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
          const y = offsetY + chartHeight - pct * chartHeight;
          return (
            <g key={pct}>
              <line x1={offsetX} y1={y} x2={offsetX + chartWidth} y2={y} stroke="#f3f4f6" strokeWidth={1} />
              <text x={offsetX - 5} y={y + 4} textAnchor="end" fontSize={9} fill="#9ca3af">
                {Math.round(minValue + range * pct)}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <path d={areaD} fill={color} opacity={0.1} />

        {/* Line */}
        <path d={pathD} fill="none" stroke={color} strokeWidth={2} />

        {/* Data points */}
        {points.filter((_, i) => i % Math.ceil(points.length / 10) === 0).map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />
        ))}

        {/* X-axis labels */}
        {points.filter((_, i) => i % Math.ceil(points.length / 6) === 0).map((p, i) => (
          <text key={i} x={p.x} y={offsetY + chartHeight + 18} textAnchor="middle" fontSize={9} fill="#9ca3af">
            {new Date(p.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </text>
        ))}
      </svg>
    </div>
  );
}
