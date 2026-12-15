'use client';

import { useState } from 'react';
import { Card, Loading } from '@/components/ui';
import { CONTROL_ORDER, LEGAL, levelOf, score } from '@/lib/hirarc';
import { hazardsStore, sheetStore } from '@/lib/store';
import type { Hazard, SheetInfo } from '@/lib/types';

function csvCell(v: string | number) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function controlsText(h: Hazard) {
  return [...h.controls]
    .sort((a, b) => CONTROL_ORDER.indexOf(a.type) - CONTROL_ORDER.indexOf(b.type))
    .map((c) => `${c.type}: ${c.text} [${c.status}${c.deferReason ? ' - ' + c.deferReason : ''}]`);
}

export default function WorksheetPage() {
  const list = hazardsStore.use();
  const info = sheetStore.use();
  const [onlyAssessed, setOnlyAssessed] = useState(true);

  if (!list || !info) return <Loading />;

  const rows = list.filter((h) => !onlyAssessed || score(h.L, h.S) > 0).sort((a, b) => a.ref.localeCompare(b.ref));
  const setInfo = (k: keyof SheetInfo, v: string) => sheetStore.set({ ...info, [k]: v });

  const exportCsv = () => {
    const head = [
      'No.',
      'Ref',
      'Work activity',
      'Location',
      'Hazard',
      'Which can cause / effect',
      'Affected stakeholders',
      'Existing risk control',
      'Likelihood',
      'Severity',
      'Risk',
      'Risk level',
      'Recommended control measures (hierarchy order)',
      'Person in charge (role)',
      'Due date',
      'Residual L',
      'Residual S',
      'Residual risk',
      'Residual level',
      'Legal requirement / guidance',
      'Status',
      'HSE review',
    ];
    const lines = [
      ['HIRARC WORKSHEET'],
      ['Organisation', info.org],
      ['Area / process', info.area],
      ['Conducted by', info.conductedBy],
      ['Date', info.date],
      ['Next review date', info.reviewDate],
      [],
      head,
      ...rows.map((h, i) => [
        i + 1,
        h.ref,
        h.activity,
        h.location,
        h.hazard,
        h.consequences,
        h.affected.join(', '),
        h.existingControls,
        h.L || '',
        h.S || '',
        score(h.L, h.S) || '',
        levelOf(score(h.L, h.S)) ?? '',
        controlsText(h).join('\n'),
        Array.from(new Set(h.controls.map((c) => c.owner).filter(Boolean))).join(', '),
        h.controls.map((c) => c.due).filter(Boolean).sort().pop() ?? '',
        h.rL || '',
        h.rS || '',
        score(h.rL, h.rS) || '',
        levelOf(score(h.rL, h.rS)) ?? '',
        h.legal.map((k) => LEGAL[k]?.title ?? k).join('; '),
        h.status,
        h.review ? `${h.review.decision} by ${h.review.by}: ${h.review.note}` : '',
      ]),
    ];
    const csv = lines.map((r) => r.map(csvCell).join(',')).join('\r\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `HIRARC-worksheet-${info.date || 'export'}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="stack">
      <div className="page-head no-print">
        <div>
          <div className="eyebrow">DOSH HIRARC format</div>
          <h1>HIRARC worksheet</h1>
          <p className="muted small" style={{ margin: 0 }}>
            Print it to PDF or export it to Excel (CSV) for the assignment submission.
          </p>
        </div>
        <div className="row">
          <label className="row small muted">
            <input type="checkbox" checked={onlyAssessed} onChange={(e) => setOnlyAssessed(e.target.checked)} /> Assessed hazards only
          </label>
          <button className="btn ghost" onClick={exportCsv}>
            Export to Excel (CSV)
          </button>
          <button className="btn" onClick={() => window.print()}>
            Print / save PDF
          </button>
        </div>
      </div>

      <Card>
        <h2 className="print-title">HIRARC Worksheet</h2>
        <div className="ws-head">
          {(
            [
              ['org', 'Organisation'],
              ['area', 'Area / process'],
              ['conductedBy', 'Conducted by'],
              ['date', 'Date'],
              ['reviewDate', 'Next review date'],
            ] as [keyof SheetInfo, string][]
          ).map(([k, label]) => (
            <label key={k} className="f">
              {label}
              <input type={k.toLowerCase().includes('date') ? 'date' : 'text'} value={info[k]} onChange={(e) => setInfo(k, e.target.value)} />
            </label>
          ))}
        </div>

        <div className="ws-scroll">
          <table className="ws">
            <thead>
              <tr>
                <th colSpan={4} className="grp">
                  1. Hazard identification
                </th>
                <th colSpan={4} className="grp">
                  2. Risk analysis
                </th>
                <th colSpan={4} className="grp">
                  3. Risk control
                </th>
                <th colSpan={2} className="grp">
                  Residual
                </th>
              </tr>
              <tr>
                <th>No.</th>
                <th>Work activity</th>
                <th>Hazard</th>
                <th>Which can cause / effect</th>
                <th>Existing risk control</th>
                <th>L</th>
                <th>S</th>
                <th>Risk</th>
                <th>Recommended control measures</th>
                <th>PIC (role)</th>
                <th>Due</th>
                <th>Legal / guidance</th>
                <th>L×S</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((h, i) => {
                const sc = score(h.L, h.S);
                const rs = score(h.rL, h.rS);
                return (
                  <tr key={h.id}>
                    <td>
                      {i + 1}
                      <br />
                      <small>{h.ref}</small>
                    </td>
                    <td>
                      {h.activity}
                      {h.location && (
                        <>
                          <br />
                          <small>({h.location})</small>
                        </>
                      )}
                    </td>
                    <td>{h.hazard}</td>
                    <td>{h.consequences}</td>
                    <td>{h.existingControls}</td>
                    <td className="c">{h.L || '–'}</td>
                    <td className="c">{h.S || '–'}</td>
                    <td className={'c ' + (levelOf(sc) ?? '')}>
                      {sc || '–'}
                      <br />
                      {levelOf(sc)}
                    </td>
                    <td>
                      <ul>
                        {controlsText(h).map((t, j) => (
                          <li key={j}>{t}</li>
                        ))}
                      </ul>
                    </td>
                    <td>{Array.from(new Set(h.controls.map((c) => c.owner).filter(Boolean))).join(', ')}</td>
                    <td>{h.controls.map((c) => c.due).filter(Boolean).sort().pop() ?? ''}</td>
                    <td>{h.legal.map((k) => LEGAL[k]?.title ?? k).join('; ')}</td>
                    <td className={'c ' + (levelOf(rs) ?? '')}>
                      {rs ? `${h.rL}×${h.rS}=${rs}` : '–'}
                      <br />
                      {levelOf(rs)}
                    </td>
                    <td>{h.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>
          L = Likelihood (1–5), S = Severity (1–5), Risk = L × S. 1–4 Low, 5–12 Medium, 15–25 High (DOSH, 2008).
        </p>
      </Card>
    </div>
  );
}
