# @layout-lib/core

The engine behind [layout-lib](https://github.com/amezir/layout-lib): a responsive design grid overlay for development, with no dependencies and no framework.

For React, Next or Vite, use [`@layout-lib/react`](https://www.npmjs.com/package/@layout-lib/react) instead.

```bash
npm install -D @layout-lib/core
# or: pnpm add -D @layout-lib/core
# or: yarn add -D @layout-lib/core
```

```ts
import { createOverlay } from "@layout-lib/core";

const overlay = createOverlay({ visible: true });

overlay.toggle();
overlay.updateActiveGrid({ columns: 6 }); // only the current breakpoint
overlay.exportConfig(); // the TypeScript config file, as a string
overlay.destroy();
```

<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>G</kbd> shows or hides the grid.
<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> hides the settings panel outright, or brings it back. The panel's own button just folds it.

The overlay is rendered inside a shadow root with `pointer-events: none`, so it touches neither your DOM nor your CSS. Called without a `document` (server rendering), `createOverlay` returns an inert instance rather than throwing.

## Theming the panel

Ten built-in themes, plus `auto` (the default), which follows the operating system live: `dark`, `light`, `midnight`, `slate`, `solar`, `mono`, `blue`, `pink`, `red`, `green`.

```ts
createOverlay({ theme: "midnight" });
```

Every colour can be replaced on top of the theme. Anything left out keeps the theme's value, and `accent` defaults to the grid colour:

```ts
createOverlay({
  theme: "dark",
  palette: { bg: "#101828", accent: "#7c5cff" },
});
```

## Options

| Option | Default | Role |
|---|---|---|
| `breakpoints` | mobile / tablet / desktop | One grid per breakpoint (see below). |
| `visible` | `false` | Show the grid on load. |
| `theme` | `"auto"` | Panel theme (see above). |
| `palette` | `{}` | Override any panel colour. |
| `panel` | `true` | Mount the settings panel. |
| `panelOpen` | `true` | Start with the panel unfolded. |
| `panelShown` | `true` | Start with the panel on screen. |
| `baseline` | `8` | Vertical rhythm in px, or `false`. |
| `color` | `"#ff3b6b"` | Grid colour. |
| `opacity` | `0.12` | Column opacity. |
| `toggleKey` | `"g"` | Toggle key, with Ctrl + Shift. |
| `panelKey` | `"p"` | Panel hide key, with Ctrl + Shift. |
| `persist` | `true` | Remember tweaks in `localStorage`. |
| `storageKey` | `"layout-lib:overlay"` | Storage key. |
| `zIndex` | `2147483000` | Above everything, by default. |
| `container` | `document.body` | Where the shadow host is appended. |

## API

`show`, `hide`, `toggle`, `togglePanel`, `update`, `updateActiveGrid`, `getState`, `getActiveBreakpoint`, `exportConfig`, `subscribe`, `destroy`.

Panel tweaks are remembered in the browser, but the code wins: change your `breakpoints` and the stored settings are dropped automatically.

## Breakpoints

A breakpoint applies from its `minWidth` upwards. `maxWidth: null` keeps the grid fluid.

```ts
import { createOverlay, type Breakpoint } from "@layout-lib/core";

const breakpoints: Breakpoint[] = [
  { name: "mobile",  minWidth: 0,    grid: { columns: 4,  gutter: 16, margin: 16, maxWidth: null } },
  { name: "desktop", minWidth: 1280, grid: { columns: 12, gutter: 24, margin: 64, maxWidth: 1440 } },
];

createOverlay({ breakpoints });
```

Options and the full API are documented at the root of the repo.

MIT.
