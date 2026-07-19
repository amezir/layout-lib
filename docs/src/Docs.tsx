import { useEffect, useState } from "react";
import { useLayoutOverlay } from "@layout-lib/react";
import type { PanelPalette } from "@layout-lib/react";
import {
  Backdrop,
  Code,
  CustomPalette,
  Footer,
  Loader,
  MockPanel,
  ThemeCards,
  Topbar,
  apiUsage,
  blankCustom,
  buildScriptUsage,
  configUsage,
  cssConsume,
  cssExportSample,
  cssVarsUsage,
  managers,
  nextUsage,
  options,
  paletteKeys,
  paletteUsage,
  rebindUsage,
  siteBreakpoints,
  usage,
  useCopy,
  type ThemePick,
} from "./ui";

const nav = [
  {
    group: "Get started",
    items: [
      { id: "install", label: "Installation" },
      { id: "next", label: "Next.js" },
    ],
  },
  {
    group: "The grid",
    items: [
      { id: "options", label: "Options" },
      { id: "config", label: "Your breakpoints" },
      { id: "css", label: "The grid in your CSS" },
      { id: "shortcuts", label: "Shortcuts" },
    ],
  },
  {
    group: "The panel",
    items: [
      { id: "theme", label: "Panel themes" },
      { id: "custom", label: "Your own palette" },
    ],
  },
  {
    group: "Going further",
    items: [
      { id: "api", label: "Driving it from code" },
      { id: "production", label: "In production" },
    ],
  },
];

const sectionIds = nav.flatMap((section) => section.items.map((i) => i.id));

