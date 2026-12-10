import { useEffect, useRef } from 'react';

function phaseColor(value, max) {
  const t = Math.max(0, Math.min(1, value / max * .5 + .5));
  const hue = 255 - t * 235;
  return `hsl(${hue} 88% ${35 + t * 18}%)`;
}

export default function FieldCanvas({ phase, size = 64, title, spots = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !phase) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const max = Math.max(.01, ...Array.from(phase, v => Math.abs(v)));
    const cell = w / size;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const v = phase[y * size + x];
      const nx = (x / (size - 1) - .5) * 2, ny = (y / (size - 1) - .5) * 2;
      if (nx * nx + ny * ny > 1) continue;
      ctx.fillStyle = phaseColor(v, max);
      ctx.fillRect(x * cell, y * cell, cell + 1, cell + 1);
    }
    if (spots) {
      ctx.strokeStyle = '#e8f3ff'; ctx.lineWidth = 1.3;
      const grid = 10, step = size / grid;
      for (let gy = 1; gy < grid - 1; gy++) for (let gx = 1; gx < grid - 1; gx++) {
        const x = gx * step * cell, y = gy * step * cell, i = Math.floor(gy * step) * size + Math.floor(gx * step);
        const dx = (phase[i + 1] - phase[i - 1]) * 5, dy = (phase[i + size] - phase[i - size]) * 5;
        ctx.beginPath(); ctx.moveTo(x - 3, y - 3); ctx.lineTo(x + 3, y + 3); ctx.moveTo(x + 3, y - 3); ctx.lineTo(x - 3, y + 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
      }
    }
  }, [phase, size, spots]);
  return <div className="field-wrap"><canvas ref={ref} width="320" height="320" aria-label={title} /><div className="field-caption">{title}</div></div>;
}