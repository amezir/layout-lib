import { useEffect, useState } from "react";
import { palettes } from "@layout-lib/core";
import type { Breakpoint, PanelPalette, PanelTheme } from "@layout-lib/react";

export const GRID_COLOUR = "#ff3b6b";

export const siteBreakpoints: Breakpoint[] = [
  {
    name: "mobile",
    minWidth: 0,
    grid: { columns: 4, gutter: 16, margin: 16, maxWidth: null },
  },
  {
    name: "tablet",
    minWidth: 768,
    grid: { columns: 8, gutter: 24, margin: 0, maxWidth: null },
  },
  {
    name: "desktop",
    minWidth: 1280,
    grid: { columns: 12, gutter: 24, margin: 0, maxWidth: null },
  },
];

export type ThemePick = PanelTheme | "custom";

export const paletteKeys = [
  "bg",
  "field",
  "rail",
  "line",
  "text",
  "muted",
  "accent",
] as const;

export const blankCustom = (): PanelPalette => ({
  ...palettes.dark,
  accent: GRID_COLOUR,
});

export function useCopy() {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setFailed(false);
    } catch {
      setFailed(true);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return { copied, failed, copy };
}

export function Code({
  file,
  action,
  children,
}: {
  file?: string;
  action?: React.ReactNode;
  children: string;
}) {
  return (
    <div className="code">
      {(file || action) && (
        <div className="code-tab">
          <span>{file}</span>
          {action}
        </div>
      )}
      <pre>
        <code>{children}</code>
      </pre>
    </div>
  );
}

