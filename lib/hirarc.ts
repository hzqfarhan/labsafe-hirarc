import type { Category, ControlType, Hazard, Level, Role } from './types';

/* ------------------------------------------------------------------ */
/* DOSH HIRARC (2008) rating scales                                     */
/* ------------------------------------------------------------------ */

export type ScaleItem = { v: number; label: string; desc: string };

export const LIKELIHOOD: ScaleItem[] = [
  { v: 5, label: 'Most likely', desc: 'Expected to occur frequently' },
  { v: 4, label: 'Possible', desc: 'Has a reasonable possibility of occurring' },
  { v: 3, label: 'Conceivable', desc: 'Could occur at some time' },
  { v: 2, label: 'Remote', desc: 'Unlikely but possible' },
  { v: 1, label: 'Inconceivable', desc: 'Extremely unlikely' },
];

export const SEVERITY: ScaleItem[] = [
  { v: 5, label: 'Catastrophic', desc: 'Multiple fatalities or extremely severe consequences' },
  { v: 4, label: 'Fatal', desc: 'Fatality' },
  { v: 3, label: 'Serious', desc: 'Serious injury or permanent disability' },
  { v: 2, label: 'Minor', desc: 'Injury needing medical treatment or temporary disability' },
  { v: 1, label: 'Negligible', desc: 'Minor injury needing first aid only' },
];

export function score(L: number, S: number): number {
  return L > 0 && S > 0 ? L * S : 0;
}

/** DOSH (2008) example matrix: 1–4 Low, 5–12 Medium, 15–25 High. */
export function levelOf(sc: number): Level | null {
  if (!sc) return null;
  if (sc >= 15) return 'High';
  if (sc >= 5) return 'Medium';
  return 'Low';
}

export const LEVEL_ACTION: Record<Level, string> = {
  High: 'Immediate action required. Stop or restrict the activity until the risk is reduced.',
  Medium: 'Plan and apply control measures; use interim measures while permanent controls are put in place.',
  Low: 'Risk is acceptable. Further reduction may not be needed, but keep it under review.',
};

/* ------------------------------------------------------------------ */
/* Hierarchy of controls                                               */
/* ------------------------------------------------------------------ */

export const CONTROL_ORDER: ControlType[] = ['Elimination', 'Substitution', 'Engineering', 'Administrative', 'PPE'];
export const HIGHER_ORDER: ControlType[] = ['Elimination', 'Substitution', 'Engineering'];

export const CONTROL_INFO: Record<ControlType, string> = {
  Elimination: 'Remove the hazard completely. Most effective.',
  Substitution: 'Replace it with something less hazardous.',
  Engineering: 'Isolate people from the hazard with physical changes.',
  Administrative: 'Change the way people work: procedures, training, signage, schedules.',
  PPE: 'Protect the individual. Last line of defence.',
};

export const CATEGORIES: Category[] = ['Electrical', 'Physical', 'Ergonomic', 'Environmental', 'Fire', 'Psychosocial'];

export const STAKEHOLDERS = [
  'Students',
  'Technical staff',
  'Academic staff',
  'Cleaning & maintenance',
  'E-waste contractors',
  'Visitors',
  'University management',
  'Environment & community',
];

export const ROLES: Role[] = ['Technical staff', 'Safety officer (HSE)', 'Lab manager', 'Student'];

/** Owners are roles or organisations, never named individuals. */
export const OWNERS = [
  'Technical staff',
  'IT Lab Manager',
  'Safety officer (HSE)',
  'University management',
  'Procurement office',
  'Competent electrician',
  'Licensed e-waste contractor',
  'Academic staff',
];

/* ------------------------------------------------------------------ */
/* Legal requirements vs recommended practice                          */
/* ------------------------------------------------------------------ */

export type LegalKind = 'Legal duty' | 'Conditional duty' | 'Guidance';

