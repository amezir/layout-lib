import type {
  Breakpoint,
  OverlayOptions,
  PanelPalette,
  PanelTheme,
} from "./types";

/** `accent` is filled in from the grid colour unless the user overrides it. */
export const palettes: Record<
  Exclude<PanelTheme, "auto">,
  Omit<PanelPalette, "accent">
> = {
  dark: {
    bg: "#16181d",
    field: "#22252b",
    rail: "#343841",
    line: "#2c2f36",
    text: "#e6e8eb",
    muted: "#9aa2ad",
  },
  light: {
    bg: "#ffffff",
    field: "#f4f5f7",
    rail: "#d9dce1",
    line: "#e4e6ea",
    text: "#14171c",
    muted: "#6b7280",
  },
  /** Deep navy, the classic editor look. */
  midnight: {
    bg: "#0f1729",
    field: "#1b2740",
    rail: "#2c3c5c",
    line: "#22304d",
    text: "#e6ecf7",
    muted: "#8ba0c4",
  },
  /** Cool grey, less contrast than `dark`. */
  slate: {
    bg: "#2a2f38",
    field: "#363c47",
    rail: "#4a5260",
    line: "#3c434f",
    text: "#eef1f5",
    muted: "#a6afbd",
  },
  /** Warm paper, easy on the eyes over light UIs. */
  solar: {
    bg: "#fdf6e3",
    field: "#f2ead2",
    rail: "#ddd3b5",
    line: "#e8dfc4",
    text: "#4a3f2a",
    muted: "#8a7c5e",
  },
  /** Pure black and white, no grey in between. */
  mono: {
    bg: "#000000",
    field: "#141414",
    rail: "#2e2e2e",
    line: "#262626",
    text: "#ffffff",
    muted: "#8f8f8f",
  },
  /** Deep azure, brighter than `midnight`. */
  blue: {
    bg: "#08203f",
    field: "#103057",
    rail: "#1e4a80",
    line: "#14396a",
    text: "#e4eeff",
    muted: "#8fb2dd",
  },
  /** Plum, in the family of the default grid colour. */
  pink: {
    bg: "#2a0d1c",
    field: "#3d1429",
    rail: "#66223f",
    line: "#4a1930",
    text: "#ffe7f0",
    muted: "#d597b0",
  },
  /** Deep garnet, for a panel that has to be seen. */
  red: {
    bg: "#2a0f10",
    field: "#3d1618",
    rail: "#6b2427",
    line: "#4d1c1e",
    text: "#ffe8e6",
    muted: "#d99a95",
  },
  /** Forest, the calmest of the four. */
  green: {
    bg: "#08211a",
    field: "#103127",
    rail: "#1d5442",
    line: "#164033",
    text: "#e2f7ee",
    muted: "#8fc2ac",
  },
};

/** Resolves `"auto"` against the OS setting; the rest map to themselves. */
export function resolveTheme(theme: PanelTheme): Exclude<PanelTheme, "auto"> {
  if (theme !== "auto") return theme;
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

export const defaultBreakpoints: Breakpoint[] = [
  {
    name: "mobile",
    minWidth: 0,
    grid: { columns: 4, gutter: 16, margin: 16, maxWidth: null },
  },
  {
    name: "tablet",
    minWidth: 768,
    grid: { columns: 8, gutter: 24, margin: 32, maxWidth: null },
  },
  {
    name: "desktop",
    minWidth: 1280,
    grid: { columns: 12, gutter: 24, margin: 64, maxWidth: 1440 },
  },
];

export const defaultOptions: Required<
  Omit<OverlayOptions, "container" | "breakpoints">
> = {
  baseline: 8,
  color: "#ff3b6b",
  opacity: 0.12,
  theme: "auto",
  palette: {},
  zIndex: 2147483000,
  toggleKey: "ctrl+shift+g",
  panelKey: "ctrl+shift+p",
  cssVars: false,
  panel: true,
  panelOpen: true,
  panelShown: true,
  visible: false,
  persist: true,
  storageKey: "layout-lib:overlay",
};

/** Picks the last breakpoint whose minWidth the viewport still clears. */
export function resolveBreakpoint(
  breakpoints: Breakpoint[],
  width: number,
): Breakpoint {
  const sorted = [...breakpoints].sort((a, b) => a.minWidth - b.minWidth);
  let active = sorted[0];
  for (const bp of sorted) {
    if (width >= bp.minWidth) active = bp;
  }
  if (!active) {
    throw new Error("[layout-lib] `breakpoints` must not be empty");
  }
  return active;
}
