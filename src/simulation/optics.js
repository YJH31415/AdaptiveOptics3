// Lightweight phase-screen model for an educational adaptive-optics demo.
// Phase is expressed in radians; the model is illustrative, not a full atmospheric solver.
export function makePhase(size, strength, seed = 1, time = 0) {
  const data = new Float32Array(size * size);
  const rand = (x, y) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
  };
  const modes = [
    [1, 0, 1.0], [0, 1, 0.9], [2, 0, 0.65], [0, 2, 0.6],
    [1, 1, 0.55], [3, 0, 0.35], [0, 3, 0.32], [2, 1, 0.3]
  ];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = (x / (size - 1) - .5) * 2;
    const ny = (y / (size - 1) - .5) * 2;
    const r2 = nx * nx + ny * ny;
    if (r2 > 1) { data[y * size + x] = 0; continue; }
    let v = 0;
    modes.forEach(([a,b,w], i) => {
      const phase = time * (0.45 + i * 0.09);
      v += w * Math.sin((a + 1) * Math.PI * nx + phase) * Math.cos((b + 1) * Math.PI * ny - phase * .7);
    });
    v += .28 * rand(x + Math.floor(time * 3), y) + .18 * rand(x, y + Math.floor(time * 2));
    data[y * size + x] = v * strength;
  }
  return data;
}

export function rms(values) {
  let sum = 0, count = 0;
  for (const v of values) { sum += v * v; count++; }
  return count ? Math.sqrt(sum / count) : 0;
}

export function correctedPhase(phase, correction) {
  return phase.map((v, i) => v - correction[i]);
}

export function makeCorrection(phase, gain = 0.82) {
  return phase.map(v => v * gain);
}

export function makeSpotSlopes(phase, size, grid = 10) {
  const result = [];
  const step = Math.max(2, Math.floor(size / grid));
  for (let gy = 1; gy < grid - 1; gy++) for (let gx = 1; gx < grid - 1; gx++) {
    const x = gx * step, y = gy * step, i = y * size + x;
    const dx = (phase[i + 1] - phase[i - 1]) * 2.1;
    const dy = (phase[i + size] - phase[i - size]) * 2.1;
    result.push({ x: gx, y: gy, dx, dy });
  }
  return result;
}

export function strehlEstimate(errorRms) {
  // Maréchal approximation: S ≈ exp(-sigma_phase^2), phase RMS in radians.
  return Math.exp(-errorRms * errorRms);
}