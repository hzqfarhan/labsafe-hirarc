import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import type { Check, ScaleItem } from '@/lib/hirarc';
import { levelOf, score } from '@/lib/hirarc';
import type { Hazard, Level, Status } from '@/lib/types';

export function Card({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <div className={'card-wrap ' + className} id={id}>
      <div className="card">{children}</div>
    </div>
  );
}

export function Loading() {
  return (
    <div className="loading">
      <span className="spin" aria-hidden="true" />
      Loading…
    </div>
  );
}

const GEM: Record<Level | 'none', string> = { Low: '#2e9d6e', Medium: '#d9950f', High: '#d1473f', none: '#9aabba' };

function mix(hex: string, target: number, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(c + (target - c) * amt);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** Faceted hexagon "gem" showing a risk score. */
export function Gem({ value, size = 56, caption }: { value: number; size?: number; caption?: string }) {
  const level = levelOf(value);
  const base = GEM[level ?? 'none'];
  const P = [
    [50, 4],
    [90, 27],
    [90, 73],
    [50, 96],
    [10, 73],
    [10, 27],
  ];
  const shades = [mix(base, 255, 0.32), mix(base, 255, 0.12), mix(base, 0, 0.1), mix(base, 0, 0.22), mix(base, 0, 0.04), mix(base, 255, 0.22)];
  return (
    <span className="gem" style={{ width: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`Risk score ${value || 'not rated'}${level ? ', ' + level : ''}`}>
        {P.map((p, i) => {
          const q = P[(i + 1) % 6];
          return <path key={i} d={`M50,50L${p[0]},${p[1]}L${q[0]},${q[1]}Z`} fill={shades[i]} stroke={shades[i]} strokeWidth={0.6} />;
        })}
        <polygon points="50,30 67,40 67,60 50,70 33,60 33,40" fill="#fff" opacity={0.14} />
        <text x="50" y="52" dominantBaseline="middle" textAnchor="middle" fontSize={value >= 10 ? 30 : 34} fontWeight={800} fill="#fff">
          {value || '–'}
        </text>
      </svg>
      {caption && <small>{caption}</small>}
    </span>
  );
}

export function LevelTag({ value }: { value: number }) {
  const l = levelOf(value);
  return <span className={'lvl ' + (l ?? 'None')}>{l ?? 'Not rated'}</span>;
}

export function StatusTag({ status }: { status: Status }) {
  return <span className={'st st-' + status.replace(/\s/g, '-')}>{status}</span>;
}

export function ScalePicker({ items, value, onChange }: { items: ScaleItem[]; value: number; onChange: (v: number) => void }) {
  return (
    <div className="scale" role="radiogroup">
      {items.map((it) => (
        <button
          type="button"
          key={it.v}
          role="radio"
          aria-checked={value === it.v}
          className={value === it.v ? 'on' : ''}
          onClick={() => onChange(it.v)}
        >
          <b>{it.v}</b>
          <span>{it.label}</span>
          <small>{it.desc}</small>
        </button>
      ))}
    </div>
  );
}

export function ChecksList({ checks }: { checks: Check[] }) {
  return (
    <ul className="checks">
      {checks.map((c) => (
        <li key={c.id} className={c.ok ? 'ok' : c.blocking ? 'bad' : 'warn'}>
          <span className="ic" aria-hidden="true">
            {c.ok ? '✓' : c.blocking ? '✕' : '!'}
          </span>
          <div>
            <b>{c.label}</b>
            <small>{c.detail}</small>
            <em>{c.principle}</em>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function RiskMatrix({ hazards, mode }: { hazards: Hazard[]; mode: 'initial' | 'residual' }) {
  const at = (L: number, S: number) => hazards.filter((h) => (mode === 'initial' ? h.L === L && h.S === S : h.rL === L && h.rS === S));
  return (
    <div className="matrix-wrap">
      <div className="matrix-y">Likelihood</div>
      <div className="matrix">
        {[5, 4, 3, 2, 1].map((L) => (
          <Fragment key={L}>
            <div className="axis">{L}</div>
            {[1, 2, 3, 4, 5].map((S) => {
              const sc = L * S;
              return (
                <div key={S} className={'cell ' + levelOf(sc)}>
                  {at(L, S).map((h) => (
                    <Link key={h.id} className="chip" href={`/hazard?id=${h.id}`} title={h.hazard}>
                      {h.ref}
                    </Link>
                  ))}
                  <span className="sc">{sc}</span>
                </div>
              );
            })}
          </Fragment>
        ))}
        <div />
        {[1, 2, 3, 4, 5].map((S) => (
          <div key={S} className="axis">
            {S}
          </div>
        ))}
      </div>
      <div className="matrix-x">Severity</div>
    </div>
  );
}

export function RiskPair({ h, size = 44 }: { h: Hazard; size?: number }) {
  const a = score(h.L, h.S);
  const b = score(h.rL, h.rS);
  return (
    <span className="pair">
      <Gem value={a} size={size} />
      <span className="arrow" aria-hidden="true">
        →
      </span>
      <Gem value={b} size={size} />
    </span>
  );
}

export function fmtDate(iso: string) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString('en-MY', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
