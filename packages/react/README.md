# @layout-lib/react

A responsive design grid overlay for development, for React, Next and Vite.

The config is versioned in your repo, the overlay follows your real breakpoints, and it leaves your production bundle untouched.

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

## Next.js (App Router)

The package already carries the `"use client"` directive, so a server component renders it as is.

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

## Driving it from your code

```tsx
import { useLayoutOverlay } from "@layout-lib/react";

const overlay = useLayoutOverlay({ panel: false });

overlay?.toggle();
overlay?.updateActiveGrid({ columns: 6 }); // only the current breakpoint
overlay?.exportConfig(); // the TypeScript file, as a string
```

## In production

The component only runs in development, and the core is pulled in through a dynamic import: the main chunk of a production build contains not a line of the overlay. Pass `enabled` to force the behaviour either way.

Options, breakpoint config and the full API are documented at the root of the repo: https://github.com/amezir/layout-lib

MIT.
