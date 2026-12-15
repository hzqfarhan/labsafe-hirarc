import type { Metadata } from 'next';
import { LowPolyPanel } from '@/components/LowPoly';
import { Card, Gem } from '@/components/ui';
import { CONTROL_INFO, CONTROL_ORDER, ETHICS_PRINCIPLES, LEGAL, LEVEL_ACTION, LIKELIHOOD, SEVERITY } from '@/lib/hirarc';

export const metadata: Metadata = { title: 'Guide' };

const TIER = ['#23885d', '#3a9f86', '#2a7fa8', '#c98a0b', '#c4603f'];

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const t = amt > 0 ? 255 : 0;
  const a = Math.abs(amt);
  const f = (c: number) => Math.round(c + (t - c) * a);
  return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

/** Inverted low-poly pyramid: widest (most effective) at the top. */
function Pyramid() {
  const top = 10;
  const bottom = 330;
  const band = (bottom - top) / 5;
  const half = (y: number) => (190 * (bottom - y)) / (bottom - top);
  return (
    <svg viewBox="0 0 400 340" width="100%" role="img" aria-label="Hierarchy of controls pyramid">
      {CONTROL_ORDER.map((t, i) => {
        const y1 = top + band * i;
        const y2 = y1 + band;
        const tl = [200 - half(y1), y1];
        const tr = [200 + half(y1), y1];
        const br = [200 + half(y2), y2];
        const bl = [200 - half(y2), y2];
        const tm = [200 + (i % 2 ? 18 : -22), y1];
        const tris = i === 4 ? [[tl, tr, bl]] : [[tl, tm, bl], [tm, br, bl], [tm, tr, br]];
        const shades = [0.18, -0.06, 0.06];
        return (
          <g key={t}>
            {tris.map((p, j) => {
              const c = shade(TIER[i], shades[j]);
              return <polygon key={j} points={p.map((q) => q.join(',')).join(' ')} fill={c} stroke={c} strokeWidth={0.8} />;
            })}
            <text x="200" y={y1 + band / 2} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontWeight={800} fontSize={i >= 3 ? 12 : 16}>
              {t}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export default function GuidePage() {
  const kinds = ['Legal duty', 'Conditional duty', 'Guidance'] as const;
  return (
    <div className="stack">
      <LowPolyPanel tone="sunset" seed={21}>
        <div className="eyebrow" style={{ color: '#fff4ea' }}>
          How the tool works
        </div>
        <h1>HIRARC, the law and ethics: a quick guide</h1>
        <p>
          The method follows the DOSH Guidelines for HIRARC (2008). Legal duties come from OSHA 1994 and EQA 1974, and the
          design follows the IEEE-CS/ACM Software Engineering Code of Ethics.
        </p>
      </LowPolyPanel>

      <Card>
        <h2>Workflow</h2>
        <ol className="small" style={{ margin: 0, paddingLeft: 18 }}>
          <li>
            <b>Report:</b> anyone scans the lab QR code and reports a hazard anonymously.
          </li>
          <li>
            <b>Identify:</b> staff describe the activity, hazard, consequences and affected groups, or start from a
            case-study template.
          </li>
          <li>
            <b>Assess:</b> staff choose a likelihood and severity and write a justification. The tool calculates L × S and the
            risk level.
          </li>
          <li>
            <b>Control:</b> controls are planned in hierarchy order, each with an owning role and a due date, then the
            residual risk is rated.
          </li>
          <li>
            <b>Check:</b> the tool checks the law and ethics rules: privacy, justification, accountability, open
            deferrals, and that no High residual risk remains.
          </li>
          <li>
            <b>Approve:</b> the Safety officer (HSE) reviews and approves the assessment or returns it. Every action goes
            in the audit trail.
          </li>
          <li>
            <b>Monitor:</b> controls are marked done or deferred. Deferring a control withdraws the approval, and the
            worksheet can be exported for records.
          </li>
        </ol>
      </Card>

      <div className="grid g2">
        <Card>
          <h2>Likelihood (L)</h2>
          <table className="simple">
            <tbody>
              {LIKELIHOOD.map((x) => (
                <tr key={x.v}>
                  <td>
                    <b>{x.v}</b>
                  </td>
                  <td>
                    <b>{x.label}</b>
                  </td>
                  <td>{x.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card>
          <h2>Severity (S)</h2>
          <table className="simple">
            <tbody>
              {SEVERITY.map((x) => (
                <tr key={x.v}>
                  <td>
                    <b>{x.v}</b>
                  </td>
                  <td>
                    <b>{x.label}</b>
                  </td>
                  <td>{x.desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Card>
        <h2>Risk = L × S</h2>
        <div className="grid g3">
          {(
            [
              [20, 'High', '15–25'],
              [9, 'Medium', '5–12'],
              [3, 'Low', '1–4'],
            ] as const
          ).map(([v, l, range]) => (
            <div key={l} className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
              <Gem value={v} size={58} />
              <div>
                <b>
                  {l} ({range})
                </b>
                <p className="small muted">{LEVEL_ACTION[l]}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2>Hierarchy of controls</h2>
        <div className="pyramid-wrap">
          <Pyramid />
          <table className="simple">
            <tbody>
              {CONTROL_ORDER.map((t, i) => (
                <tr key={t}>
                  <td style={{ width: 28 }}>
                    <b style={{ color: TIER[i] }}>{i + 1}</b>
                  </td>
                  <td>
                    <b>{t}</b>
                    <div className="small muted">{CONTROL_INFO[t]}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2>Legal obligations vs recommended practice</h2>
        <table className="simple">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Type</th>
              <th>What it requires</th>
            </tr>
          </thead>
          <tbody>
            {kinds.flatMap((kind) =>
              Object.entries(LEGAL)
                .filter(([, v]) => v.kind === kind)
                .map(([k, v]) => (
                  <tr key={k}>
                    <td>
                      <b>{v.title}</b>
                    </td>
                    <td>
                      <span className={'tag ' + (kind === 'Legal duty' ? 'duty' : kind === 'Conditional duty' ? 'cond' : 'guide')} style={{ marginLeft: 0 }}>
                        {kind}
                      </span>
                    </td>
                    <td>{v.text}</td>
                  </tr>
                )),
            )}
          </tbody>
        </table>
      </Card>

      <Card>
        <h2>Ethical principles built into the tool</h2>
        <table className="simple">
          <thead>
            <tr>
              <th>Principle</th>
              <th>How the tool applies it</th>
            </tr>
          </thead>
          <tbody>
            {ETHICS_PRINCIPLES.map((p) => (
              <tr key={p.name}>
                <td>
                  <b>{p.name}</b>
                </td>
                <td>{p.how}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted" style={{ marginTop: 10, marginBottom: 0 }}>
          Numbers in brackets refer to clauses of the IEEE-CS/ACM Software Engineering Code of Ethics and Professional Practice
          (v5.2).
        </p>
      </Card>
    </div>
  );
}
