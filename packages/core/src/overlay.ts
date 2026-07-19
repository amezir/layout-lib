import {
  defaultBreakpoints,
  defaultOptions,
  palettes,
  resolveBreakpoint,
  resolveTheme,
} from "./defaults";
import { exportConfig, exportCss, exportTailwind } from "./export";
import { formatHotkey, matchesHotkey, parseHotkey } from "./hotkeys";
import { createPanel } from "./panel";
import { clearState, loadState, saveState } from "./storage";
import { overlayStyles } from "./styles";
import type {
  Breakpoint,
  GridConfig,
  LayoutOverlay,
  OverlayOptions,
  OverlayState,
} from "./types";

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function createNoopOverlay(breakpoints: Breakpoint[]): LayoutOverlay {
  const state: OverlayState = {
    visible: false,
    panelOpen: defaultOptions.panelOpen,
    panelShown: defaultOptions.panelShown,
    color: defaultOptions.color,
    opacity: defaultOptions.opacity,
    baseline: defaultOptions.baseline,
    theme: defaultOptions.theme,
    palette: {},
    breakpoints,
  };
  return {
    show() {},
    hide() {},
    toggle() {},
    togglePanel() {},
    update() {},
    updateActiveGrid() {},
    getState: () => state,
    getActiveBreakpoint: () => resolveBreakpoint(breakpoints, 0),
    exportConfig: () => exportConfig(breakpoints),
    exportCss: () => exportCss(breakpoints),
    exportTailwind: () => exportTailwind(breakpoints),
    subscribe: () => () => {},
    destroy() {},
  };
}

const docVars = ["columns", "gutter", "margin", "max-width"] as const;

