import type { LayoutOverlay } from "./types";

export type PanelApi = LayoutOverlay & {
  reset(): void;
  hints: { toggle: string; panel: string };
};

const template =  `
  <div class="panel">
    <div class="head">
      <span class="dot"></span>
      <span class="bp"></span>
      <span class="vw"></span>
      <button id="fold" class="fold" type="button" title="fold"></button>
    </div>

    <div class="row">
      <label for="columns">columns</label>
      <input id="columns" type="range" min="1" max="24" step="1" />
      <output id="columns-out"></output>
    </div>
    <div class="row">
      <label for="gutter">gutter</label>
      <input id="gutter" type="range" min="0" max="80" step="2" />
      <output id="gutter-out"></output>
    </div>
    <div class="row">
      <label for="margin">margin</label>
      <input id="margin" type="range" min="0" max="200" step="4" />
      <output id="margin-out"></output>
    </div>
    <div class="row">
      <label for="maxWidth">max-w</label>
      <input id="maxWidth" type="range" min="0" max="2000" step="40" />
      <output id="maxWidth-out"></output>
    </div>
    <div class="row">
      <label for="baseline">baseline</label>
      <input id="baseline" type="range" min="0" max="24" step="2" />
      <output id="baseline-out"></output>
    </div>
    <div class="row">
      <label for="opacity">opacity</label>
      <input id="opacity" type="range" min="0.02" max="0.6" step="0.01" />
      <output id="opacity-out"></output>
    </div>
    <div class="row">
      <label for="color">colour</label>
      <input id="color" type="color" />
      <output></output>
    </div>

    <div class="actions">
      <button id="copy" type="button">copy config</button>
      <button id="copy-css" type="button">css</button>
      <button id="reset" type="button">reset</button>
    </div>
    <div class="hint">
      <span><b id="hint-toggle"></b> grid</span>
      <span><b id="hint-panel"></b> hide panel</span>
    </div>
  </div>
`;

