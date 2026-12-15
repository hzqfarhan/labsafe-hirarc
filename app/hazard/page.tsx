'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type CSSProperties } from 'react';
import { Card, ChecksList, Gem, LevelTag, Loading, StatusTag, fmtDate } from '@/components/ui';
import { CONTROL_ORDER, LEGAL, LEVEL_ACTION, blockingFailures, ethicsChecks, levelOf, score } from '@/lib/hirarc';
import { deleteHazard, hazardsStore, roleStore, saveHazard } from '@/lib/store';
import type { Hazard, Role } from '@/lib/types';

export default function HazardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <HazardLoader />
    </Suspense>
  );
}

function HazardLoader() {
  const id = useSearchParams().get('id');
  const list = hazardsStore.use();
  const role = roleStore.use();
  if (!list || !role) return <Loading />;
  const h = list.find((x) => x.id === id);
  if (!h) {
    return (
      <Card>
        <h2>Hazard not found</h2>
        <p className="muted">It may have been deleted.</p>
        <Link className="btn" href="/register">
          Back to register
        </Link>
      </Card>
    );
  }
  return <HazardView h={h} role={role} />;
}

const TIER_COLOR = ['#23885d', '#3a9f86', '#2a7fa8', '#c98a0b', '#c4603f'];

function HazardView({ h, role }: { h: Hazard; role: Role }) {
  const router = useRouter();
  const [note, setNote] = useState('');
  const [deferFor, setDeferFor] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState('');

  const init = score(h.L, h.S);
  const res = score(h.rL, h.rS);
  const checks = ethicsChecks(h);
  const blocking = blockingFailures(h);
  const isHSE = role === 'Safety officer (HSE)';
  const isStaff = role !== 'Student';
  const canDelete = role === 'Lab manager' || isHSE;
  const deferred = h.controls.filter((c) => c.status === 'Deferred');
  const sorted = [...h.controls].sort((a, b) => CONTROL_ORDER.indexOf(a.type) - CONTROL_ORDER.indexOf(b.type));

  const approve = () => {
    if (blocking.length) return;
    saveHazard(
      { ...h, status: 'Approved', review: { by: role, note, at: new Date().toISOString(), decision: 'Approved' } },
      `Approved${note ? ': ' + note : ''}`,
      role,
    );
    setNote('');
  };

  const sendBack = () => {
    if (!note.trim()) {
      setErr('Write a note telling the assessor what to fix.');
      return;
    }
    saveHazard(
      { ...h, status: 'Returned', review: { by: role, note, at: new Date().toISOString(), decision: 'Returned' } },
      `Returned for revision: ${note}`,
      role,
    );
    setNote('');
    setErr('');
  };

  const markDone = (cid: string) => {
    const c = h.controls.find((x) => x.id === cid)!;
    const nowDone = c.status !== 'Done';
    saveHazard(
      { ...h, controls: h.controls.map((x) => (x.id === cid ? { ...x, status: nowDone ? 'Done' : 'Planned', deferReason: undefined } : x)) },
      `Control ${nowDone ? 'completed' : 're-opened'}: ${c.text}`,
      role,
    );
  };

  const confirmDefer = () => {
    if (!deferFor) return;
    if (reason.trim().length < 10) {
      setErr('Give a clear reason and the interim measure (at least 10 characters).');
      return;
    }
    const c = h.controls.find((x) => x.id === deferFor)!;
    const withdraw = h.status === 'Approved';
    saveHazard(
      {
        ...h,
        status: withdraw ? 'Pending review' : h.status,
        controls: h.controls.map((x) => (x.id === deferFor ? { ...x, status: 'Deferred', deferReason: reason.trim() } : x)),
      },
      `Control deferred (${reason.trim()}): ${c.text}${withdraw ? '. Approval withdrawn; HSE must review again' : ''}`,
      role,
    );
    setDeferFor(null);
    setReason('');
    setErr('');
  };

  const remove = () => {
    if (window.confirm(`Delete ${h.ref}? This removes the assessment and its audit trail from this device.`)) {
      deleteHazard(h.id);
      router.push('/register');
    }
  };

  return (
    <div className="stack">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <div>
          <div className="eyebrow">
            {h.ref} · {h.category}
          </div>
          <h1>{h.hazard}</h1>
          <div className="row small muted">
            <StatusTag status={h.status} />
            <span>{h.location || 'No location'}</span>
            <span>· Reported by {h.reportedBy}</span>
            <span>· Updated {fmtDate(h.updatedAt)}</span>
          </div>
        </div>
        <div className="row no-print">
          {isStaff && (
            <Link className="btn" href={`/assess?id=${h.id}`}>
              {h.status === 'Reported' ? 'Start assessment' : 'Edit assessment'}
            </Link>
          )}
          {canDelete && (
            <button className="btn warn sm" onClick={remove}>
              Delete
            </button>
          )}
        </div>
      </div>

      {h.status === 'Reported' && (
        <div className="note">
          This hazard came from the anonymous report form. A staff member needs to assess it: rate it, plan controls and
          submit it for HSE review.
        </div>
      )}
      {h.status === 'Returned' && h.review && (
        <div className="alert">
          <b>Returned by {h.review.by}:</b> {h.review.note}
        </div>
      )}
      {deferred.length > 0 && (
        <div className="hint">
          <b>{deferred.length} control(s) deferred.</b> The residual rating assumes all controls are in place, so until they
          are done the real risk is closer to the initial level ({init}). This is shown openly so management and the HSE
          officer can see the effect of the cost decision.
        </div>
      )}

      <div className="grid g3">
        <Card>
          <h2>Risk rating</h2>
          <div className="row" style={{ gap: 14 }}>
            <Gem value={init} size={70} caption="Initial" />
            <b className="muted">→</b>
            <Gem value={res} size={70} caption="Residual" />
          </div>
          <p className="small" style={{ marginTop: 12 }}>
            Initial L{h.L || '–'} × S{h.S || '–'} = <b>{init || '–'}</b> <LevelTag value={init} />
            <br />
            Residual L{h.rL || '–'} × S{h.rS || '–'} = <b>{res || '–'}</b> <LevelTag value={res} />
          </p>
          {levelOf(res) && <p className="small muted">{LEVEL_ACTION[levelOf(res)!]}</p>}
        </Card>
        <Card className="span2">
          <h2>Hazard identification</h2>
          <dl className="kv">
            <dt>Work activity</dt>
            <dd>{h.activity || '—'}</dd>
            <dt>Which can cause</dt>
            <dd>{h.consequences || '—'}</dd>
            <dt>Affected stakeholders</dt>
            <dd>{h.affected.length ? h.affected.join(', ') : '—'}</dd>
            <dt>Existing controls</dt>
            <dd>{h.existingControls || '—'}</dd>
            <dt>Justification</dt>
            <dd>{h.justification || '—'}</dd>
          </dl>
        </Card>
      </div>

      <Card>
        <h2>Control measures (hierarchy order)</h2>
        {sorted.length === 0 && <p className="muted">No controls yet.</p>}
        {sorted.map((c) => (
          <div key={c.id} className="ctl-view">
            <span className="ctl-type" style={{ '--tier': TIER_COLOR[CONTROL_ORDER.indexOf(c.type)] } as CSSProperties}>
              {c.type}
            </span>
            <div className="grow">
              <div className={c.status === 'Done' ? 'done-text' : ''}>{c.text}</div>
              <div className="meta">
                <span className={'cstat ' + c.status}>{c.status}</span> · {c.owner || 'No owner'} · due {c.due || '—'}
                {c.deferReason && <> · Reason: {c.deferReason}</>}
              </div>
              {deferFor === c.id && (
                <div className="row" style={{ marginTop: 8 }}>
                  <input
                    style={{ flex: 1, minWidth: 220 }}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason (e.g. budget) and interim measure"
                    autoFocus
                  />
                  <button className="btn sm amber" onClick={confirmDefer}>
                    Confirm deferral
                  </button>
                  <button className="linkbtn" onClick={() => setDeferFor(null)}>
                    Cancel
                  </button>
                </div>
              )}
            </div>
            {isStaff && deferFor !== c.id && (
              <div className="row no-print">
                <button className="btn sm ghost" onClick={() => markDone(c.id)}>
                  {c.status === 'Done' ? 'Re-open' : 'Mark done'}
                </button>
                {c.status !== 'Deferred' && c.status !== 'Done' && (
                  <button
                    className="btn sm ghost"
                    onClick={() => {
                      setDeferFor(c.id);
                      setReason('');
                    }}
                  >
                    Defer
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {err && <div className="alert">{err}</div>}
      </Card>

      <div className="grid g2">
        <Card>
          <h2>Legal requirements and guidance</h2>
          {h.legal.length === 0 && <p className="muted">None linked yet.</p>}
          <ul className="list">
            {h.legal.map((k) => {
              const v = LEGAL[k];
              if (!v) return null;
              return (
                <li key={k}>
                  <div className="grow">
                    <b>{v.title}</b>
                    <span className={'tag ' + (v.kind === 'Legal duty' ? 'duty' : v.kind === 'Conditional duty' ? 'cond' : 'guide')}>{v.kind}</span>
                    <div className="meta">{v.text}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card>
          <h2>Ethics and compliance check</h2>
          <ChecksList checks={checks} />
        </Card>
      </div>

      <div className="grid g2">
        <Card>
          <h2>Safety officer (HSE) review</h2>
          {h.review && (
            <p className="small">
              Last decision: <b>{h.review.decision}</b> by {h.review.by} on {fmtDate(h.review.at)}
              {h.review.note && <> · “{h.review.note}”</>}
            </p>
          )}
          {h.status !== 'Pending review' ? (
            <p className="muted small">
              {h.status === 'Approved'
                ? 'This assessment is approved. Editing it or deferring a control sends it back for review.'
                : 'Review opens once the assessment is submitted.'}
            </p>
          ) : !isHSE ? (
            <div className="note">
              Only the <b>Safety officer (HSE)</b> can approve. A person checks every rating the tool calculates. Switch
              “Acting as” to try it.
            </div>
          ) : (
            <>
              {blocking.length > 0 && (
                <div className="alert">
                  Cannot approve yet: {blocking.map((b) => b.label.toLowerCase()).join('; ')}.
                </div>
              )}
              <label className="f">
                Review note
                <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What you checked on site, conditions of approval, or what to fix" />
              </label>
              <div className="row">
                <button className="btn ok" onClick={approve} disabled={blocking.length > 0}>
                  Approve
                </button>
                <button className="btn warn" onClick={sendBack}>
                  Return for revision
                </button>
              </div>
            </>
          )}
        </Card>
        <Card>
          <h2>Audit trail</h2>
          <ul className="timeline">
            {[...h.log].reverse().map((e, i) => (
              <li key={i}>
                {e.action}
                <small>
                  {fmtDate(e.at)} · {e.actor}
                </small>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