export function createOverlay(options: OverlayOptions = {}): LayoutOverlay {
  const source = options.breakpoints ?? defaultBreakpoints;

  if (typeof document === "undefined") return createNoopOverlay(source);

  const opts = { ...defaultOptions, ...options };
  const hash = JSON.stringify(source);
  const stored = opts.persist ? loadState(opts.storageKey) : null;
  const fresh = stored?.hash === hash ? stored : null;

  const state: OverlayState = {
    visible: fresh?.visible ?? opts.visible,
    panelOpen: fresh?.panelOpen ?? opts.panelOpen,
    panelShown: fresh?.panelShown ?? opts.panelShown,
    color: fresh?.color ?? opts.color,
    opacity: fresh?.opacity ?? opts.opacity,
    baseline: fresh?.baseline ?? opts.baseline,
    theme: opts.theme,
    palette: opts.palette,
    breakpoints: fresh?.breakpoints ?? clone(source),
  };

  const host = document.createElement("div");
  host.setAttribute("data-layout-lib", "");
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = overlayStyles;

  const root = document.createElement("div");
  root.className = "root";
  root.innerHTML = `<div class="columns"></div><div class="baseline"></div>`;
  const columns = root.querySelector(".columns") as HTMLDivElement;
  const baseline = root.querySelector(".baseline") as HTMLDivElement;

  shadow.append(style, root);
  (options.container ?? document.body).append(host);

  const listeners = new Set<(state: OverlayState) => void>();
  const notify = () => {
    for (const listener of listeners) listener(state);
  };

  const persist = () => {
    if (!opts.persist) return;
    const { theme, palette, ...tweaks } = state;
    saveState(opts.storageKey, { ...tweaks, hash });
  };

  function render(): void {
    const bp = resolveBreakpoint(state.breakpoints, window.innerWidth);
    const { columns: count, gutter, margin, maxWidth } = bp.grid;

    root.hidden = !state.visible;
    root.style.setProperty("--ll-z", String(opts.zIndex));
    root.style.setProperty("--ll-color", state.color);

    const palette = {
      ...palettes[resolveTheme(state.theme)],
      accent: state.color,
      ...state.palette,
    };
    for (const [token, value] of Object.entries(palette)) {
      root.style.setProperty(`--ll-${token}`, value);
    }
    root.style.setProperty("--ll-opacity", String(state.opacity));
    root.style.setProperty("--ll-columns", String(count));
    root.style.setProperty("--ll-gutter", `${gutter}px`);
    root.style.setProperty("--ll-margin", `${margin}px`);
    root.style.setProperty("--ll-max", maxWidth ? `${maxWidth}px` : "none");
    root.style.setProperty(
      "--ll-baseline",
      `${state.baseline === false ? 0 : state.baseline}px`,
    );

    if (opts.cssVars) {
      const doc = document.documentElement.style;
      doc.setProperty("--ll-columns", String(count));
      doc.setProperty("--ll-gutter", `${gutter}px`);
      doc.setProperty("--ll-margin", `${margin}px`);
      doc.setProperty("--ll-max-width", maxWidth ? `${maxWidth}px` : "none");
    }

    baseline.hidden = state.baseline === false;

    if (columns.childElementCount !== count) {
      columns.replaceChildren(
        ...Array.from({ length: count }, () => {
          const col = document.createElement("div");
          col.className = "col";
          return col;
        }),
      );
    }
  }

  let frame = 0;
  const onResize = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      render();
      notify();
    });
  };

  const toggleHotkey = parseHotkey(opts.toggleKey);
  const panelHotkey = parseHotkey(opts.panelKey);

  /** A shortcut without Ctrl, Alt or Cmd would fire while the user types. */
  const typing = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;
    return (
      target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
    );
  };

  const onKeydown = (event: KeyboardEvent) => {
    const bindings = [
      [toggleHotkey, () => api.toggle()],
      [panelHotkey, () => api.togglePanel()],
    ] as const;

    for (const [hotkey, run] of bindings) {
      if (!matchesHotkey(event, hotkey)) continue;
      if (!hotkey.ctrl && !hotkey.alt && !hotkey.meta && typing(event.target)) {
        return;
      }
      event.preventDefault();
      run();
      return;
    }
  };

  const api: LayoutOverlay = {
    show: () => api.update({ visible: true }),
    hide: () => api.update({ visible: false }),
    toggle: () => api.update({ visible: !state.visible }),
    togglePanel: () => api.update({ panelShown: !state.panelShown }),

    update(patch) {
      Object.assign(state, patch);
      render();
      persist();
      notify();
    },

    updateActiveGrid(patch: Partial<GridConfig>) {
      const active = resolveBreakpoint(state.breakpoints, window.innerWidth);
      Object.assign(active.grid, patch);
      render();
      persist();
      notify();
    },

    getState: () => state,
    getActiveBreakpoint: () =>
      resolveBreakpoint(state.breakpoints, window.innerWidth),
    exportConfig: () => exportConfig(state.breakpoints),
    exportCss: () => exportCss(state.breakpoints),
    exportTailwind: () => exportTailwind(state.breakpoints),

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    destroy() {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeydown);
      scheme?.removeEventListener("change", onScheme);
      panel?.destroy();
      listeners.clear();
      if (opts.cssVars) {
        for (const name of docVars) {
          document.documentElement.style.removeProperty(`--ll-${name}`);
        }
      }
      host.remove();
    },
  };

  const panel = opts.panel
    ? createPanel(shadow, {
        ...api,
        hints: {
          toggle: formatHotkey(toggleHotkey),
          panel: formatHotkey(panelHotkey),
        },
        reset() {
          clearState(opts.storageKey);
          api.update({
            color: opts.color,
            opacity: opts.opacity,
            baseline: opts.baseline,
            panelOpen: opts.panelOpen,
            theme: opts.theme,
            palette: opts.palette,
            breakpoints: clone(source),
          });
        },
      })
    : null;

  const scheme = window.matchMedia?.("(prefers-color-scheme: light)");
  const onScheme = () => {
    if (state.theme === "auto") render();
  };
  scheme?.addEventListener("change", onScheme);

  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKeydown);
  render();
  notify();

  return api;
}