export const LEGAL: Record<string, { title: string; text: string; kind: LegalKind }> = {
  'osha-s15': {
    title: 'OSHA 1994, s.15',
    text: 'Employer must ensure, so far as is practicable, the safety, health and welfare of employees at work.',
    kind: 'Legal duty',
  },
  'osha-s17': {
    title: 'OSHA 1994, s.17',
    text: 'Duty to protect people other than employees (students, visitors) affected by the work.',
    kind: 'Legal duty',
  },
  'osha-s18b': {
    title: 'OSHA 1994, s.18B',
    text: 'Employer must carry out a risk assessment and put risk control measures in place.',
    kind: 'Legal duty',
  },
  'osha-s24': {
    title: 'OSHA 1994, s.24',
    text: 'Employees must take reasonable care of their own and others’ safety and use the equipment provided.',
    kind: 'Legal duty',
  },
  'eqa-s34b': {
    title: 'EQA 1974, s.34B',
    text: 'Scheduled wastes may only be disposed of at prescribed premises. No dumping with general waste.',
    kind: 'Legal duty',
  },
  'swr-2005': {
    title: 'EQ (Scheduled Wastes) Regulations 2005',
    text: 'E-waste (SW110): notify DOE, store safely, label, keep an inventory and send it to a licensed facility.',
    kind: 'Legal duty',
  },
  'elec-1994': {
    title: 'Electricity Regulations 1994',
    text: 'Electrical installation work must be done by competent persons.',
    kind: 'Legal duty',
  },
  'eeca-2024': {
    title: 'Energy Efficiency and Conservation Act 2024 (Act 861)',
    text: 'Energy management duties apply only if the premises exceeds the energy-use threshold.',
    kind: 'Conditional duty',
  },
  'dosh-hirarc': {
    title: 'DOSH HIRARC Guidelines 2008',
    text: 'Method for likelihood × severity rating and the hierarchy of controls.',
    kind: 'Guidance',
  },
  'dosh-dse': {
    title: 'DOSH Guidelines for Display Screen Equipment 2024',
    text: 'Workstation set-up, screen position, rest breaks for prolonged computer use.',
    kind: 'Guidance',
  },
  'dosh-ergo': {
    title: 'DOSH Ergonomics Risk Assessment Guidelines 2017',
    text: 'Screening and assessment of ergonomic risk factors.',
    kind: 'Guidance',
  },
  'dosh-mh': {
    title: 'DOSH Manual Handling Guidelines 2018',
    text: 'Safe lifting, team lifts, mechanical aids.',
    kind: 'Guidance',
  },
  'iso-45001': {
    title: 'ISO 45001:2018',
    text: 'OH&S management system: worker participation, monitoring and continual improvement.',
    kind: 'Guidance',
  },
};

/* ------------------------------------------------------------------ */
/* Case-study hazard templates                                         */
/* ------------------------------------------------------------------ */

export interface Template {
  key: string;
  title: string;
  category: Category;
  activity: string;
  hazard: string;
  consequences: string;
  affected: string[];
  existingControls: string;
  legal: string[];
  hint: { L: number; S: number; why: string };
  controls: { type: ControlType; text: string }[];
}

