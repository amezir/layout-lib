/** A parsed keyboard shortcut, e.g. `"ctrl+shift+g"` or `"alt+g"`. */
export interface Hotkey {
  key: string;
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  meta: boolean;
}

const modifiers: Record<string, "ctrl" | "shift" | "alt" | "meta"> = {
  ctrl: "ctrl",
  control: "ctrl",
  shift: "shift",
  alt: "alt",
  option: "alt",
  meta: "meta",
  cmd: "meta",
  command: "meta",
};

/** A bare key (`"g"`) keeps the historic Ctrl+Shift pairing. */
export function parseHotkey(binding: string): Hotkey {
  const parts = binding
    .toLowerCase()
    .split("+")
    .map((part) => part.trim())
    .filter(Boolean);
  const key = parts.pop() ?? "";

  if (parts.length === 0) {
    return { key, ctrl: true, shift: true, alt: false, meta: false };
  }

  const hotkey: Hotkey = { key, ctrl: false, shift: false, alt: false, meta: false };
  for (const part of parts) {
    const modifier = modifiers[part];
    if (!modifier) {
      console.warn(`[layout-lib] unknown modifier "${part}" in "${binding}"`);
      continue;
    }
    hotkey[modifier] = true;
  }
  return hotkey;
}

export function matchesHotkey(event: KeyboardEvent, hotkey: Hotkey): boolean {
  if (
    event.ctrlKey !== hotkey.ctrl ||
    event.shiftKey !== hotkey.shift ||
    event.altKey !== hotkey.alt ||
    event.metaKey !== hotkey.meta
  ) {
    return false;
  }
  const code = event.code.toLowerCase();
  return (
    code === `key${hotkey.key}` ||
    code === `digit${hotkey.key}` ||
    event.key.toLowerCase() === hotkey.key
  );
}

/** `"ctrl+shift+g"` becomes `"ctrl + shift + G"`, for the panel hint. */
export function formatHotkey(hotkey: Hotkey): string {
  const parts: string[] = [];
  if (hotkey.ctrl) parts.push("ctrl");
  if (hotkey.alt) parts.push("alt");
  if (hotkey.shift) parts.push("shift");
  if (hotkey.meta) parts.push("cmd");
  parts.push(hotkey.key.length === 1 ? hotkey.key.toUpperCase() : hotkey.key);
  return parts.join(" + ");
}
