'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { Card, ChecksList, Gem, LevelTag, Loading, ScalePicker } from '@/components/ui';
import {
  CATEGORIES,
  CONTROL_INFO,
  CONTROL_ORDER,
  LEGAL,
  LEVEL_ACTION,
  LIKELIHOOD,
  OWNERS,
  SEVERITY,
  STAKEHOLDERS,
  TEMPLATES,
  ethicsChecks,
  levelOf,
  score,
  templateFor,
  type LegalKind,
  type Template,
} from '@/lib/hirarc';
import { hazardsStore, newId, nextRef, roleStore, saveHazard } from '@/lib/store';
import type { Category, Control, ControlStatus, ControlType, Hazard, Role } from '@/lib/types';

export default function AssessPage() {
  return (
    <Suspense fallback={<Loading />}>
      <AssessLoader />
    </Suspense>
  );
}

function AssessLoader() {
  const id = useSearchParams().get('id');
  const list = hazardsStore.use();
  const role = roleStore.use();
  if (!list || !role) return <Loading />;
  const existing = id ? list.find((h) => h.id === id) : undefined;
  if (id && !existing) {
    return (
      <Card>
        <h2>Assessment not found</h2>
        <Link className="btn" href="/register">
          Back to register
        </Link>
      </Card>
    );
  }
  if (role === 'Student') {
    return (
      <Card>
        <h2>Students report hazards; staff assess them</h2>
        <p className="muted">
          Change “Acting as” to a staff role to complete a full HIRARC assessment, or use the anonymous report form.
        </p>
        <Link className="btn" href="/report">
          Report a hazard
        </Link>
      </Card>
    );
  }
  return <AssessForm key={existing?.id ?? 'new'} initial={existing} list={list} role={role} />;
}

function blank(ref: string, role: Role): Hazard {
  const now = new Date().toISOString();
  return {
    id: newId(),
    ref,
    createdAt: now,
    updatedAt: now,
    activity: '',
    location: '',
    hazard: '',
    category: 'Physical',
    consequences: '',
    affected: [],
    existingControls: '',
    L: 0,
    S: 0,
    justification: '',
    controls: [],
    rL: 0,
    rS: 0,
    legal: [],
    status: 'Draft',
    reportedBy: role,
    log: [],
  };
}

const STEPS = ['Identify hazard', 'Assess risk', 'Control risk', 'Law & ethics'];
const KINDS: LegalKind[] = ['Legal duty', 'Conditional duty', 'Guidance'];

