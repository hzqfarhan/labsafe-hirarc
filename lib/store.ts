'use client';

import { useSyncExternalStore } from 'react';
import { seedHazards } from './seed';
import type { Hazard, Role, SheetInfo } from './types';

/** Tiny localStorage-backed store. Data never leaves the device. */
function createLocal<T>(key: string, init: () => T) {
  let cache: T | undefined;
  const listeners = new Set<() => void>();

  const get = (): T => {
    if (cache === undefined) {
      try {
        const raw = window.localStorage.getItem(key);
        cache = raw ? (JSON.parse(raw) as T) : init();
        if (!raw) window.localStorage.setItem(key, JSON.stringify(cache));
      } catch {
        cache = init();
      }
    }
    return cache as T;
  };

  const set = (value: T) => {
    cache = value;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked: keep in memory */
    }
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) {
        cache = undefined;
        listener();
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  };

  const use = (): T | undefined => useSyncExternalStore(subscribe, get, () => undefined);

  return { get, set, use };
}

export const hazardsStore = createLocal<Hazard[]>('labsafe.hazards.v1', seedHazards);
export const roleStore = createLocal<Role>('labsafe.role', () => 'Technical staff');
export const sheetStore = createLocal<SheetInfo>('labsafe.sheet', () => ({
  org: 'Universiti Tun Hussein Onn Malaysia (UTHM), FSKTM',
  area: 'Computer laboratories: upgrade project (100 PCs)',
  conductedBy: 'Safety & Sustainability Advisory Team (Group 4)',
  date: new Date().toISOString().slice(0, 10),
  reviewDate: '',
}));

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function nextRef(list: Hazard[]): string {
  const n = list.reduce((m, h) => Math.max(m, parseInt(h.ref.replace(/\D/g, ''), 10) || 0), 0) + 1;
  return 'H-' + String(n).padStart(3, '0');
}

export function saveHazard(h: Hazard, action: string, actor: string): Hazard {
  const list = hazardsStore.get();
  const now = new Date().toISOString();
  const next: Hazard = { ...h, updatedAt: now, log: [...h.log, { at: now, actor, action }] };
  const exists = list.some((x) => x.id === h.id);
  hazardsStore.set(exists ? list.map((x) => (x.id === h.id ? next : x)) : [...list, next]);
  return next;
}

export function deleteHazard(id: string) {
  hazardsStore.set(hazardsStore.get().filter((h) => h.id !== id));
}

export function resetDemo() {
  hazardsStore.set(seedHazards());
}