export function useResolvedTheme(
  theme: PanelTheme,
): Exclude<PanelTheme, "auto"> {
  const [osLight, setOsLight] = useState(
    () => window.matchMedia?.("(prefers-color-scheme: light)").matches ?? false,
  );

  useEffect(() => {
    const query = window.matchMedia?.("(prefers-color-scheme: light)");
    if (!query) return;
    const onChange = () => setOsLight(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  if (theme !== "auto") return theme;
  return osLight ? "light" : "dark";
}

export function MockPanel({
  theme,
  custom,
}: {
  theme: PanelTheme;
  custom?: PanelPalette;
}) {
  const base = palettes[useResolvedTheme(theme)];
  const palette = custom ?? { ...base, accent: GRID_COLOUR };

  const rows = [
    ["columns", "12", 0.55],
    ["gutter", "24", 0.3],
    ["margin", "64", 0.32],
    ["max-w", "1440", 0.72],
    ["baseline", "8", 0.33],
    ["opacity", "8%", 0.12],
  ] as const;

  return (
    <div
      className="mock"
      style={{
        background: palette.bg,
        borderColor: palette.line,
        color: palette.text,
      }}
      aria-hidden
    >
      <div className="mock-head">
        <span className="mock-dot" style={{ background: palette.accent }} />
        <strong>desktop</strong>
        <span style={{ color: palette.muted }}>1440px</span>
        <span
          className="mock-fold"
          style={{ background: palette.field, borderColor: palette.line }}
        >
          –
        </span>
      </div>

      {rows.map(([label, value, at]) => (
        <div className="mock-row" key={label}>
          <span style={{ color: palette.muted }}>{label}</span>
          <span className="mock-rail" style={{ background: palette.rail }}>
            <span
              className="mock-thumb"
              style={{ background: palette.accent, left: `${at * 100}%` }}
            />
          </span>
          <output>{value}</output>
        </div>
      ))}

      <div className="mock-row">
        <span style={{ color: palette.muted }}>colour</span>
        <span
          className="mock-colour"
          style={{ background: palette.accent, borderColor: palette.line }}
        />
        <output />
      </div>

      <div className="mock-actions">
        <span style={{ background: palette.field, borderColor: palette.line }}>
          copy config
        </span>
        <span style={{ background: palette.field, borderColor: palette.line }}>
          css
        </span>
        <span style={{ background: palette.field, borderColor: palette.line }}>
          reset
        </span>
      </div>
      <div className="mock-hint" style={{ color: palette.muted }}>
        <span>
          <b style={{ color: palette.text }}>ctrl + shift + G</b> grid
        </span>
        <span>
          <b style={{ color: palette.text }}>ctrl + shift + P</b> hide panel
        </span>
      </div>
    </div>
  );
}

export function ThemeCards({
  value,
  onPick,
  custom,
}: {
  value: ThemePick;
  onPick: (theme: ThemePick) => void;
  custom: PanelPalette;
}) {
  const themes: ThemePick[] = [
    "auto",
    "dark",
    "light",
    "midnight",
    "slate",
    "solar",
    "mono",
    "blue",
    "pink",
    "red",
    "green",
    "custom",
  ];

  return (
    <div className="themes">
      {themes.map((name) => {
        const palette =
          name === "custom"
            ? custom
            : {
                ...palettes[name === "auto" ? "dark" : name],
                accent: GRID_COLOUR,
              };

        return (
          <button
            key={name}
            className={name === value ? "swatch on" : "swatch"}
            onClick={() => onPick(name)}
            aria-pressed={name === value}
          >
            <span
              className="swatch-preview"
              style={{ background: palette.bg, borderColor: palette.line }}
            >
              <span
                className="swatch-dot"
                style={{ background: palette.accent }}
              />
              <span className="swatch-bar" style={{ background: palette.text }} />
              <span className="swatch-bar" style={{ background: palette.rail }} />
              <span
                className="swatch-field"
                style={{ background: palette.field, borderColor: palette.line }}
              />
            </span>
            <span className="swatch-name">{name}</span>
          </button>
        );
      })}
    </div>
  );
}

export function CustomPalette({
  value,
  onChange,
  onReset,
}: {
  value: PanelPalette;
  onChange: (patch: Partial<PanelPalette>) => void;
  onReset: () => void;
}) {
  return (
    <div className="custom">
      {paletteKeys.map((key) => (
        <label className="custom-row" key={key}>
          <span className="custom-key">{key}</span>
          <input
            type="color"
            value={value[key]}
            onChange={(event) => onChange({ [key]: event.target.value })}
          />
          <output>{value[key]}</output>
        </label>
      ))}
      <button className="custom-reset" onClick={onReset}>
        reset
      </button>
    </div>
  );
}

export function Loader() {
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const target = window.location.hash
      ? document.getElementById(window.location.hash.slice(1))
      : null;

    root.dataset.loading = "";
    if (!target) window.scrollTo(0, 0);

    const fonts = document.fonts.ready;
    const floor = new Promise((resolve) => window.setTimeout(resolve, 900));
    void Promise.all([fonts, floor]).then(() => {
      setDone(true);
      delete root.dataset.loading;
      root.dataset.ready = "";
      target?.scrollIntoView();
      window.setTimeout(() => setGone(true), 800);
    });

    return () => {
      delete root.dataset.loading;
    };
  }, []);

  if (gone) return null;

  return (
    <div className={done ? "loader done" : "loader"} aria-hidden={done}>
      <div className="loader-grid">
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            style={
              {
                "--in": `${i * 60}ms`,
                "--out": `${(11 - i) * 45}ms`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="loader-name">
        layout<em>-lib</em>
      </div>
    </div>
  );
}

export function Backdrop() {
  return (
    <div className="backdrop" aria-hidden>
      <div className="backdrop-grid">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  );
}

export function Topbar({
  links,
}: {
  links: {
    href: string;
    label: string;
    strong?: boolean;
    external?: boolean;
  }[];
}) {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const stored = window.localStorage.getItem("layout-lib:theme");
    return stored === "dark" ? "dark" : "light";
  });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("layout-lib:theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header className="topbar">
        <a className="wordmark" href="/">
          <span className="mark" />
          <span>
            layout<em>-lib</em>
          </span>
        </a>

        <nav className="links">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={link.strong ? "to-docs" : undefined}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer noopener" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="actions">
          <button
            className="theme"
            aria-label={theme === "light" ? "Switch to dark" : "Switch to light"}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? "☾" : "☀"}
          </button>
          <button
            className={open ? "menu-btn on" : "menu-btn"}
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <i />
            <i />
            <i />
          </button>
        </div>
      </header>

      {open && (
        <nav className="menu">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={link.strong ? "to-docs" : undefined}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noreferrer noopener" : undefined}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}

export function Footer() {
  return (
    <footer>
      <span className="credit">
        Created with <span className="heart">♥</span> by{" "}
        <a
          href="https://github.com/amezir"
          target="_blank"
          rel="noreferrer noopener"
        >
          Amézir Messaoud
        </a>
      </span>
      <span className="muted">
        The core is framework-agnostic: React, Next and Vite get a wrapper,
        everything else goes through <code>@layout-lib/core</code>.
      </span>
      <span className="muted">layout-lib® · MIT</span>
    </footer>
  );
}

export const managers = [
  { name: "npm", cmd: "npm install -D @layout-lib/react" },
  { name: "pnpm", cmd: "pnpm add -D @layout-lib/react" },
  { name: "yarn", cmd: "yarn add -D @layout-lib/react" },
] as const;

export const usage = `import { LayoutGrid } from "@layout-lib/react";

export function App() {
  return (
    <>
      <LayoutGrid />
      {/* your app */}
    </>
  );
}`;

export const nextUsage = `import { LayoutGrid } from "@layout-lib/react";

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <LayoutGrid />
        {children}
      </body>
    </html>
  );
}`;

export const paletteUsage = `<LayoutGrid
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
/>`;

export const configUsage = `import type { Breakpoint } from "@layout-lib/core";

export const breakpoints: Breakpoint[] = [
  { name: "mobile",  minWidth: 0,    grid: { columns: 4,  gutter: 16, margin: 16, maxWidth: null } },
  { name: "tablet",  minWidth: 768,  grid: { columns: 8,  gutter: 24, margin: 32, maxWidth: null } },
  { name: "desktop", minWidth: 1280, grid: { columns: 12, gutter: 24, margin: 64, maxWidth: 1440 } },
];`;

export const apiUsage = `const overlay = useLayoutOverlay({ panel: false });

overlay?.toggle();
overlay?.updateActiveGrid({ columns: 6 });
overlay?.exportConfig();
overlay?.exportCss();`;

export const rebindUsage = `<LayoutGrid toggleKey="alt+g" panelKey="alt+p" />`;

export const cssVarsUsage = `<LayoutGrid cssVars />`;

export const cssConsume = `.cards {
  display: grid;
  grid-template-columns: repeat(var(--ll-columns), minmax(0, 1fr));
  gap: var(--ll-gutter);
}`;

export const cssExportSample = `/* Generated by layout-lib. One set of variables per breakpoint. */
:root {
  --ll-columns: 4;
  --ll-gutter: 16px;
  --ll-margin: 16px;
  --ll-max-width: none;
}

@media (min-width: 768px) {
  :root {
    --ll-columns: 8;
    --ll-gutter: 24px;
    --ll-margin: 32px;
    --ll-max-width: none;
  }
}`;

export const buildScriptUsage = `import { exportCss } from "@layout-lib/core";
import { breakpoints } from "./layout.config";

writeFileSync("src/grid.css", exportCss(breakpoints));`;

export const options = [
  ["breakpoints", "mobile/tablet/desktop", "one grid per breakpoint"],
  ["visible", "false", "show the grid on load"],
  [
    "theme",
    '"auto"',
    "panel theme: auto, dark, light, midnight, slate, solar, mono, blue, pink, red, green",
  ],
  ["palette", "{}", "override any panel colour"],
  ["panel", "true", "mount the settings panel"],
  ["panelOpen", "true", "start with the panel unfolded"],
  ["panelShown", "true", "start with the panel on screen"],
  ["baseline", "8", "vertical rhythm in px, or false"],
  ["color", '"#ff3b6b"', "grid colour"],
  ["opacity", "0.12", "column opacity"],
  ["toggleKey", '"ctrl+shift+g"', 'grid shortcut, any combo: "alt+g", "cmd+shift+g"...'],
  ["panelKey", '"ctrl+shift+p"', "panel hide shortcut, same format"],
  ["cssVars", "false", "mirror the active grid as --ll-* variables on <html>"],
  ["persist", "true", "remember tweaks (localStorage)"],
  ["enabled", "dev only", "force it on or off"],
] as const;