function AssessForm({ initial, list, role }: { initial?: Hazard; list: Hazard[]; role: Role }) {
  const router = useRouter();
  const [h, setH] = useState<Hazard>(() => (initial ? structuredClone(initial) : blank(nextRef(list), role)));
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState('');

  const set = <K extends keyof Hazard>(k: K, v: Hazard[K]) => setH((p) => ({ ...p, [k]: v }));
  const tpl = templateFor(h.template);
  const checks = useMemo(() => ethicsChecks(h), [h]);
  const blocking = checks.filter((c) => !c.ok && c.blocking);
  const init = score(h.L, h.S);
  const res = score(h.rL, h.rS);
  const lvl = levelOf(init);

  // Keep anything a person already wrote (e.g. a student's own report); only switching
  // between templates replaces template text.
  const applyTemplate = (t: Template) =>
    setH((p) => {
      const keep = (v: string) => !p.template && v.trim() !== '';
      return {
        ...p,
        template: t.key,
        category: t.category,
        activity: keep(p.activity) ? p.activity : t.activity,
        hazard: keep(p.hazard) ? p.hazard : t.hazard,
        consequences: keep(p.consequences) ? p.consequences : t.consequences,
        affected: Array.from(new Set([...(p.template ? [] : p.affected), ...t.affected])),
        existingControls: keep(p.existingControls) ? p.existingControls : t.existingControls,
        legal: Array.from(new Set([...p.legal, ...t.legal])),
      };
    });

  const addControl = (type: ControlType, text = '') =>
    setH((p) => ({ ...p, controls: [...p.controls, { id: newId(), type, text, owner: '', due: '', status: 'Planned' }] }));
  const updControl = (id: string, patch: Partial<Control>) =>
    setH((p) => ({ ...p, controls: p.controls.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const delControl = (id: string) => setH((p) => ({ ...p, controls: p.controls.filter((c) => c.id !== id) }));
  const toggle = (k: 'affected' | 'legal', v: string) =>
    setH((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));

  const save = (kind: 'draft' | 'submit') => {
    if (!h.hazard.trim()) {
      setMsg('Describe the hazard before saving.');
      setStep(0);
      return;
    }
    if (kind === 'submit' && blocking.length) {
      setMsg('Before submitting, fix: ' + blocking.map((b) => b.label.toLowerCase()).join('; ') + '.');
      setStep(3);
      return;
    }
    const wasApproved = initial?.status === 'Approved';
    let action =
      kind === 'submit'
        ? initial && initial.status !== 'Reported' && initial.status !== 'Draft'
          ? 'Resubmitted for HSE review'
          : 'Submitted for HSE review'
        : initial
          ? initial.status === 'Reported'
            ? 'Assessment started from hazard report'
            : 'Saved changes'
          : 'Created draft';
    if (wasApproved) action += ' (edited after approval, so HSE must review again)';
    const saved = saveHazard({ ...h, status: kind === 'submit' ? 'Pending review' : 'Draft' }, action, role);
    router.push(`/hazard?id=${saved.id}`);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">
            {initial ? (initial.status === 'Reported' ? 'Assess reported hazard' : 'Edit assessment') : 'New assessment'} · {h.ref}
          </div>
          <h1>{h.hazard || 'Untitled hazard'}</h1>
          {initial?.status === 'Reported' && (
            <p className="muted small">
              Reported by {initial.reportedBy} · {initial.location}
            </p>
          )}
        </div>
      </div>

      <div className="steps no-print">
        {STEPS.map((s, i) => (
          <button key={s} className={i === step ? 'on' : ''} onClick={() => setStep(i)}>
            <b>{i + 1}</b>
            {s}
          </button>
        ))}
      </div>

      <div className="assess-layout">
        <div className="stack">
          {step === 0 && (
            <>
              <Card>
                <h2>
                  Start from a case-study hazard <span className="muted">(optional)</span>
                </h2>
                <div className="tpl-grid">
                  {TEMPLATES.map((t) => (
                    <button key={t.key} type="button" className={'tpl' + (h.template === t.key ? ' on' : '')} onClick={() => applyTemplate(t)}>
                      <small>{t.category}</small>
                      <b>{t.title}</b>
                    </button>
                  ))}
                </div>
              </Card>
              <Card>
                <h2>1 · Hazard identification</h2>
                <div className="grid g2" style={{ gap: '0 14px' }}>
                  <label className="f">
                    Work activity
                    <input value={h.activity} onChange={(e) => set('activity', e.target.value)} placeholder="e.g. Installing and connecting new computers" />
                  </label>
                  <label className="f">
                    Location
                    <input value={h.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Computer Lab 2, row C" />
                  </label>
                </div>
                <div className="grid g2" style={{ gap: '0 14px' }}>
                  <label className="f">
                    Hazard <span className="req">*</span>
                    <input value={h.hazard} onChange={(e) => set('hazard', e.target.value)} placeholder="What could cause harm?" />
                  </label>
                  <label className="f">
                    Category
                    <select value={h.category} onChange={(e) => set('category', e.target.value as Category)}>
                      {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="f">
                  Which can cause (possible consequences)
                  <textarea rows={3} value={h.consequences} onChange={(e) => set('consequences', e.target.value)} />
                </label>
                <div className="f">
                  Affected stakeholders <span className="muted">(groups only; no names)</span>
                  <div className="toggles">
                    {STAKEHOLDERS.map((s) => (
                      <button type="button" key={s} className={'tog' + (h.affected.includes(s) ? ' on' : '')} onClick={() => toggle('affected', s)}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="f">
                  Existing risk controls
                  <textarea rows={2} value={h.existingControls} onChange={(e) => set('existingControls', e.target.value)} />
                </label>
              </Card>
            </>
          )}

          {step === 1 && (
            <Card>
              <h2>2 · Risk assessment</h2>
              <p className="muted small">
                Risk = Likelihood × Severity (DOSH HIRARC 2008). You choose the ratings; the tool never sets them
                for you.
              </p>
              <h3>Likelihood (L)</h3>
              <ScalePicker items={LIKELIHOOD} value={h.L} onChange={(v) => set('L', v)} />
              <h3>Severity (S)</h3>
              <ScalePicker items={SEVERITY} value={h.S} onChange={(v) => set('S', v)} />
              {tpl && (
                <div className="hint">
                  <b>Case-study reference:</b> L{tpl.hint.L} × S{tpl.hint.S} = {tpl.hint.L * tpl.hint.S}. {tpl.hint.why}{' '}
                  <em>For reference only. Rate what you actually see on site.</em>
                </div>
              )}
              <label className="f" style={{ marginTop: 14 }}>
                Justification of ratings <span className="req">*</span>
                <textarea
                  rows={4}
                  value={h.justification}
                  onChange={(e) => set('justification', e.target.value)}
                  placeholder="Why this likelihood? Why this severity? What did you observe?"
                />
              </label>
              <div className="risk-result">
                <Gem value={init} size={76} />
                <div>
                  <LevelTag value={init} />
                  <p>{lvl ? LEVEL_ACTION[lvl] : 'Choose both a likelihood and a severity rating.'}</p>
                </div>
              </div>
            </Card>
          )}

          {step === 2 && (
            <>
              <Card>
                <h2>3 · Risk control: hierarchy of controls</h2>
                <p className="muted small">
                  Work from the top (most effective) down. Administrative controls and PPE should support
                  higher-order controls, not replace them.
                </p>
                {CONTROL_ORDER.map((t, i) => {
                  const mine = h.controls.filter((c) => c.type === t);
                  const sugg = (tpl?.controls ?? []).filter((s) => s.type === t && !h.controls.some((c) => c.text === s.text));
                  return (
                    <div key={t} className={`tier tier-${i}`}>
                      <div className="tier-head">
                        <span className="n">{i + 1}</span>
                        <div>
                          <b>{t}</b>
                          <small>{CONTROL_INFO[t]}</small>
                        </div>
                        <button type="button" className="btn sm ghost" onClick={() => addControl(t)}>
                          + Add
                        </button>
                      </div>
                      {sugg.map((s) => (
                        <button type="button" key={s.text} className="sugg" onClick={() => addControl(t, s.text)}>
                          + Suggested: {s.text}
                        </button>
                      ))}
                      {mine.map((c) => (
                        <ControlRow key={c.id} c={c} onChange={(p) => updControl(c.id, p)} onRemove={() => delControl(c.id)} />
                      ))}
                    </div>
                  );
                })}
              </Card>
              <Card>
                <h2>Residual risk (after controls are in place)</h2>
                <div className="grid g2" style={{ gap: '0 14px' }}>
                  <label className="f">
                    Residual likelihood
                    <select value={h.rL} onChange={(e) => set('rL', Number(e.target.value))}>
                      <option value={0}>Select…</option>
                      {LIKELIHOOD.map((x) => (
                        <option key={x.v} value={x.v}>
                          {x.v}: {x.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="f">
                    Residual severity
                    <select value={h.rS} onChange={(e) => set('rS', Number(e.target.value))}>
                      <option value={0}>Select…</option>
                      {SEVERITY.map((x) => (
                        <option key={x.v} value={x.v}>
                          {x.v}: {x.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="risk-result">
                  <Gem value={init} size={60} caption="Initial" />
                  <b className="muted">→</b>
                  <Gem value={res} size={60} caption="Residual" />
                  <div>
                    <LevelTag value={res} />
                    <p>{levelOf(res) ? LEVEL_ACTION[levelOf(res)!] : 'Rate the risk that remains after the controls.'}</p>
                  </div>
                </div>
                {res > init && init > 0 && <div className="alert">Residual risk cannot be higher than the initial risk. Check the ratings.</div>}
                {levelOf(res) === 'High' && (
                  <div className="alert">Residual risk is still High. The Safety officer cannot approve this until it is reduced.</div>
                )}
                {h.controls.some((c) => c.status === 'Deferred') && (
                  <div className="hint">
                    Some controls are deferred. The residual rating assumes every control is done, so the real risk is
                    higher until they are.
                  </div>
                )}
              </Card>
            </>
          )}

          {step === 3 && (
            <>
              <Card>
                <h2>4a · Legal requirements and guidance</h2>
                <p className="muted small">
                  <span className="tag duty">Legal duty</span> is mandatory. <span className="tag cond">Conditional duty</span> applies
                  only when the conditions are met. <span className="tag guide">Guidance</span> is recommended good practice.
                </p>
                {KINDS.map((kind) => (
                  <div key={kind}>
                    <h3>{kind}</h3>
                    <div className="legal-list">
                      {Object.entries(LEGAL)
                        .filter(([, v]) => v.kind === kind)
                        .map(([k, v]) => (
                          <label key={k} className={'legal' + (h.legal.includes(k) ? ' on' : '')}>
                            <input type="checkbox" checked={h.legal.includes(k)} onChange={() => toggle('legal', k)} />
                            <span>
                              <b>{v.title}</b>
                              {tpl?.legal.includes(k) && <span className="tag sugg-tag">suggested</span>}
                              <small>{v.text}</small>
                            </span>
                          </label>
                        ))}
                    </div>
                  </div>
                ))}
              </Card>
              <Card>
                <h2>4b · Ethics and compliance check</h2>
                <p className="muted small">
                  Every check marked ✕ must pass before the assessment can be submitted. Checks marked ! are warnings for the
                  reviewer.
                </p>
                <ChecksList checks={checks} />
              </Card>
            </>
          )}

          {msg && <div className="alert">{msg}</div>}

          <div className="actions no-print">
            {step > 0 && (
              <button className="btn ghost" onClick={() => setStep(step - 1)}>
                ← Back
              </button>
            )}
            {step < 3 && (
              <button className="btn" onClick={() => setStep(step + 1)}>
                Next: {STEPS[step + 1]} →
              </button>
            )}
            <span className="spacer" />
            <button className="btn ghost" onClick={() => save('draft')}>
              Save draft
            </button>
            <button className="btn ok" onClick={() => save('submit')} disabled={step === 3 && blocking.length > 0}>
              Submit for HSE review
            </button>
          </div>
        </div>

        <aside>
          <Card>
            <div className="eyebrow">{h.ref} · live summary</div>
            <div className="row" style={{ margin: '12px 0' }}>
              <Gem value={init} size={64} caption="Initial" />
              <b className="muted">→</b>
              <Gem value={res} size={64} caption="Residual" />
            </div>
            <p className="small muted" style={{ marginBottom: 6 }}>
              {h.controls.length} control(s) · {h.legal.length} legal/guidance link(s)
            </p>
            <div className="compact">
              <ChecksList checks={checks} />
            </div>
            <p className="small" style={{ marginTop: 10, marginBottom: 0 }}>
              {blocking.length === 0 ? (
                <b style={{ color: 'var(--low)' }}>Ready to submit for HSE review.</b>
              ) : (
                <span className="muted">{blocking.length} item(s) left before submitting.</span>
              )}
            </p>
          </Card>
        </aside>
      </div>
    </>
  );
}

function ControlRow({ c, onChange, onRemove }: { c: Control; onChange: (p: Partial<Control>) => void; onRemove: () => void }) {
  return (
    <div className="ctl">
      <input value={c.text} onChange={(e) => onChange({ text: e.target.value })} placeholder="Describe the control" aria-label="Control" />
      <select value={c.owner} onChange={(e) => onChange({ owner: e.target.value })} aria-label="Owner">
        <option value="">Owner (role)…</option>
        {OWNERS.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <input type="date" value={c.due} onChange={(e) => onChange({ due: e.target.value })} aria-label="Due date" />
      <select value={c.status} onChange={(e) => onChange({ status: e.target.value as ControlStatus })} aria-label="Status">
        <option>Planned</option>
        <option>Done</option>
        <option>Deferred</option>
      </select>
      <button type="button" className="x" onClick={onRemove} aria-label="Remove control">
        ×
      </button>
      {c.status === 'Deferred' && (
        <input
          className="full"
          value={c.deferReason ?? ''}
          onChange={(e) => onChange({ deferReason: e.target.value })}
          placeholder="Why is this deferred, and what interim measure is in place? (required)"
        />
      )}
    </div>
  );
}
