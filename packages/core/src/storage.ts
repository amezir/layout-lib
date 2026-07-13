import type { OverlayState } from "./types";

export type PersistedState = Partial<OverlayState> & { hash?: string };

export function loadState(key: string): PersistedState | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as PersistedState) : null;
  } catch {
    return null;
  }
}

export function saveState(key: string, state: PersistedState): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
  }
}

export function clearState(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
  }
}
