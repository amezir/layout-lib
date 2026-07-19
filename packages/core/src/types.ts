/** Grid definition for a single breakpoint. All lengths are in pixels. */
export interface GridConfig {
  columns: number;
  gutter: number;
  margin: number;
  /** Content max-width; `null` means the grid stays fluid. */
  maxWidth: number | null;
}

export interface Breakpoint {
  name: string;
  /** The grid applies from this viewport width up. */
  minWidth: number;
  grid: GridConfig;
}

/** Built-in panel themes. `"auto"` follows the OS `prefers-color-scheme`, live. */
export type PanelTheme =
  | "auto"
  | "dark"
  | "light"
  | "midnight"
  | "slate"
  | "solar"
  | "mono"
  | "blue"
  | "pink"
  | "red"
  | "green";

/** Every colour of the settings panel. Missing keys fall back to the theme. */
export interface PanelPalette {
  /** Panel background. */
  bg: string;
  /** Sliders, buttons and other inset controls. */
  field: string;
  /** Slider rails. */
  rail: string;
  /** Borders. */
  line: string;
  text: string;
  muted: string;
  /** Highlights. Defaults to the grid colour. */
  accent: string;
}

export interface OverlayOptions {
  breakpoints?: Breakpoint[];
  /** Vertical rhythm row height in px, or `false` to disable. */
  baseline?: number | false;
  color?: string;
  opacity?: number;
  /** Panel theme. Defaults to `"auto"`. */
  theme?: PanelTheme;
  /** Override any panel colour, on top of the theme. */
  palette?: Partial<PanelPalette>;
  zIndex?: number;
  /**
   * Shortcut that toggles the overlay, e.g. `"ctrl+shift+g"`, `"alt+g"` or
   * `"cmd+shift+g"`. A bare key (`"g"`) keeps the historic Ctrl+Shift pairing.
   */
  toggleKey?: string;
  /** Shortcut that hides or brings back the settings panel. Same format. */
  panelKey?: string;
  /**
   * Mirror the active grid as `--ll-columns`, `--ll-gutter`, `--ll-margin`
   * and `--ll-max-width` on `<html>`, so your own CSS reads the exact values
   * the overlay draws, live.
   */
  cssVars?: boolean;
  /** Render the floating settings panel at all. */
  panel?: boolean;
  /** Start with the panel unfolded. */
  panelOpen?: boolean;
  /** Start with the panel on screen. */
  panelShown?: boolean;
  visible?: boolean;
  /** Persist tweaks across reloads. */
  persist?: boolean;
  storageKey?: string;
  container?: HTMLElement;
}

/** The parts of the overlay a user can tweak at runtime. */
export interface OverlayState {
  visible: boolean;
  /** Folded panels shrink to their head bar; they are never unmounted. */
  panelOpen: boolean;
  /** A hidden panel leaves nothing on screen, not even the head bar. */
  panelShown: boolean;
  color: string;
  opacity: number;
  baseline: number | false;
  theme: PanelTheme;
  palette: Partial<PanelPalette>;
  breakpoints: Breakpoint[];
}

export interface LayoutOverlay {
  show(): void;
  hide(): void;
  toggle(): void;
  /** Hide the settings panel, or bring it back. */
  togglePanel(): void;
  update(patch: Partial<OverlayState>): void;
  /** Patch the grid of the breakpoint currently matching the viewport. */
  updateActiveGrid(patch: Partial<GridConfig>): void;
  getState(): OverlayState;
  getActiveBreakpoint(): Breakpoint;
  /** Serialize the current breakpoints as pasteable TypeScript. */
  exportConfig(): string;
  /** Serialize the current breakpoints as CSS custom properties, one media query per breakpoint. */
  exportCss(): string;
  /** Serialize the current breakpoints as a Tailwind config fragment that reads the exported CSS variables. */
  exportTailwind(): string;
  subscribe(listener: (state: OverlayState) => void): () => void;
  destroy(): void;
}
