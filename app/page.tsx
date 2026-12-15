'use client';

import Link from 'next/link';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
import { LowPolyPanel } from '@/components/LowPoly';
import { Card, Gem, Loading, RiskMatrix, RiskPair, StatusTag } from '@/components/ui';
import { levelOf, score } from '@/lib/hirarc';
import { hazardsStore } from '@/lib/store';
import type { Level } from '@/lib/types';

export default function Dashboard() {
  const list = hazardsStore.use();
  const [mode, setMode] = useState<'initial' | 'residual'>('initial');
  const [qr, setQr] = useState('');
  const [reportUrl, setReportUrl] = useState('');

  useEffect(() => {
    const url = window.location.origin + '/report';
    setReportUrl(url);
    QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#1d2b3a', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, []);

  if (!list) return <Loading />;

  const assessed = list.filter((h) => score(h.L, h.S) > 0);
  const count = (lv: Level, residual: boolean) =>
    assessed.filter((h) => levelOf(residual ? score(h.rL, h.rS) : score(h.L, h.S)) === lv).length;
  const pending = list.filter((h) => h.status === 'Pending review');
  const reported = list.filter((h) => h.status === 'Reported');
  const returned = list.filter((h) => h.status === 'Returned');
  const today = new Date().toISOString().slice(0, 10);
  const allControls = list.flatMap((h) => h.controls.map((c) => ({ h, c })));
  const done = allControls.filter((x) => x.c.status === 'Done').length;
  const deferred = allControls.filter((x) => x.c.status === 'Deferred');
  const overdue = allControls.filter((x) => x.c.status === 'Planned' && x.c.due && x.c.due < today);
  const totalInit = assessed.reduce((n, h) => n + score(h.L, h.S), 0);
  const totalRes = assessed.reduce((n, h) => n + score(h.rL, h.rS), 0);
  const reduction = totalInit ? Math.round(((totalInit - totalRes) / totalInit) * 100) : 0;

  const attention = [
    ...reported.map((h) => ({ h, why: 'New hazard report: needs assessment', href: `/assess?id=${h.id}` })),
    ...returned.map((h) => ({ h, why: `Returned by HSE: ${h.review?.note ?? ''}`, href: `/hazard?id=${h.id}` })),
    ...pending.map((h) => ({ h, why: 'Awaiting Safety officer (HSE) review', href: `/hazard?id=${h.id}` })),
    ...deferred.map(({ h, c }) => ({ h, why: `Deferred control: ${c.text} (${c.deferReason ?? 'no reason'})`, href: `/hazard?id=${h.id}` })),
    ...overdue.map(({ h, c }) => ({ h, why: `Overdue (${c.due}): ${c.text}`, href: `/hazard?id=${h.id}` })),
  ];

  return (
    <div className="stack">
      <LowPolyPanel tone="ocean" seed={5}>
        <div className="eyebrow" style={{ color: '#e6f6ff' }}>
          Case study · Safe &amp; sustainable IT lab upgrade
        </div>
        <h1>IT Workplace HIRARC Risk Assessment</h1>
        <p>
          Identify hazards from the 100-PC lab upgrade, rate them with the DOSH HIRARC matrix, plan controls in hierarchy
          order, and check each assessment against OSHA 1994, EQA 1974 and the ACM/IEEE Software Engineering Code
          before the Safety officer approves it.
        </p>
        <div className="row" style={{ marginTop: 12 }}>
          <Link className="btn white" href="/assess">
            + New assessment
          </Link>
          <Link className="btn ghost" href="/report">
            Report a hazard (anonymous)
          </Link>
          <Link className="btn ghost" href="/worksheet">
            HIRARC worksheet
          </Link>
        </div>
      </LowPolyPanel>

      <div className="grid g4">
        <Card className="stat">
          <div className="lbl">Hazards logged</div>
          <div className="num">{list.length}</div>
          <div className="sub">
            {assessed.length} assessed · {reported.length} new report{reported.length === 1 ? '' : 's'}
          </div>
        </Card>
        <Card className="stat">
          <div className="lbl">Awaiting HSE review</div>
          <div className="num">{pending.length}</div>
          <div className="sub">A person verifies every assessment</div>
        </Card>
        <Card className="stat">
          <div className="lbl">Controls completed</div>
          <div className="num">
            {done}/{allControls.length}
          </div>
          <div className="bar">
            <span style={{ width: `${allControls.length ? (done / allControls.length) * 100 : 0}%` }} />
          </div>
          <div className="sub">
            {deferred.length} deferred · {overdue.length} overdue
          </div>
        </Card>
        <Card className="stat">
          <div className="lbl">Total risk reduction</div>
          <div className="num">{reduction}%</div>
          <div className="sub">
            Risk score {totalInit} → {totalRes} after controls
          </div>
        </Card>
      </div>

      <div className="grid g2">
        <Card>
          <div className="row" style={{ marginBottom: 12 }}>
            <h2 style={{ margin: 0 }}>Risk matrix</h2>
            <span className="spacer" />
            <div className="seg" role="tablist">
              <button className={mode === 'initial' ? 'on' : ''} onClick={() => setMode('initial')}>
                Initial
              </button>
              <button className={mode === 'residual' ? 'on' : ''} onClick={() => setMode('residual')}>
                After controls
              </button>
            </div>
          </div>
          <RiskMatrix hazards={assessed} mode={mode} />
          <div className="row small muted" style={{ marginTop: 10 }}>
            <span>
              High: {count('High', mode === 'residual')} · Medium: {count('Medium', mode === 'residual')} · Low:{' '}
              {count('Low', mode === 'residual')}
            </span>
          </div>
        </Card>

        <Card>
          <h2>Needs attention</h2>
          {attention.length === 0 ? (
            <p className="muted">Nothing outstanding. Every hazard is assessed, approved and on track.</p>
          ) : (
            <ul className="list">
              {attention.slice(0, 7).map((a, i) => (
                <li key={i}>
                  <span className="ref">{a.h.ref}</span>
                  <div className="grow">
                    <Link className="title" href={a.href}>
                      {a.h.hazard}
                    </Link>
                    <div className="meta">{a.why}</div>
                  </div>
                  <StatusTag status={a.h.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid g3">
        <Card className="span2">
          <h2>Before and after controls</h2>
          <ul className="list">
            {assessed.map((h) => (
              <li key={h.id}>
                <span className="ref">{h.ref}</span>
                <div className="grow">
                  <Link className="title" href={`/hazard?id=${h.id}`}>
                    {h.hazard}
                  </Link>
                  <div className="meta">
                    {h.category} · {h.location}
                  </div>
                </div>
                <RiskPair h={h} size={40} />
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2>Hazard report QR</h2>
          <p className="small muted">
            Print this QR code in each lab. Students scan it to report a hazard anonymously; no login, name or matric
            number is needed.
          </p>
          <div className="qr" dangerouslySetInnerHTML={{ __html: qr }} />
          <p className="small muted" style={{ marginTop: 8, wordBreak: 'break-all' }}>
            {reportUrl}
          </p>
          <div className="row" style={{ marginTop: 8 }}>
            <Gem value={4} size={30} />
            <Gem value={9} size={30} />
            <Gem value={16} size={30} />
            <span className="small muted">Low · Medium · High</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