export function createPanel(
  shadow: ShadowRoot,
  api: PanelApi,
): { destroy(): void } {
  const root = shadow.querySelector(".root");
  if (!root) throw new Error("[layout-lib] overlay root is missing");

  const holder = document.createElement("div");
  holder.innerHTML = template;
  const panel = holder.firstElementChild as HTMLDivElement;
  root.append(panel);

  const $ = <T extends HTMLElement>(selector: string) =>
    panel.querySelector(selector) as T;

  const inputs = {
    columns: $<HTMLInputElement>("#columns"),
    gutter: $<HTMLInputElement>("#gutter"),
    margin: $<HTMLInputElement>("#margin"),
    maxWidth: $<HTMLInputElement>("#maxWidth"),
    baseline: $<HTMLInputElement>("#baseline"),
    opacity: $<HTMLInputElement>("#opacity"),
    color: $<HTMLInputElement>("#color"),
  };
  const outputs = {
    columns: $<HTMLOutputElement>("#columns-out"),
    gutter: $<HTMLOutputElement>("#gutter-out"),
    margin: $<HTMLOutputElement>("#margin-out"),
    maxWidth: $<HTMLOutputElement>("#maxWidth-out"),
    baseline: $<HTMLOutputElement>("#baseline-out"),
    opacity: $<HTMLOutputElement>("#opacity-out"),
  };
  const bpLabel = $<HTMLSpanElement>(".bp");
  const vwLabel = $<HTMLSpanElement>(".vw");
  const copyButton = $<HTMLButtonElement>("#copy");
  const copyCssButton = $<HTMLButtonElement>("#copy-css");
  const resetButton = $<HTMLButtonElement>("#reset");
  const foldButton = $<HTMLButtonElement>("#fold");

  $<HTMLElement>("#hint-toggle").textContent = api.hints.toggle;
  $<HTMLElement>("#hint-panel").textContent = api.hints.panel;

  function sync(): void {
    const state = api.getState();
    const bp = api.getActiveBreakpoint();
    const { columns, gutter, margin, maxWidth } = bp.grid;

    panel.classList.toggle("gone", !state.panelShown);
    panel.classList.toggle("folded", !state.panelOpen);
    foldButton.textContent = state.panelOpen ? "–" : "+";

    bpLabel.textContent = bp.name;
    vwLabel.textContent = `${window.innerWidth}px`;

    inputs.columns.value = String(columns);
    outputs.columns.textContent = String(columns);
    inputs.gutter.value = String(gutter);
    outputs.gutter.textContent = `${gutter}`;
    inputs.margin.value = String(margin);
    outputs.margin.textContent = `${margin}`;
    inputs.maxWidth.value = String(maxWidth ?? 0);
    outputs.maxWidth.textContent = maxWidth ? String(maxWidth) : "fluid";

    const baseline = state.baseline === false ? 0 : state.baseline;
    inputs.baseline.value = String(baseline);
    outputs.baseline.textContent = baseline ? String(baseline) : "off";

    inputs.opacity.value = String(state.opacity);
    outputs.opacity.textContent = `${Math.round(state.opacity * 100)}%`;
    inputs.color.value = state.color;
  }

  const onGrid = (key: "columns" | "gutter" | "margin") => () =>
    api.updateActiveGrid({ [key]: Number(inputs[key].value) });

  const onMaxWidth = () => {
    const value = Number(inputs.maxWidth.value);
    api.updateActiveGrid({ maxWidth: value === 0 ? null : value });
  };
  const onBaseline = () => {
    const value = Number(inputs.baseline.value);
    api.update({ baseline: value === 0 ? false : value });
  };
  const onOpacity = () => api.update({ opacity: Number(inputs.opacity.value) });
  const onColor = () => api.update({ color: inputs.color.value });

  const copier = (button: HTMLButtonElement, produce: () => string) => async () => {
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(produce());
      button.textContent = "copied!";
    } catch {
      button.textContent = "blocked";
      console.info(produce());
    }
    window.setTimeout(() => {
      button.textContent = label;
    }, 1400);
  };
  const onCopy = copier(copyButton, () => api.exportConfig());
  const onCopyCss = copier(copyCssButton, () => api.exportCss());

  const listeners: Array<[HTMLElement, string, EventListener]> = [
    [inputs.columns, "input", onGrid("columns")],
    [inputs.gutter, "input", onGrid("gutter")],
    [inputs.margin, "input", onGrid("margin")],
    [inputs.maxWidth, "input", onMaxWidth],
    [inputs.baseline, "input", onBaseline],
    [inputs.opacity, "input", onOpacity],
    [inputs.color, "input", onColor],
    [copyButton, "click", onCopy as EventListener],
    [copyCssButton, "click", onCopyCss as EventListener],
    [resetButton, "click", () => api.reset()],
    [foldButton, "click", () => api.update({ panelOpen: !api.getState().panelOpen })],
  ];
  for (const [element, type, listener] of listeners) {
    element.addEventListener(type, listener);
  }

  const head = $<HTMLDivElement>(".head");
  let origin: { x: number; y: number; left: number; top: number } | null = null;

  const onPointerDown = (event: PointerEvent) => {
    if (event.target === foldButton) return;
    const rect = panel.getBoundingClientRect();
    origin = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top };
    head.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!origin) return;
    const left = origin.left + event.clientX - origin.x;
    const top = origin.top + event.clientY - origin.y;
    panel.style.right = "auto";
    panel.style.bottom = "auto";
    panel.style.left = `${Math.max(0, Math.min(left, window.innerWidth - panel.offsetWidth))}px`;
    panel.style.top = `${Math.max(0, Math.min(top, window.innerHeight - panel.offsetHeight))}px`;
  };
  const onPointerUp = () => {
    origin = null;
  };

  head.addEventListener("pointerdown", onPointerDown);
  head.addEventListener("pointermove", onPointerMove);
  head.addEventListener("pointerup", onPointerUp);

  const unsubscribe = api.subscribe(sync);
  sync();

  return {
    destroy() {
      unsubscribe();
      for (const [element, type, listener] of listeners) {
        element.removeEventListener(type, listener);
      }
      head.removeEventListener("pointerdown", onPointerDown);
      head.removeEventListener("pointermove", onPointerMove);
      head.removeEventListener("pointerup", onPointerUp);
      panel.remove();
    },
  };
}
