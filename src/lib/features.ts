import { useSyncExternalStore } from 'react';

/**
 * Prototype features the team can switch off in Settings, without a code change.
 * The choice is kept in this browser and survives Reset Demo Data.
 */
export type Feature = 'variaSurveyReport';

export const FEATURE_LABELS: Record<Feature, string> = {
  variaSurveyReport: 'Varia drafts the survey report',
};

const DEFAULTS: Record<Feature, boolean> = { variaSurveyReport: true };
const KEY = 'vwo-features:v1';
const listeners = new Set<() => void>();

function load(): Record<Feature, boolean> {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...DEFAULTS };
  }
}
let state = load();

export function setFeature(f: Feature, on: boolean) {
  state = { ...state, [f]: on };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: keep it for this visit */ }
  listeners.forEach((l) => l());
}

export function useFeature(f: Feature): boolean {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; },
    () => state[f],
  );
}
