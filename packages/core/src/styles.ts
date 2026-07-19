export const overlayStyles =  `
  :host { all: initial; }

  .root {
    position: fixed;
    inset: 0;
    z-index: var(--ll-z);
    pointer-events: none;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  }
  .root[hidden] { display: none; }

  .columns {
    position: fixed;
    inset: 0;
    width: 100%;
    max-width: var(--ll-max);
    margin-inline: auto;
    box-sizing: border-box;
    padding-inline: var(--ll-margin);
    display: grid;
    grid-template-columns: repeat(var(--ll-columns), 1fr);
    column-gap: var(--ll-gutter);
  }
  .col { background: var(--ll-color); opacity: var(--ll-opacity); }

  .baseline {
    position: fixed;
    inset: 0;
    opacity: var(--ll-opacity);
    background-image: repeating-linear-gradient(
      to bottom,
      var(--ll-color) 0 1px,
      transparent 1px var(--ll-baseline)
    );
  }
  .baseline[hidden] { display: none; }

  .panel {
    position: fixed;
    bottom: 16px;
    right: 16px;
    width: 232px;
    pointer-events: auto;
    box-sizing: border-box;
    padding: 10px 12px 12px;
    border-radius: 10px;
    background: var(--ll-bg);
    border: 1px solid var(--ll-line);
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.35);
    color: var(--ll-text);
    font-size: 11px;
    line-height: 1.4;
    user-select: none;
    touch-action: none;
  }
  .panel[hidden] { display: none; }

  .head {
    display: flex;
    align-items: center;
    gap: 6px;
    cursor: grab;
    margin-bottom: 10px;
  }
  .head:active { cursor: grabbing; }

  .panel.gone { display: none; }

  .panel.folded { width: auto; padding-bottom: 10px; }
  .panel.folded .head { margin-bottom: 0; }
  .panel.folded .row,
  .panel.folded .actions,
  .panel.folded .hint { display: none; }

  .fold {
    flex: none;
    width: 18px;
    height: 18px;
    margin-left: 4px;
    padding: 0;
    display: grid;
    place-items: center;
    line-height: 1;
    font-size: 12px;
    color: var(--ll-muted);
  }
  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--ll-accent);
    flex: none;
  }
  .bp { font-weight: 600; letter-spacing: 0.02em; }
  .vw { color: var(--ll-muted); margin-left: auto; font-variant-numeric: tabular-nums; }

  .row {
    display: grid;
    grid-template-columns: 52px 1fr 34px;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }
  .row label { color: var(--ll-muted); }
  .row output { color: var(--ll-text); text-align: right; font-variant-numeric: tabular-nums; }

  input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 3px;
    border-radius: 3px;
    background: var(--ll-rail);
    outline: none;
  }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: var(--ll-accent);
    cursor: pointer;
  }
  input[type="color"] {
    width: 100%;
    height: 20px;
    padding: 0;
    border: 1px solid var(--ll-line);
    border-radius: 4px;
    background: none;
    cursor: pointer;
  }

  .actions { display: flex; gap: 6px; margin-top: 10px; }
  button {
    flex: auto;
    white-space: nowrap;
    padding: 6px 8px;
    border-radius: 6px;
    border: 1px solid var(--ll-line);
    background: var(--ll-field);
    color: var(--ll-text);
    font: inherit;
    font-size: 10px;
    cursor: pointer;
  }
  button:hover { border-color: var(--ll-accent); }
  .hint {
    display: grid;
    gap: 3px;
    margin-top: 10px;
    color: var(--ll-muted);
    font-size: 10px;
  }
  .hint span {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    white-space: nowrap;
  }
  .hint b { font-weight: 600; color: var(--ll-text); }
`;
