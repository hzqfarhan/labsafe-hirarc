import type { ReactNode } from 'react';
import { mesh } from '@/lib/lowpoly';

const BG = mesh({
  seed: 7,
  cols: 18,
  rows: 11,
  w: 1600,
  h: 1000,
  stops: ['#d6ebf7', '#e1f3ee', '#f5f1e6', '#f9ece2', '#e9e6f6'],
  noise: 0.035,
});

export function LowPolyBackground() {
  return (
    <svg className="lowpoly-bg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {BG.map((t, i) => (
        <path key={i} d={t.d} fill={t.fill} stroke={t.fill} strokeWidth={1} />
      ))}
    </svg>
  );
}

const PANELS: Record<string, string[]> = {
  ocean: ['#3d8fbf', '#3fa7a3', '#5bb8cf', '#7aa6dc'],
  mint: ['#5fb89a', '#6cc0b6', '#7fb7d8'],
  sunset: ['#e3a04a', '#de7f6a', '#c97aa8'],
};

export function LowPolyPanel({
  children,
  tone = 'ocean',
  seed = 3,
  className = '',
}: {
  children: ReactNode;
  tone?: keyof typeof PANELS;
  seed?: number;
  className?: string;
}) {
  const tris = mesh({ seed, cols: 12, rows: 4, w: 1200, h: 300, stops: PANELS[tone], noise: 0.07, jitter: 0.42 });
  return (
    <div className={'lp-panel ' + className}>
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" aria-hidden="true">
        {tris.map((t, i) => (
          <path key={i} d={t.d} fill={t.fill} stroke={t.fill} strokeWidth={1} />
        ))}
      </svg>
      <div className="lp-panel-body">{children}</div>
    </div>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  const P = [
    [50, 8],
    [86, 22],
    [82, 58],
    [50, 92],
    [18, 58],
    [14, 22],
  ];
  const facet = ['#5bb4d6', '#3f9cc6', '#2a7fa8', '#21698d', '#2f8f9e', '#46b0a3'];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {P.map((p, i) => {
        const q = P[(i + 1) % 6];
        return <path key={i} d={`M50,50L${p[0]},${p[1]}L${q[0]},${q[1]}Z`} fill={facet[i]} stroke={facet[i]} strokeWidth={0.6} />;
      })}
      <polyline points="33,50 45,63 68,37" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
