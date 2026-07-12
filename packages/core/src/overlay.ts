import {
  defaultBreakpoints,
  defaultOptions,
  palettes,
  resolveBreakpoint,
  resolveTheme,
} from "./defaults";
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

/** Server-side and non-DOM environments get an inert overlay. */
function createNoopOverlay(breakpoints: Breakpoint[]): LayoutOverlay {
  const state: OverlayState = {
    visible: false,
    panelOpen: defaultOptions.panelOpen,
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
    subscribe: () => () => {},
    destroy() {},
  };
}

function exportConfig(breakpoints: Breakpoint[]): string {
  const entries = breakpoints
    .map((bp) => {
      const { columns, gutter, margin, maxWidth } = bp.grid;
      return [
        `  {`,
        `    name: ${JSON.stringify(bp.name)},`,
        `    minWidth: ${bp.minWidth},`,
        `    grid: { columns: ${columns}, gutter: ${gutter}, margin: ${margin}, maxWidth: ${maxWidth} },`,
        `  },`,
      ].join("\n");
    })
    .join("\n");
  return [
    `import type { Breakpoint } from "@layout-lib/core";`,
    ``,
    `export const breakpoints: Breakpoint[] = [`,
    entries,
    `];`,
    ``,
  ].join("\n");
}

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
    color: fresh?.color ?? opts.color,
    opacity: fresh?.opacity ?? opts.opacity,
    baseline: fresh?.baseline ?? opts.baseline,
    // Never restored from storage: the panel has no control for them, so they
    // are config, not tweaks. A stored value would outrank the prop for good.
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

  // `code` is keyboard-layout independent (AZERTY, QWERTZ…), `key` covers
  // bindings that aren't plain letters.
  const matches = (event: KeyboardEvent, binding: string) => {
    const key = binding.toLowerCase();
    return (
      event.code.toLowerCase() === `key${key}` ||
      event.key.toLowerCase() === key
    );
  };

  const onKeydown = (event: KeyboardEvent) => {
    if (!event.ctrlKey || !event.shiftKey) return;

    if (matches(event, opts.toggleKey)) {
      event.preventDefault();
      api.toggle();
    } else if (matches(event, opts.panelKey)) {
      event.preventDefault();
      api.togglePanel();
    }
  };

  const api: LayoutOverlay = {
    show: () => api.update({ visible: true }),
    hide: () => api.update({ visible: false }),
    toggle: () => api.update({ visible: !state.visible }),
    togglePanel: () => api.update({ panelOpen: !state.panelOpen }),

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
      host.remove();
    },
  };

  const panel = opts.panel
    ? createPanel(shadow, {
        ...api,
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

  // In "auto" mode the panel follows the OS, and must repaint when it changes.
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