export const TEMPLATES: Template[] = [
  {
    key: 'cables',
    title: 'Loose electrical cables',
    category: 'Electrical',
    activity: 'Installing and connecting new computers',
    hazard: 'Loose electrical cables across walkways',
    consequences: 'Trips and falls causing bruises, sprains or fractures; damaged cables may cause electric shock or fire.',
    affected: ['Students', 'Technical staff', 'Academic staff', 'Cleaning & maintenance'],
    existingControls: 'None documented. Cables are laid temporarily during installation.',
    legal: ['osha-s15', 'osha-s17', 'osha-s18b', 'elec-1994', 'dosh-hirarc'],
    hint: { L: 4, S: 2, why: 'Many temporary connections across 100 workstations. Injuries usually need treatment but are not permanent.' },
    controls: [
      { type: 'Elimination', text: 'Plan the desk layout so no cable crosses a walkway (power fed from under-desk or floor boxes)' },
      { type: 'Substitution', text: 'Use wireless keyboards and mice to reduce loose peripheral cables' },
      { type: 'Engineering', text: 'Install cable trays / trunking under desks' },
      { type: 'Engineering', text: 'Use floor cable protectors where a crossing cannot be avoided' },
      { type: 'Administrative', text: 'Cordon off and sign the area during installation' },
      { type: 'Administrative', text: 'Weekly walkway inspection logged in this tool' },
    ],
  },
  {
    key: 'manual',
    title: 'Manual handling of equipment',
    category: 'Physical',
    activity: 'Removing 100 old computers and moving new equipment',
    hazard: 'Manual handling of heavy or awkward computer equipment',
    consequences: 'Back injury, muscle strain and musculoskeletal disorders; dropped equipment.',
    affected: ['Technical staff', 'E-waste contractors'],
    existingControls: 'Staff carry units by hand.',
    legal: ['osha-s15', 'osha-s18b', 'osha-s24', 'dosh-mh', 'dosh-hirarc'],
    hint: { L: 3, S: 3, why: 'Repeated lifting of 100+ units is conceivable to cause injury; back injuries can be serious.' },
    controls: [
      { type: 'Elimination', text: 'Ask the supplier to deliver and position units at each desk' },
      { type: 'Engineering', text: 'Provide trolleys and lifting aids' },
      { type: 'Administrative', text: 'Team lifting for heavy or awkward items' },
      { type: 'Administrative', text: 'Manual handling briefing before the upgrade starts' },
      { type: 'Administrative', text: 'Phase the work in shifts so staff are not rushed' },
      { type: 'PPE', text: 'Safety shoes and gloves when moving equipment' },
    ],
  },
  {
    key: 'ergonomics',
    title: 'Poor workstation ergonomics',
    category: 'Ergonomic',
    activity: 'Prolonged computer use during lab sessions',
    hazard: 'Poor workstation ergonomics and prolonged screen use',
    consequences: 'Neck and back pain, wrist strain, eye strain and fatigue.',
    affected: ['Students', 'Technical staff', 'Academic staff'],
    existingControls: 'Fixed-height chairs; monitors placed directly on the desk.',
    legal: ['osha-s15', 'osha-s17', 'dosh-dse', 'dosh-ergo'],
    hint: { L: 4, S: 2, why: 'Already reported in the case study; effects are usually treatable and temporary.' },
    controls: [
      { type: 'Substitution', text: 'Replace fixed chairs with adjustable ergonomic chairs' },
      { type: 'Engineering', text: 'Monitor arms or stands at eye level' },
      { type: 'Engineering', text: 'Anti-glare screens and adequate lighting' },
      { type: 'Administrative', text: '20-20-20 rule reminders and a break every hour' },
      { type: 'Administrative', text: 'Ergonomics briefing at the first lab session' },
    ],
  },
  {
    key: 'ewaste',
    title: 'E-waste and old batteries',
    category: 'Environmental',
    activity: 'Storing and disposing of old computers, components and batteries',
    hazard: 'E-waste including lithium batteries (scheduled waste SW110)',
    consequences: 'Soil and water contamination; battery leakage or fire; legal penalty for improper disposal.',
    affected: ['Technical staff', 'Cleaning & maintenance', 'E-waste contractors', 'Environment & community', 'University management'],
    existingControls: 'Old units piled in a store room; no documented procedure.',
    legal: ['eqa-s34b', 'swr-2005', 'osha-s15', 'iso-45001'],
    hint: { L: 3, S: 3, why: 'With no SOP, mishandling is conceivable; contamination or battery fire is serious.' },
    controls: [
      { type: 'Elimination', text: 'Send all e-waste to a DOE-licensed recovery facility; nothing goes into general waste' },
      { type: 'Engineering', text: 'Dedicated, ventilated, labelled e-waste store; battery terminals taped; fire-resistant bins' },
      { type: 'Administrative', text: 'Write an e-waste SOP: inventory, labelling, storage limit, data wiping' },
      { type: 'Administrative', text: 'Keep inventory and consignment records for every batch' },
      { type: 'PPE', text: 'Gloves and goggles when handling damaged batteries' },
    ],
  },
  {
    key: 'power',
    title: 'Electrical overload (AI workstations)',
    category: 'Fire',
    activity: 'Running new AI / GPU workstations',
    hazard: 'Higher electrical load on existing circuits',
    consequences: 'Overloaded circuits, overheating and fire; higher energy use and emissions.',
    affected: ['Students', 'Technical staff', 'University management', 'Environment & community'],
    existingControls: 'Existing power points and extension strips.',
    legal: ['osha-s15', 'osha-s18b', 'elec-1994', 'eeca-2024'],
    hint: { L: 2, S: 4, why: 'Overload is unlikely if circuits are checked, but a fire could be fatal.' },
    controls: [
      { type: 'Elimination', text: 'Remove daisy-chained extension strips' },
      { type: 'Substitution', text: 'Choose energy-efficient models with lower rated power' },
      { type: 'Engineering', text: 'Competent electrician checks circuit capacity and adds dedicated circuits' },
      { type: 'Engineering', text: 'Smart power strips with after-hours auto shut-down' },
      { type: 'Administrative', text: 'Monthly energy monitoring against the pre-upgrade baseline' },
    ],
  },
  {
    key: 'fatigue',
    title: 'Deadline pressure and fatigue',
    category: 'Psychosocial',
    activity: 'Rushed upgrade under a tight deadline and budget',
    hazard: 'Work pressure and fatigue among technical staff',
    consequences: 'Errors and accidents during installation; burnout.',
    affected: ['Technical staff'],
    existingControls: 'Overtime to meet the deadline.',
    legal: ['osha-s15', 'osha-s18b', 'iso-45001'],
    hint: { L: 4, S: 2, why: 'Management wants the upgrade done quickly, so fatigue is likely; effects are usually reversible.' },
    controls: [
      { type: 'Elimination', text: 'Phase the upgrade lab by lab instead of all labs at once' },
      { type: 'Administrative', text: 'Limit overtime and enforce rest breaks' },
      { type: 'Administrative', text: 'Anonymous wellbeing check-in through this tool' },
    ],
  },
];

