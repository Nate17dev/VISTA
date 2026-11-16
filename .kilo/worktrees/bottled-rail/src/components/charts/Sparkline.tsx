import { cn } from '@/utils/cn';

/**
 * A 40-point trend read at a glance. Plain SVG — a chart library here would
 * cost more than the mark is worth.
 */
export function Sparkline({
  values,
  color = '#22d3ee',
  width = 120,
  height = 34,
  className,
  fill = true,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
  className?: string;
  fill?: boolean;
}): JSX.Element {
  if (values.length < 2) {
    return <div className={cn('h-[34px]', className)} style={{ width }} />;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 3;
  const stepX = (width - pad * 2) / (values.length - 1);

  const points = values.map((v, i) => {
    const x = pad + i * stepX;
    const y = pad + (1 - (v - min) / span) * (height - pad * 2);
    return [x, y] as const;
  });

  const line = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${points[points.length - 1][0].toFixed(1)},${height} L${points[0][0].toFixed(1)},${height} Z`;
  const id = `spark-${color.replace('#', '')}`;
  const last = points[points.length - 1];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className={className} overflow="visible" aria-hidden="true">
      {fill ? (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.26} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <path className="vista-spark-area" d={area} fill={`url(#${id})`} />
        </>
      ) : null}
      {/* pathLength=1 lets CSS draw the line on without measuring it. */}
      <path
        className="vista-spark-line"
        pathLength={1}
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* The latest point pings: it is the live end of the series. */}
      <circle className="vista-spark-ping" cx={last[0]} cy={last[1]} r={2.2} fill="none" stroke={color} strokeWidth={1} />
      <circle className="vista-spark-dot" cx={last[0]} cy={last[1]} r={2.2} fill={color} />
    </svg>
  );
}
