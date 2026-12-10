export default function TrendChart({ data }) {
  const width = 600, height = 150, pad = 12;
  const max = Math.max(0.2, ...data.map(d => d.error));
  const points = data.map((d, i) => {
    const x = pad + i / Math.max(1, data.length - 1) * (width - pad * 2);
    const y = height - pad - d.error / max * (height - pad * 2);
    return `${x},${y}`;
  }).join(' ');
  return <div className="chart-box"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="RMS wavefront error trend">
    {[.25,.5,.75].map(v => <line key={v} x1="0" x2={width} y1={height*v} y2={height*v} stroke="#26344a" strokeDasharray="4 6" />)}
    <polyline points={points} fill="none" stroke="#63e6be" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
  </svg><div className="chart-legend"><span>RMS phase error</span><span>{data.length} samples</span></div></div>;
}