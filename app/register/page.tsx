'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Card, Loading, RiskPair, StatusTag, fmtDate } from '@/components/ui';
import { CATEGORIES, levelOf, score } from '@/lib/hirarc';
import { hazardsStore, resetDemo } from '@/lib/store';
import type { Status } from '@/lib/types';

const STATUSES: Status[] = ['Reported', 'Draft', 'Pending review', 'Returned', 'Approved'];

export default function RegisterPage() {
  const list = hazardsStore.use();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [level, setLevel] = useState('');
  const [cat, setCat] = useState('');

  if (!list) return <Loading />;

  const rows = list
    .filter((h) => {
      const text = `${h.ref} ${h.hazard} ${h.location} ${h.activity}`.toLowerCase();
      if (q && !text.includes(q.toLowerCase())) return false;
      if (status && h.status !== status) return false;
      if (cat && h.category !== cat) return false;
      if (level && levelOf(score(h.L, h.S)) !== level) return false;
      return true;
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <div className="eyebrow">Hazard register</div>
          <h1>All hazards ({list.length})</h1>
        </div>
        <div className="row">
          <Link className="btn" href="/assess">
            + New assessment
          </Link>
          <button
            className="btn ghost"
            onClick={() => {
              if (window.confirm('Replace all data on this device with the case-study demo data?')) resetDemo();
            }}
          >
            Reset demo data
          </button>
        </div>
      </div>

      <Card>
        <div className="filters">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hazard, location, activity…" aria-label="Search" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Initial risk level">
            <option value="">All risk levels</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </Card>

      <Card>
        {rows.length === 0 ? (
          <p className="muted">No hazards match these filters.</p>
        ) : (
          <ul className="list">
            {rows.map((h) => (
              <li key={h.id}>
                <span className="ref">{h.ref}</span>
                <div className="grow">
                  <Link className="title" href={`/hazard?id=${h.id}`}>
                    {h.hazard}
                  </Link>
                  <div className="meta">
                    {h.category} · {h.location || 'No location'} · {h.controls.length} control(s) · updated {fmtDate(h.updatedAt)}
                  </div>
                </div>
                <StatusTag status={h.status} />
                <RiskPair h={h} size={38} />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
