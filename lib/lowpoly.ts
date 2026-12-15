/** Deterministic low-poly mesh (same output on server and client). */

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(h: string): number[] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export interface Tri {
  d: string;
  fill: string;
}

export function mesh(opts: {
  seed: number;
  cols: number;
  rows: number;
  w: number;
  h: number;
  stops: string[];
  jitter?: number;
  noise?: number;
}): Tri[] {
  const { seed, cols, rows, w, h, stops, jitter = 0.38, noise = 0.04 } = opts;
  const r = rng(seed);
  const cw = w / cols;
  const ch = h / rows;
  const pts: number[][][] = [];
  for (let y = 0; y <= rows; y++) {
    const row: number[][] = [];
    for (let x = 0; x <= cols; x++) {
      const jx = x === 0 || x === cols ? 0 : (r() - 0.5) * 2 * jitter * cw;
      const jy = y === 0 || y === rows ? 0 : (r() - 0.5) * 2 * jitter * ch;
      row.push([x * cw + jx, y * ch + jy]);
    }
    pts.push(row);
  }
  const rgb = stops.map(hexToRgb);
  const out: Tri[] = [];

  const color = (cx: number, cy: number) => {
    const t = Math.min(1, Math.max(0, (cx / w) * 0.65 + (cy / h) * 0.35));
    const seg = Math.min(rgb.length - 2, Math.floor(t * (rgb.length - 1)));
    const f = t * (rgb.length - 1) - seg;
    const a = rgb[seg];
    const b = rgb[seg + 1];
    const k = 1 + (r() - 0.5) * 2 * noise;
    const c = [0, 1, 2].map((i) => Math.max(0, Math.min(255, Math.round((a[i] + (b[i] - a[i]) * f) * k))));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  };

  const tri = (p: number[][]) => {
    const cx = (p[0][0] + p[1][0] + p[2][0]) / 3;
    const cy = (p[0][1] + p[1][1] + p[2][1]) / 3;
    out.push({ d: 'M' + p.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join('L') + 'Z', fill: color(cx, cy) });
  };

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const a = pts[y][x];
      const b = pts[y][x + 1];
      const c = pts[y + 1][x + 1];
      const d = pts[y + 1][x];
      if (r() > 0.5) {
        tri([a, b, c]);
        tri([a, c, d]);
      } else {
        tri([a, b, d]);
        tri([b, c, d]);
      }
    }
  }
  return out;
}
