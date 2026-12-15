'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LowPolyPanel } from '@/components/LowPoly';
import { Card } from '@/components/ui';
import { CATEGORIES, findPIIText } from '@/lib/hirarc';
import { hazardsStore, newId, nextRef, saveHazard } from '@/lib/store';
import type { Category, Hazard } from '@/lib/types';

const WHO = ['Prefer not to say', 'Student', 'Technical staff', 'Academic staff', 'Visitor'];

export default function ReportPage() {
  const [f, setF] = useState({ location: '', hazard: '', consequences: '', category: 'Electrical' as Category, who: WHO[0] });
  const [done, setDone] = useState<{ ref: string; id: string } | null>(null);
  const [err, setErr] = useState('');
  const pii = findPIIText(`${f.location} ${f.hazard} ${f.consequences}`);

  const submit = () => {
    if (!f.location.trim() || !f.hazard.trim()) {
      setErr('Please fill in where it is and what you noticed.');
      return;
    }
    if (pii.length) {
      setErr(`Please remove personal details (${pii.join(', ')}). Reports are anonymous.`);
      return;
    }
    const list = hazardsStore.get();
    const now = new Date().toISOString();
    const h: Hazard = {
      id: newId(),
      ref: nextRef(list),
      createdAt: now,
      updatedAt: now,
      activity: '',
      location: f.location.trim(),
      hazard: f.hazard.trim(),
      category: f.category,
      consequences: f.consequences.trim(),
      affected: [],
      existingControls: '',
      L: 0,
      S: 0,
      justification: '',
      controls: [],
      rL: 0,
      rS: 0,
      legal: [],
      status: 'Reported',
      reportedBy: f.who === WHO[0] ? 'Anonymous' : f.who,
      log: [],
    };
    const saved = saveHazard(h, 'Hazard reported via QR form', h.reportedBy);
    setDone({ ref: saved.ref, id: saved.id });
    setF({ location: '', hazard: '', consequences: '', category: 'Electrical', who: WHO[0] });
    setErr('');
  };

  return (
    <div className="stack" style={{ maxWidth: 760, margin: '0 auto' }}>
      <LowPolyPanel tone="mint" seed={11}>
        <div className="eyebrow" style={{ color: '#eafff6' }}>
          Anonymous hazard report
        </div>
        <h1>Seen something unsafe in the lab?</h1>
        <p>
          Tell us in under a minute. No login, no name, no matric number. Staff will assess the hazard and the Safety
          officer will review the controls.
        </p>
      </LowPolyPanel>

      {done ? (
        <Card>
          <div className="ok-panel">
            <h2>Thank you. Report {done.ref} received.</h2>
            <p className="muted">It is now on the dashboard for staff to assess. Nothing in the report identifies you.</p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="btn" onClick={() => setDone(null)}>
                Report another
              </button>
              <Link className="btn ghost" href={`/hazard?id=${done.id}`}>
                View report
              </Link>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <label className="f">
            Where is it? <span className="req">*</span>
            <input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} placeholder="e.g. Lab 2, row C, under desk 14" />
          </label>
          <label className="f">
            What did you notice? <span className="req">*</span>
            <textarea rows={3} value={f.hazard} onChange={(e) => setF({ ...f, hazard: e.target.value })} placeholder="e.g. Extension strip feels hot, cable across the walkway" />
          </label>
          <label className="f">
            What could happen? <span className="muted">(optional)</span>
            <input value={f.consequences} onChange={(e) => setF({ ...f, consequences: e.target.value })} placeholder="e.g. Someone could trip; it could start a fire" />
          </label>
          <div className="f">
            Type of hazard
            <div className="toggles">
              {CATEGORIES.map((c) => (
                <button type="button" key={c} className={'tog' + (f.category === c ? ' on' : '')} onClick={() => setF({ ...f, category: c })}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <label className="f">
            I am a… <span className="muted">(optional, no name needed)</span>
            <select value={f.who} onChange={(e) => setF({ ...f, who: e.target.value })}>
              {WHO.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </label>
          {pii.length > 0 && <div className="hint">This looks like personal data ({pii.join(', ')}). Please remove it to stay anonymous.</div>}
          {err && <div className="alert">{err}</div>}
          <div className="actions">
            <button className="btn ok" onClick={submit}>
              Send report
            </button>
            <span className="small muted">
              Privacy: only the hazard details are stored. They stay on this device and are used only for lab safety.
            </span>
          </div>
        </Card>
      )}
    </div>
  );
}