function useActiveSection() {
  const [active, setActive] = useState(sectionIds[0]!);

  useEffect(() => {
    const readingLine = 140;

    const bottomZone = 200;

    const onScroll = () => {
      let current = sectionIds[0]!;
      for (const id of sectionIds) {
        const element = document.getElementById(id);
        if (!element) continue;
        if (element.getBoundingClientRect().top <= readingLine) current = id;
      }

      const left =
        document.body.scrollHeight - window.innerHeight - window.scrollY;
      setActive(left <= bottomZone ? sectionIds[sectionIds.length - 1]! : current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return active;
}

function DocsNav() {
  const active = useActiveSection();

  return (
    <aside className="doc-nav">
      <nav>
        {nav.map((section) => (
          <div className="doc-group" key={section.group}>
            <span className="doc-group-title">{section.group}</span>
            <ul className="doc-links">
              {section.items.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={item.id === active ? "doc-link on" : "doc-link"}
                    aria-current={item.id === active ? "true" : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

export function Docs() {
  const withPanel =
    new URLSearchParams(window.location.search).get("panel") !== "0";

  const [pm, setPm] = useState(0);
  const command = managers[pm]!.cmd;
  const cmdCopy = useCopy();
  const paletteCopy = useCopy();

  const [panelTheme, setPanelTheme] = useState<ThemePick>("auto");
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
    breakpoints: siteBreakpoints,
    storageKey: "layout-lib:site",
  });

  useEffect(() => {
    overlay?.update({ palette: editing ? custom : {} });
  }, [overlay, editing, custom]);

  return (
    <>
      <Loader />
      <Backdrop />

      <Topbar
        links={[
          { href: "/", label: "Home" },
          { href: "/#panel", label: "The panel" },
          {
            href: "https://www.npmjs.com/package/@layout-lib/react",
            label: "npm",
            external: true,
          },
          {
            href: "https://github.com/amezir/layout-lib",
            label: "GitHub",
            external: true,
          },
        ]}
      />

      <main className="doc-layout">
        <DocsNav />

        <div className="doc-content">
          <header className="doc-intro">
            <span className="badge">Documentation</span>
            <h1>
              Everything <em>you can</em> <span className="fade">change.</span>
            </h1>
            <p className="lead">
              The overlay works with no props at all. This page is for the day
              you want something else: your own breakpoints, your own colours, or
              the grid driven from your own code.
            </p>
          </header>

          <section className="doc-section" id="install">
            <h2>Installation</h2>
            <p>
              One dev dependency, one component at the root of your app. The
              overlay only runs in development, and the shortcut works right
              away.
            </p>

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
          </section>

          <section className="doc-section" id="next">
            <h2>Next.js</h2>
            <p>
              The package already carries the <code>"use client"</code>{" "}
              directive, so a server component renders it as is. No wrapper to
              write.
            </p>
            <Code file="app/layout.tsx">{nextUsage}</Code>
          </section>

          <section className="doc-section" id="options">
            <h2>Options</h2>
            <p>
              Every prop below is optional, and the defaults are the ones you saw
              on the home page. Pass only what you want to change.
            </p>
            <div className="table">
              {options.map(([prop, value, role]) => (
                <div className="tr" key={prop}>
                  <span className="prop">{prop}</span>
                  <span className="val">{value}</span>
                  <span className="role">{role}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="doc-section" id="config">
            <h2>Your breakpoints</h2>
            <p>
              Tune the grid in the panel, hit <code>copy config</code>, and paste
              the file it gives you. From then on the grid is the project&apos;s,
              not the browser&apos;s.
            </p>
            <Code file="layout.config.ts">{configUsage}</Code>
            <Code>{`<LayoutGrid breakpoints={breakpoints} />`}</Code>
            <p className="note">
              A breakpoint applies from its <code>minWidth</code> upwards. Edit
              that file and any stale settings stored in the browser are dropped:
              the code wins.
            </p>
          </section>

          <section className="doc-section" id="css">
            <h2>The grid in your CSS</h2>
            <p>
              Seeing the columns is half the job; the other half is building on
              them. With <code>cssVars</code>, the active breakpoint&apos;s grid
              is mirrored as custom properties on <code>&lt;html&gt;</code>:{" "}
              <code>--ll-columns</code>, <code>--ll-gutter</code>,{" "}
              <code>--ll-margin</code> and <code>--ll-max-width</code>. Drag a
              slider in the panel and any CSS that reads them moves with it.
            </p>
            <Code>{cssVarsUsage}</Code>
            <Code file="your stylesheet">{cssConsume}</Code>
            <p>
              Once the config is frozen, the panel&apos;s <code>css</code>{" "}
              button, or <code>overlay.exportCss()</code>, writes the same
              variables as static CSS, one media query per breakpoint. That
              version ships to production; the overlay itself still does not.
            </p>
            <Code file="grid.css">{cssExportSample}</Code>
            <p className="note">
              Tailwind: <code>overlay.exportTailwind()</code> generates a config
              fragment whose tokens read those variables, so{" "}
              <code>grid-cols-layout</code>, <code>gap-gutter</code>,{" "}
              <code>px-margin</code> and <code>max-w-content</code> follow your
              breakpoints on their own. All three generators are also plain
              exports of <code>@layout-lib/core</code>, handy in a build script:
            </p>
            <Code file="scripts/grid.ts">{buildScriptUsage}</Code>
          </section>

          <section className="doc-section" id="shortcuts">
            <h2>Shortcuts</h2>
            <p>
              Both are rebindable to any combination, through the{" "}
              <code>toggleKey</code> and <code>panelKey</code> options:{" "}
              <code>"alt+g"</code>, <code>"cmd+shift+g"</code>, or a bare key
              like <code>"g"</code>, which keeps the Ctrl+Shift pairing. The
              panel&apos;s hint line always shows the active binding.
            </p>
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
            <Code>{rebindUsage}</Code>
          </section>

          <section className="doc-section" id="theme">
            <h2>Panel themes</h2>
            <p>
              The panel is a tool, not decoration: it should sit over your app
              without shouting. Ten built-ins, plus <code>auto</code>, which
              follows the operating system live.
            </p>
            <ThemeCards
              value={panelTheme}
              onPick={setPanelTheme}
              custom={custom}
            />
          </section>

          <section className="doc-section" id="custom">
            <h2>Your own palette</h2>
            <p>
              Take <code>custom</code> above and mix your own: every colour is
              yours, and the code to paste writes itself. Anything you leave out
              keeps the theme&apos;s value, and <code>accent</code> defaults to
              the grid colour.
            </p>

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
              <Code file="any colour you like">{paletteUsage}</Code>
            )}
          </section>

          <section className="doc-section" id="api">
            <h2>Driving it from your code</h2>
            <p>
              <code>useLayoutOverlay()</code> returns the same overlay, panel or
              no panel, so you can wire the grid to your own UI.
            </p>
            <Code file="src/App.tsx">{apiUsage}</Code>
            <p className="note">
              The full handle: <code>show</code>, <code>hide</code>,{" "}
              <code>toggle</code>, <code>togglePanel</code>, <code>update</code>,{" "}
              <code>updateActiveGrid</code>, <code>getState</code>,{" "}
              <code>getActiveBreakpoint</code>, <code>exportConfig</code>,{" "}
              <code>exportCss</code>, <code>exportTailwind</code>,{" "}
              <code>subscribe</code>, <code>destroy</code>.
            </p>
          </section>

          <section className="doc-section" id="production">
            <h2>In production</h2>
            <p>
              <code>&lt;LayoutGrid /&gt;</code> only runs when{" "}
              <code>NODE_ENV</code> is not <code>production</code>, and the core
              is pulled in through a dynamic import: the production build files
              it away in a chunk that is never fetched.
            </p>
            <p className="note">
              If no bundler defines <code>NODE_ENV</code>, the overlay stays
              dark. A missing grid beats a pink one served to your users, so pass{" "}
              <code>enabled</code> explicitly in that case.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
}
