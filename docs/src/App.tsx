import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { defaultBreakpoints } from "@layout-lib/core";
import { useLayoutOverlay } from "@layout-lib/react";
import { githubPath, logos } from "./logos";
import {
  Backdrop,
  Code,
  Footer,
  Loader,
  MockPanel,
  Topbar,
  managers,
  siteBreakpoints,
  usage,
  useCopy,
} from "./ui";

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
  const [tab, setTab] = useState(() => {
    const width = window.innerWidth;
    if (width < 768) return 0;
    if (width < 1280) return 1;
    return 2;
  });
  const bp = defaultBreakpoints[tab]!;
  const { columns, gutter, margin } = bp.grid;
  const width = previews[tab]!.width;

  const stage = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;

    const fit = () => setScale(Math.min(1, element.clientWidth / width));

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
            <div className="site-bar">
              <span className="site-logo">
                atelier<em>*</em>
              </span>
              <nav className="site-nav">
                <span>Work</span>
                <span>Studio</span>
                <span>Journal</span>
              </nav>
              <span className="site-cta">Start a project</span>
              <span className="site-burger">
                <i />
                <i />
                <i />
              </span>
            </div>

            <h3 className="site-title">Brands built on a grid that holds.</h3>
            <p className="site-lead">
              Identity, web and motion for teams that sweat the last pixel.
              Twelve columns, no guesswork.
            </p>

            <div className="site-cards">
              <figure>
                <span className="site-img a" />
                <figcaption>
                  Nora Studio <small>Identity · 2026</small>
                </figcaption>
              </figure>
              <figure>
                <span className="site-img b" />
                <figcaption>
                  Field Notes <small>Editorial · 2025</small>
                </figcaption>
              </figure>
              <figure>
                <span className="site-img c" />
                <figcaption>
                  Loam Coffee <small>Packaging · 2025</small>
                </figcaption>
              </figure>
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

export function App() {
  const withPanel =
    new URLSearchParams(window.location.search).get("panel") !== "0";

  const [visible, setVisible] = useState(false);
  const [pm, setPm] = useState(0);
  const command = managers[pm]!.cmd;
  const cmdCopy = useCopy();

  const overlay = useLayoutOverlay({
    enabled: true,
    visible: false,
    opacity: 0.08,
    panel: withPanel,
    breakpoints: siteBreakpoints,
    storageKey: "layout-lib:site",
  });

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
      <Backdrop />

      <Topbar
        links={[
          { href: "#why", label: "Why" },
          { href: "#install", label: "Install" },
          { href: "#panel", label: "The panel" },
          { href: "#shortcuts", label: "Shortcuts" },
          { href: "/docs/", label: "Docs", strong: true },
        ]}
      />

      <main>
        <section className="hero">
          <span className="badge">
            ★ Zero dependencies · 6 kB gzip · 0 bytes in production
          </span>

          <h1>
            Your Figma grids,
            <br />
            <em>right</em> <span className="fade">in your browser.</span>
          </h1>

          <p className="lead">
            The grid your designer drew, laid over your real app while you build
            it. It lives in your repo, follows your own breakpoints, and ships
            nothing to production.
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

        <section className="why" id="why">
          <div className="why-head">
            <h2>Designers ship a grid. Developers ship a guess.</h2>
            <p>
              The columns exist in Figma. Your app renders in a browser. Between
              the two, nobody is checking.
            </p>
          </div>

          <div className="why-cards">
            <div className="why-card">
              <h3>You align by eye</h3>
              <p>
                Tab to Figma, tab back, squint. A card that sits four pixels off
                the column looks fine, until the day someone measures it.
              </p>
            </div>

            <div className="why-card">
              <h3>An extension belongs to whoever installed it</h3>
              <p>
                Every developer retypes the numbers by hand, nobody has quite the
                same, and on a real phone there is no extension at all.
              </p>
            </div>

            <div className="why-card answer">
              <h3>Here, the grid is a file in your repo</h3>
              <p>
                One config, versioned with your code. The whole team sees the same
                columns, on the project&apos;s own breakpoints, on every device.
                And production never sees a byte of it.
              </p>
            </div>
          </div>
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

          <section className="block" id="panel">
            <div className="block-head">
              <h2>Tune the grid with the mouse</h2>
              <p>
                The overlay carries a small panel. Every slider moves the columns
                under your cursor, live, on the breakpoint you are actually
                looking at.
              </p>
            </div>

            <div className="block-body">
              <div className="panel-live">
                <div className="panel-copy">
                  <ul className="panel-list">
                    <li>
                      <b>Drag, and the grid follows.</b> Columns, gutter, margin,
                      max-width, baseline, opacity, colour. The page repaints as
                      you move.
                    </li>
                    <li>
                      <b>It edits the breakpoint you see.</b> Resize the window
                      and the panel switches from desktop to tablet to mobile on
                      its own.
                    </li>
                    <li>
                      <b>Then keep it.</b> Hit <code>copy config</code> and it
                      hands you a TypeScript file to drop in your repo. The grid
                      stops being a guess and becomes part of the project.
                    </li>
                  </ul>

                  <button
                    className="pill dark"
                    onClick={() => overlay?.toggle()}
                  >
                    {visible ? "Hide the grid" : "Try it on this page"}
                    <span className="keys">
                      <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd>
                    </span>
                  </button>
                  <p className="note">
                    Drag it by its head bar. <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+
                    <kbd>P</kbd> makes it disappear entirely.
                  </p>
                </div>

                <MockPanel theme="auto" />
              </div>
            </div>
          </section>

          <section className="block" id="shortcuts">
            <div className="block-head">
              <h2>Shortcuts</h2>
              <p>
                Both are rebindable to any combination, through the{" "}
                <code>toggleKey</code> and <code>panelKey</code> options:{" "}
                <code>"alt+g"</code>, <code>"cmd+shift+g"</code>, whatever your
                hands prefer.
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
              <Code>{`<LayoutGrid toggleKey="alt+g" panelKey="alt+p" />`}</Code>
            </div>
          </section>
        </div>

        <section className="outro">
          <div className="outro-card">
            <h2>Stop eyeballing your layout.</h2>
            <p>
              One component, your real breakpoints, on every screen you own. Open
              source, MIT, and not a single byte in production.
            </p>

            <div className="outro-cta">
              <a className="pill light" href="/docs/">
                Read the docs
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

      <Footer />
    </>
  );
}
