export type Level = 'Low' | 'Medium' | 'High';
export type ControlType = 'Elimination' | 'Substitution' | 'Engineering' | 'Administrative' | 'PPE';
export type ControlStatus = 'Planned' | 'Done' | 'Deferred';
export type Status = 'Reported' | 'Draft' | 'Pending review' | 'Approved' | 'Returned';
export type Category = 'Electrical' | 'Physical' | 'Ergonomic' | 'Environmental' | 'Fire' | 'Psychosocial';
export type Role = 'Technical staff' | 'Safety officer (HSE)' | 'Lab manager' | 'Student';

export interface Control {
  id: string;
  type: ControlType;
  text: string;
  /** A role or organisation, never a person's name (data minimisation). */
  owner: string;
  due: string;
  status: ControlStatus;
  deferReason?: string;
}

export interface LogEntry {
  at: string;
  actor: string;
  action: string;
}

export interface Review {
  by: Role;
  note: string;
  at: string;
  decision: 'Approved' | 'Returned';
}

export interface Hazard {
  id: string;
  ref: string;
  createdAt: string;
  updatedAt: string;
  template?: string;
  activity: string;
  location: string;
  hazard: string;
  category: Category;
  consequences: string;
  affected: string[];
  existingControls: string;
  L: number;
  S: number;
  justification: string;
  controls: Control[];
  rL: number;
  rS: number;
  legal: string[];
  status: Status;
  reportedBy: string;
  review?: Review;
  log: LogEntry[];
}

export interface SheetInfo {
  org: string;
  area: string;
  conductedBy: string;
  date: string;
  reviewDate: string;
}
