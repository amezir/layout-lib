import type { OverlayState } from "./types";

/**
 * The hash is of the breakpoints declared in code. When they change the hash
 * stops matching and the stored grids are dropped, so a stale localStorage
 * entry can never outrank the config file.
 */
export type PersistedState = Partial<OverlayState> & { hash?: string };

/** localStorage throws in Safari private mode, so every access is guarded. */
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
    // Quota or disabled storage: tweaks just won't survive a reload.
  }
}

export function clearState(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to clear.
  }
}
