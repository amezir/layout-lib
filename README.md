# layout-lib

A responsive design grid overlay for development that lives **in your repo**, not in a browser extension.

The config is versioned alongside your code, the overlay follows your project's real breakpoints, it works on a real phone, and it leaves your production bundle untouched.

```bash
npm install -D @layout-lib/react
# or: pnpm add -D @layout-lib/react
# or: yarn add -D @layout-lib/react
```

```tsx
import { LayoutGrid } from "@layout-lib/react";

export function App() {
  return (
    <>
      <LayoutGrid />
      {/* your app */}
    </>
  );
}
```

<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>G</kbd> shows or hides the grid.
<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> folds the settings panel.

## Why

A browser extension sits outside the project: every developer reconfigures it by hand, the config is never quite right, and it does not work on a real device. Here:

- **The config is a file in your repo**, shared by the whole team.
- **The breakpoints are the project's own.** The overlay switches between mobile, tablet and desktop on its own, based on the real viewport width.
- **Tune with the mouse, then export.** The "copy config" button hands you a TypeScript file ready to paste.
- **Nothing is painted into your app's DOM.** The overlay lives in a shadow root, with `pointer-events: none`.

## Packages

| Package | Role |
|---|---|
| [`@layout-lib/core`](packages/core) | The engine. No dependencies, no framework. |
| [`@layout-lib/react`](packages/react) | The `<LayoutGrid />` component and the `useLayoutOverlay()` hook, for React, Next and Vite. |

## Next.js (App Router)

The package already carries the `"use client"` directive, so a server component can render it as is:

```tsx
// app/layout.tsx
import { LayoutGrid } from "@layout-lib/react";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <LayoutGrid />
        {children}
      </body>
    </html>
  );
}
```

## Options

Every option of `<LayoutGrid />` is optional.

| Option | Default | Role |
|---|---|---|
| `breakpoints` | mobile / tablet / desktop | One grid per breakpoint (see below). |
| `visible` | `false` | Show the grid on load. |
| `theme` | `"auto"` | Panel theme: `"dark"`, `"light"` or `"auto"` (follows the OS). |
| `palette` | `{}` | Override any panel colour (see below). |
| `panel` | `true` | Mount the settings panel. |
| `panelOpen` | `true` | Start with the panel unfolded. |
| `baseline` | `8` | Vertical rhythm in px, or `false` to disable it. |
| `color` | `"#ff3b6b"` | Grid colour. |
| `opacity` | `0.12` | Column opacity. |
| `toggleKey` | `"g"` | Toggle key, with Ctrl + Shift. |
| `panelKey` | `"p"` | Panel fold key, with Ctrl + Shift. |
| `persist` | `true` | Remember tweaks in `localStorage`. |
| `storageKey` | `"layout-lib:overlay"` | Storage key. |
| `zIndex` | `2147483000` | Above everything, by default. |
| `enabled` | dev only | Force the overlay on or off. |

## Your config, versioned

Tune the grid with the mouse, hit "copy config", paste the result into your repo:

```ts
// layout.config.ts
import type { Breakpoint } from "@layout-lib/core";

export const breakpoints: Breakpoint[] = [
  { name: "mobile",  minWidth: 0,    grid: { columns: 4,  gutter: 16, margin: 16, maxWidth: null } },
  { name: "tablet",  minWidth: 768,  grid: { columns: 8,  gutter: 24, margin: 32, maxWidth: null } },
  { name: "desktop", minWidth: 1280, grid: { columns: 12, gutter: 24, margin: 64, maxWidth: 1440 } },
];
```

```tsx
<LayoutGrid breakpoints={breakpoints} />
```

A breakpoint applies **from** its `minWidth` upwards, and `maxWidth: null` keeps the grid fluid.

Tweaks made in the panel are remembered in the browser, but **the code wins**: edit `layout.config.ts` and the stored settings are dropped automatically. No stale `localStorage` entry silently outranking your real config.

## Theming the panel

The panel ships in dark and light, and follows the OS by default. Point it at your own theme instead:

```tsx
<LayoutGrid theme="light" />
```

Every colour can be replaced on top of the theme. Anything you leave out keeps the theme's value, and `accent` defaults to the grid colour:

```tsx
<LayoutGrid
  theme="dark"
  palette={{
    bg: "#101828",
    field: "#1d2939",
    rail: "#344054",
    line: "#1d2939",
    text: "#f9fafb",
    muted: "#98a2b3",
    accent: "#7c5cff",
  }}
/>
```

The panel repaints on the fly, so a `theme` bound to your app's own light/dark switch just works.

## Driving it from your code

`useLayoutOverlay()` returns the same API, without the panel:

```tsx
const overlay = useLayoutOverlay({ panel: false });

overlay?.toggle();
overlay?.updateActiveGrid({ columns: 6 }); // only the current breakpoint
overlay?.exportConfig(); // the TypeScript file, as a string
```

The full API: `show`, `hide`, `toggle`, `togglePanel`, `update`, `updateActiveGrid`, `getState`, `getActiveBreakpoint`, `exportConfig`, `subscribe`, `destroy`.

## In production

`<LayoutGrid />` only runs in development (`process.env.NODE_ENV !== "production"`), and the core is pulled in through a **dynamic import**: a production build files it away in a separate chunk that is never fetched. The main chunk contains not a line of the overlay.

If no bundler defines `NODE_ENV`, the overlay stays dark. A missing grid beats a pink one served to your users. Pass `enabled` explicitly in that case.

## Development

```bash
pnpm install
pnpm build   # builds core + react
pnpm dev     # runs the playground, which doubles as the docs site
```

The playground runs on the same grid as the overlay: if the cards do not land on the columns, that is a bug. `?panel=0` shows the bare grid.

The repo itself uses **pnpm** (workspaces + the `workspace:` protocol). That imposes nothing on your users: npm, yarn and pnpm all work to install the library.

## Publishing

**Use `pnpm publish`, never `npm publish`.**

`@layout-lib/react` depends on `@layout-lib/core` through `workspace:*`. `pnpm publish` rewrites that dependency to a real version (`"0.0.1"`) in the tarball. `npm publish` leaves it as is, and the install then breaks for every npm and yarn user, since neither knows that protocol.

```bash
pnpm build
pnpm -r --filter "./packages/*" publish --access public
```

## Licence

MIT. Created by [Amézir Messaoud](https://github.com/amezir).
