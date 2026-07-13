import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { defaultBreakpoints, palettes } from "@layout-lib/core";
import {
  useLayoutOverlay,
  type PanelPalette,
  type PanelTheme,
} from "@layout-lib/react";
import { githubPath, logos } from "./logos";

function useCopy() {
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

function Code({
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

function Marquee() {
  const wrap = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);
  const [shift, setShift] = useState(0);

  useLayoutEffect(() => {
    const element = wrap.current;
    if (!element) return;

    const measure = () => {
      const sequence = element.querySelector<HTMLElement>(".seq");
      if (!sequence) return;
      const width = sequence.getBoundingClientRect().width;
      if (!width) return;
      setShift(width);
      setCopies(Math.max(2, Math.ceil(element.clientWidth / width) + 1));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="marquee" ref={wrap}>
      <div
        className="track"
        style={
          {
            "--shift": `-${shift}px`,
            "--duration": `${shift / 55}s`,
          } as React.CSSProperties
        }
      >
        {Array.from({ length: copies }, (_, copy) => (
          <ul className="seq" key={copy} aria-hidden={copy > 0}>
            {logos.map((logo) => (
              <li key={logo.name}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={logo.path} fill="currentColor" />
                </svg>
                {logo.name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

const previews = [
  { label: "Mobile", width: 390 },
  { label: "Tablet", width: 720 },
  { label: "Desktop", width: 1200 },
] as const;

const FRAME_HEIGHT = 420;

function Showcase() {
  const [tab, setTab] = useState(2);
  const bp = defaultBreakpoints[tab]!;
  const { columns, gutter, margin } = bp.grid;
  const width = previews[tab]!.width;

  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;

    const fit = () =>
      setScale(Math.min(1, element.clientWidth / width));

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  const style = {
    "--c": columns,
    "--g": `${gutter}px`,
    "--m": `${margin}px`,
  } as React.CSSProperties;

  return (
    <>
      <div className="tabs" role="tablist">
        {previews.map((preview, i) => (
          <button
            key={preview.label}
            role="tab"
            aria-selected={i === tab}
            className={i === tab ? "tab on" : "tab"}
            onClick={() => setTab(i)}
          >
            {preview.label}
          </button>
        ))}
      </div>

      <div
        className="stage"
        ref={stage}
        style={{ height: `${FRAME_HEIGHT * scale}px` }}
      >
        <div
          className="frame"
          style={{
            ...style,
            width: `${width}px`,
            height: `${FRAME_HEIGHT}px`,
            transform: `translateX(-50%) scale(${scale})`,
          }}
        >
          <div className="frame-grid" aria-hidden>
            {Array.from({ length: columns }, (_, i) => (
              <span key={i} />
            ))}
          </div>

          <div className="frame-page">
            <div className="fake-bar">
              <span className="fake-logo" />
              <span className="fake-nav" />
            </div>
            <span className="fake-title" />
            <span className="fake-text" />
            <div className="fake-cards">
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="frame-chip">
            <span className="blip" />
            {bp.name} · {columns} col · {gutter}px
          </div>
        </div>
      </div>
    </>
  );
}

const GRID_COLOUR = "#ff3b6b";

type ThemePick = PanelTheme | "custom";

const paletteKeys = [
  "bg",
  "field",
  "rail",
  "line",
  "text",
  "muted",
  "accent",
] as const;

const blankCustom = (): PanelPalette => ({
  ...palettes.dark,
  accent: GRID_COLOUR,
});

function Loader() {
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.loading = "";

    window.scrollTo(0, 0);

    const fonts = document.fonts.ready;

    const floor = new Promise((resolve) => window.setTimeout(resolve, 900));
    void Promise.all([fonts, floor]).then(() => {
      setDone(true);
      delete root.dataset.loading;
      root.dataset.ready = "";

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
            style={{
              "--in": `${i * 60}ms`,
              "--out": `${(11 - i) * 45}ms`,
            } as React.CSSProperties}
          />
        ))}
      </div>

      <div className="loader-name">
        layout<em>-lib</em>
      </div>
    </div>
  );
}

function useResolvedTheme(theme: PanelTheme): Exclude<PanelTheme, "auto"> {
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

function MockPanel({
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
        <span className="mock-colour" style={{ background: palette.accent }} />
        <output />
      </div>

      <div className="mock-actions">
        <span style={{ background: palette.field, borderColor: palette.line }}>
          copy config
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

function ThemeCards({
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

function CustomPalette({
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

const managers = [
  { name: "npm", cmd: "npm install -D @layout-lib/react" },
  { name: "pnpm", cmd: "pnpm add -D @layout-lib/react" },
  { name: "yarn", cmd: "yarn add -D @layout-lib/react" },
] as const;

const usage = `import { LayoutGrid } from "@layout-lib/react";

export function App() {
  return (
    <>
      <LayoutGrid />
      {}
    </>
  );
}`;

const next = `import { LayoutGrid } from "@layout-lib/react";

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

const palette = `<LayoutGrid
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

const config = `import type { Breakpoint } from "@layout-lib/core";

export const breakpoints: Breakpoint[] = [
  { name: "mobile",  minWidth: 0,    grid: { columns: 4,  gutter: 16, margin: 16, maxWidth: null } },
  { name: "tablet",  minWidth: 768,  grid: { columns: 8,  gutter: 24, margin: 32, maxWidth: null } },
  { name: "desktop", minWidth: 1280, grid: { columns: 12, gutter: 24, margin: 64, maxWidth: 1440 } },
];`;

const options = [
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
  ["toggleKey", '"g"', "toggle key (with Ctrl+Shift)"],
  ["panelKey", '"p"', "panel hide key"],
  ["persist", "true", "remember tweaks (localStorage)"],
  ["enabled", "dev only", "force it on or off"],
] as const;

export function App() {
  const withPanel =
    new URLSearchParams(window.location.search).get("panel") !== "0";

  const [visible, setVisible] = useState(false);
  const cmdCopy = useCopy();
  const paletteCopy = useCopy();
  const [pm, setPm] = useState(0);
  const command = managers[pm]!.cmd;

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const stored = window.localStorage.getItem("layout-lib:theme");
    return stored === "dark" ? "dark" : "light";
  });

  const [panelTheme, setPanelTheme] = useState<ThemePick>(
    () =>
      (new URLSearchParams(window.location.search).get("theme") as
        | ThemePick
        | null) ?? "auto",
  );
  const [custom, setCustom] = useState<PanelPalette>(blankCustom);
  const editing = panelTheme === "custom";

  const customSnippet = [
    "<LayoutGrid",
    '  theme="dark"',
    "  palette={{",
    ...paletteKeys.map((key) => `    ${key}: "${custom[key]}",`),
    "  }}",
    "/>",
  ].join("\n");

  const overlay = useLayoutOverlay({
    enabled: true,
    visible: false,
    opacity: 0.08,
    panel: withPanel,
    theme: editing ? "dark" : panelTheme,
    storageKey: "layout-lib:site",
  });

  useEffect(() => {
    overlay?.update({ palette: editing ? custom : {} });
  }, [overlay, editing, custom]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("layout-lib:theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!overlay) return;
    setVisible(overlay.getState().visible);
    const unsubscribe = overlay.subscribe((state) => setVisible(state.visible));
    return () => {
      unsubscribe();
    };
  }, [overlay]);

  return (
    <>
      <Loader />

      <div className="backdrop" aria-hidden>
        <div className="backdrop-grid">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      </div>

      <header className="topbar">
        <span className="wordmark">
          <span className="mark" />
          <span>
            layout<em>-lib</em>
          </span>
        </span>

        <nav className="links">
          <a href="#install">Install</a>
          <a href="#options">Options</a>
          <a href="#theme">Themes</a>
          <a href="#config">Config</a>
        </nav>

        <div className="actions">
          <button
            className="theme"
            aria-label={theme === "light" ? "Switch to dark" : "Switch to light"}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? "☾" : "☀"}
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <span className="badge">
            ★ Zero dependencies · 11.5 kB · 0 bytes in production
          </span>

          <h1>
            Your design grid, <em>always</em>
            <br />
            <span className="fade">in front of you.</span>
          </h1>

          <p className="lead">
            A responsive grid overlay that lives in your repo, not in a browser
            extension. Versioned config, your real breakpoints, and nothing at
            all in your production bundle.
          </p>

          <div className="cta">
            <button className="pill dark" onClick={() => cmdCopy.copy(command)}>
              {cmdCopy.copied
                ? cmdCopy.failed
                  ? "Copy blocked"
                  : "Copied!"
                : command}
            </button>

            <button className="pill light" onClick={() => overlay?.toggle()}>
              {visible ? "Hide the grid" : "Show the grid"}
              <span className="keys">
                <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd>
              </span>
            </button>
          </div>

          <Showcase />
        </section>

        <section className="strip">
          <span className="strip-label">
            Works
            <br />
            everywhere
          </span>
          <Marquee />
        </section>

        <div className="docs">
          <section className="block" id="install">
            <div className="block-head">
              <h2>Install</h2>
              <p>
                Mount the component once, at the root. The grid only runs in
                development, and the shortcut works right away.
              </p>
            </div>

            <div className="block-body">
              <div className="install">
                <div className="tabs mini" role="tablist">
                  {managers.map((manager, i) => (
                    <button
                      key={manager.name}
                      role="tab"
                      aria-selected={i === pm}
                      className={i === pm ? "tab on" : "tab"}
                      onClick={() => setPm(i)}
                    >
                      {manager.name}
                    </button>
                  ))}
                </div>

                <div className="cmd">
                  <code>
                    <span className="prompt">$</span> {command}
                  </code>
                  <button className="copy" onClick={() => cmdCopy.copy(command)}>
                    {cmdCopy.copied
                      ? cmdCopy.failed
                        ? "blocked"
                        : "copied!"
                      : "copy"}
                  </button>
                </div>
              </div>

              <Code file="src/App.tsx">{usage}</Code>
            </div>
          </section>

          <section className="block">
            <div className="block-head">
              <h2>Next.js</h2>
              <p>
                The package already carries the <code>"use client"</code>{" "}
                directive, so a server component renders it as is. No wrapper to
                write.
              </p>
            </div>
            <div className="block-body">
              <Code file="app/layout.tsx">{next}</Code>
            </div>
          </section>

          <section className="block" id="shortcuts">
            <div className="block-head">
              <h2>Shortcuts</h2>
              <p>
                Both are rebindable through the <code>toggleKey</code> and{" "}
                <code>panelKey</code> options.
              </p>
            </div>
            <div className="block-body">
              <div className="table">
                <div className="tr keys-row">
                  <span>
                    <kbd>Ctrl</kbd>
                    <kbd>Shift</kbd>
                    <kbd>G</kbd>
                  </span>
                  <span className="role">Show or hide the grid</span>
                </div>
                <div className="tr keys-row">
                  <span>
                    <kbd>Ctrl</kbd>
                    <kbd>Shift</kbd>
                    <kbd>P</kbd>
                  </span>
                  <span className="role">
                    Hide the panel entirely, or bring it back
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="block" id="options">
            <div className="block-head">
              <h2>Options</h2>
              <p>Every prop is optional.</p>
            </div>
            <div className="block-body">
              <div className="table">
                {options.map(([prop, value, role]) => (
                  <div className="tr" key={prop}>
                    <span className="prop">{prop}</span>
                    <span className="val">{value}</span>
                    <span className="role">{role}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="block" id="theme">
            <div className="block-head">
              <h2>Panel themes</h2>
              <p>
                Ten built-ins, plus <code>auto</code>, which follows the
                operating system live. Pick one to preview it below, or take{" "}
                <code>custom</code> and mix your own: every colour is yours, and
                the code to paste writes itself.
              </p>
            </div>
            <div className="block-body">
              <ThemeCards
                value={panelTheme}
                onPick={setPanelTheme}
                custom={custom}
              />
              <div className={editing ? "mock-stage editing" : "mock-stage"}>
                {editing && (
                  <CustomPalette
                    value={custom}
                    onChange={(patch) =>
                      setCustom((current) => ({ ...current, ...patch }))
                    }
                    onReset={() => setCustom(blankCustom())}
                  />
                )}
                <MockPanel
                  theme={editing ? "dark" : panelTheme}
                  custom={editing ? custom : undefined}
                />
              </div>
              {editing ? (
                <Code
                  file="your palette"
                  action={
                    <button
                      className="copy"
                      onClick={() => paletteCopy.copy(customSnippet)}
                    >
                      {paletteCopy.copied
                        ? paletteCopy.failed
                          ? "blocked"
                          : "copied!"
                        : "copy"}
                    </button>
                  }
                >
                  {customSnippet}
                </Code>
              ) : (
                <>
                  <Code>{`<LayoutGrid theme="${panelTheme}" />`}</Code>
                  <Code file="any colour you like">{palette}</Code>
                </>
              )}
            </div>
          </section>

          <section className="block" id="config">
            <div className="block-head">
              <h2>Your config, versioned</h2>
              <p>
                Tune the grid with the mouse, hit “copy config”, paste the result
                into your repo. The whole team then sees the same grid.
              </p>
            </div>
            <div className="block-body">
              <Code file="layout.config.ts">{config}</Code>
              <p className="note">
                Edit that file and any stale settings stored in the browser are
                ignored: the code wins.
              </p>
            </div>
          </section>
        </div>

        <section className="outro">
          <div className="outro-card">
            <h2>Stop eyeballing your layout.</h2>
            <p>
              One component, your real breakpoints, on every screen you own.
              Open source, MIT, and not a single byte in production.
            </p>

            <div className="outro-cta">
              <a className="pill light" href="#install">
                Get started
                <span className="arrow">→</span>
              </a>
              <a
                className="pill dark"
                href="https://github.com/amezir/layout-lib"
                target="_blank"
                rel="noreferrer noopener"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={githubPath} fill="currentColor" />
                </svg>
                Star on GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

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
    </>
  );
}