export function templateFor(key?: string): Template | undefined {
  return key ? TEMPLATES.find((t) => t.key === key) : undefined;
}

/* ------------------------------------------------------------------ */
/* Ethics & compliance checks                                          */
/* ------------------------------------------------------------------ */

const PII_PATTERNS: { name: string; re: RegExp }[] = [
  { name: 'email address', re: /[\w.+-]+@[\w-]+\.[\w.-]+/ },
  { name: 'IC number', re: /\b\d{6}-?\d{2}-?\d{4}\b/ },
  { name: 'phone number', re: /(?:\+?60|\b0)1\d[- ]?\d{3,4}[- ]?\d{4}\b/ },
  { name: 'matric / staff number', re: /\b[A-Z]{2}\d{6}\b/i },
];

export function findPIIText(text: string): string[] {
  return PII_PATTERNS.filter((p) => p.re.test(text)).map((p) => p.name);
}

export function findPII(h: Hazard): string[] {
  const text = [
    h.activity,
    h.location,
    h.hazard,
    h.consequences,
    h.existingControls,
    h.justification,
    ...h.controls.map((c) => `${c.text} ${c.owner} ${c.deferReason ?? ''}`),
  ].join('\n');
  return findPIIText(text);
}

export interface Check {
  id: string;
  label: string;
  ok: boolean;
  blocking: boolean;
  detail: string;
  principle: string;
}

