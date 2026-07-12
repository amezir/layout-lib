"use client";

import { useEffect, useState } from "react";
import type { LayoutOverlay, OverlayOptions } from "@layout-lib/core";

export interface LayoutGridProps extends OverlayOptions {
  /** Defaults to `true` in development and `false` in production builds. */
  enabled?: boolean;
}

/**
 * `process.env.NODE_ENV` must be read bare: bundlers replace that exact token
 * with a literal, and `process` does not exist in the browser. Guarding with
 * `typeof process`, or reading it through `?.`, defeats the replacement and
 * disables the overlay for good.
 *
 * Unbundled, the reference throws and we assume production: a missing grid
 * beats a pink one served to real users.
 */
const isDevBuild = (): boolean => {
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    return false;
  }
};

/** Mounts the overlay while the component is rendered, and returns its handle. */
export function useLayoutOverlay({
  enabled = isDevBuild(),
  container,
  ...options
}: LayoutGridProps = {}): LayoutOverlay | null {
  const [overlay, setOverlay] = useState<LayoutOverlay | null>(null);

  // `options` is a fresh object on every render, so the effect keys off its
  // serialized value: re-running only when the config actually changed.
  const key = JSON.stringify(options);

  useEffect(() => {
    if (!enabled) return;

    let instance: LayoutOverlay | null = null;
    let cancelled = false;

    // Dynamic so bundlers keep the overlay out of the main chunk: a production
    // build emits it as a lazy chunk that is never fetched.
    void import("@layout-lib/core").then(({ createOverlay }) => {
      if (cancelled) return;
      instance = createOverlay({
        ...(JSON.parse(key) as OverlayOptions),
        container,
      });
      setOverlay(instance);
    });

    return () => {
      cancelled = true;
      instance?.destroy();
      setOverlay(null);
    };
  }, [enabled, key, container]);

  return overlay;
}

/** Drop-in overlay. Renders nothing; the grid lives in its own shadow root. */
export function LayoutGrid(props: LayoutGridProps): null {
  useLayoutOverlay(props);
  return null;
}

// Values are deliberately not re-exported: a static re-export would pull the
// core back into the main chunk and undo the lazy import above. Import
// `defaultBreakpoints` from "@layout-lib/core" directly if you need it.
export type {
  Breakpoint,
  GridConfig,
  LayoutOverlay,
  OverlayOptions,
  OverlayState,
  PanelPalette,
  PanelTheme,
} from "@layout-lib/core";
