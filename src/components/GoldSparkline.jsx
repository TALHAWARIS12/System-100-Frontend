import React, { useId } from 'react';

/**
 * Clean vector sparkline in glowing brushed gold (#D4AF37 / #FFD700)
 * with subtle vertical area gradient underneath.
 */
const GoldSparkline = ({
  data = [38, 44, 41, 52, 49, 61, 58, 72, 69, 84],
  width = 128,
  height = 42,
  strokeColor = '#D4AF37',
  highlightColor = '#FFD700',
  className = '',
  showEndDot = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const areaGradId = `gcc-spark-area-${uid}`;
  const lineGradId = `gcc-spark-line-${uid}`;
  const glowId = `gcc-spark-glow-${uid}`;

  const safeData = Array.isArray(data) && data.length >= 2 ? data : [40, 46, 44, 55, 62, 70];
  const min = Math.min(...safeData);
  const max = Math.max(...safeData);
  const range = max - min || 1;

  const padX = 4;
  const padY = 6;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = safeData.map((v, i) => ({
    x: padX + (i / (safeData.length - 1)) * innerW,
    y: padY + innerH - ((v - min) / range) * innerH,
  }));

  // Smooth cubic bezier curve path
  let linePath = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const midX = ((prev.x + curr.x) / 2).toFixed(2);
    linePath += ` C ${midX} ${prev.y.toFixed(2)}, ${midX} ${curr.y.toFixed(2)}, ${curr.x.toFixed(2)} ${curr.y.toFixed(2)}`;
  }

  const lastPt = points[points.length - 1];
  const firstPt = points[0];
  const areaPath = `${linePath} L ${lastPt.x.toFixed(2)} ${height} L ${firstPt.x.toFixed(2)} ${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={areaGradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.30" />
          <stop offset="75%" stopColor={strokeColor} stopOpacity="0.06" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={lineGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A37E1E" />
          <stop offset="45%" stopColor={strokeColor} />
          <stop offset="100%" stopColor={highlightColor} />
        </linearGradient>
        <filter id={glowId} x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="1.8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path d={areaPath} fill={`url(#${areaGradId})`} />
      <path
        d={linePath}
        stroke={`url(#${lineGradId})`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${glowId})`}
      />
      {showEndDot && (
        <>
          <circle cx={lastPt.x} cy={lastPt.y} r="4.5" fill={highlightColor} opacity="0.22" />
          <circle cx={lastPt.x} cy={lastPt.y} r="2.2" fill={highlightColor} />
        </>
      )}
    </svg>
  );
};

export default GoldSparkline;