export function ethicsChecks(h: Hazard): Check[] {
  const init = score(h.L, h.S);
  const res = score(h.rL, h.rS);
  const lvl = levelOf(init);
  const rlvl = levelOf(res);
  const pii = findPII(h);
  const higher = h.controls.some((c) => HIGHER_ORDER.includes(c.type));
  const deferredNoReason = h.controls.filter((c) => c.status === 'Deferred' && !(c.deferReason ?? '').trim());
  const unowned = h.controls.filter((c) => !c.owner || !c.due);
  const empty = h.controls.filter((c) => !c.text.trim());

  return [
    {
      id: 'rated',
      label: 'Likelihood and severity rated',
      ok: init > 0,
      blocking: true,
      detail: init > 0 ? `L${h.L} × S${h.S} = ${init} (${lvl})` : 'Choose a likelihood and a severity rating.',
      principle: 'DOSH HIRARC 2008',
    },
    {
      id: 'justified',
      label: 'Ratings justified in writing',
      ok: h.justification.trim().length >= 20,
      blocking: true,
      detail: 'A written reason makes the rating open to checking and stops hazards being quietly under-scored.',
      principle: 'SE Code 4: Judgment (honest, independent assessment)',
    },
    {
      id: 'controls',
      label: 'Control measures recorded',
      ok: h.controls.length > 0 && empty.length === 0,
      blocking: true,
      detail: h.controls.length === 0 ? 'Add at least one control measure.' : empty.length ? 'Some controls have no description.' : `${h.controls.length} control(s) recorded.`,
      principle: 'OSHA 1994 s.18B',
    },
    {
      id: 'hierarchy',
      label: 'Higher-order controls considered first',
      ok: lvl === 'Low' || higher,
      blocking: false,
      detail:
        lvl === 'Low' || higher
          ? 'Elimination, substitution or engineering control included.'
          : 'This risk relies only on administrative controls or PPE. Add a higher-order control, or explain in the justification why none is practicable.',
      principle: 'DOSH hierarchy of controls',
    },
    {
      id: 'residual',
      label: 'Residual risk acceptable',
      ok: res > 0 && res <= init && rlvl !== 'High',
      blocking: true,
      detail:
        res === 0
          ? 'Rate the risk that remains after the controls.'
          : res > init
            ? 'Residual risk cannot be higher than the initial risk.'
            : rlvl === 'High'
              ? 'Residual risk is still High. It must be reduced before approval.'
              : `Residual L${h.rL} × S${h.rS} = ${res} (${rlvl})`,
      principle: 'SE Code 1.03: approve only what is safe',
    },
    {
      id: 'owners',
      label: 'Every control has an owner and due date',
      ok: h.controls.length > 0 && unowned.length === 0,
      blocking: true,
      detail: unowned.length ? `${unowned.length} control(s) missing an owner or due date.` : 'Accountability is clear.',
      principle: 'SE Code 5: Management (clear responsibility)',
    },
    {
      id: 'deferral',
      label: 'Deferred controls disclosed with a reason',
      ok: deferredNoReason.length === 0,
      blocking: true,
      detail: deferredNoReason.length
        ? 'Say why each deferred control was postponed (e.g. budget) so the decision is transparent.'
        : 'No hidden deferrals.',
      principle: 'SE Code 1.04: disclose potential danger',
    },
    {
      id: 'legal',
      label: 'Applicable law or guidance linked',
      ok: h.legal.length > 0,
      blocking: true,
      detail: h.legal.length ? `${h.legal.length} reference(s) linked.` : 'Link at least one legal duty or guideline.',
      principle: 'OSHA 1994 · EQA 1974',
    },
    {
      id: 'privacy',
      label: 'No personal identifiers recorded',
      ok: pii.length === 0,
      blocking: true,
      detail: pii.length ? `Remove: ${pii.join(', ')}. Record roles, not people.` : 'Only roles are stored, not names or IDs.',
      principle: 'SE Code 3.12: respect privacy',
    },
  ];
}

export function blockingFailures(h: Hazard): Check[] {
  return ethicsChecks(h).filter((c) => !c.ok && c.blocking);
}

export const ETHICS_PRINCIPLES = [
  {
    name: 'Public (1.03, 1.04)',
    how: 'Residual High risks cannot be approved. Deferred controls stay visible on the dashboard and withdraw an earlier approval.',
  },
  {
    name: 'Product (3.12)',
    how: 'Reports are anonymous by default. The tool blocks emails, IC, phone and matric numbers and stores roles only.',
  },
  {
    name: 'Judgment (4)',
    how: 'The tool never sets a rating for you. Every rating needs a written justification, and case-study ratings are shown only as a reference.',
  },
  {
    name: 'Management (5)',
    how: 'Every control needs an owning role and a due date. Only the Safety officer (HSE) can approve, so a human checks every assessment.',
  },
  {
    name: 'Client & Employer (2)',
    how: 'Cost and deadline pressure are recorded honestly as deferral reasons instead of being hidden.',
  },
  {
    name: 'Utilitarianism',
    how: 'Ranks risks so the money goes to the controls that prevent the most harm to the most people.',
  },
  {
    name: 'Deontology',
    how: 'Legal duties (OSHA, EQA) are labelled as mandatory, and the duty of care is not traded away for speed.',
  },
];
