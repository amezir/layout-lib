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
<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> folds the settings panel.

The overlay is rendered inside a shadow root with `pointer-events: none`, so it touches neither your DOM nor your CSS. Called without a `document` (server rendering), `createOverlay` returns an inert instance rather than throwing.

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
