"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { HeroSky } from "@/components/HeroSky";
import {
  assertClear,
  buildFigureLayouts,
  computeLeader as computeLeaderFromSky,
  getHeroLayoutSpec,
  loadSkyCatalogues,
  type FigureId,
  type LayoutMode,
  type Leader,
  type Rect,
} from "@/lib/sky";

type AnchorMap = {
  Betelgeuse: { x: number; y: number };
  Deneb: { x: number; y: number };
  Vega: { x: number; y: number };
};

function useLayoutMode(): LayoutMode {
  const [mode, setMode] = useState<LayoutMode>("desktop");

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const update = () => setMode(mq.matches ? "mobile" : "desktop");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return mode;
}

const DESKTOP_LABELS = {
  orion: { x: 484, y: 200, width: 240, height: 110 },
  cygnus: { x: 112, y: 388, width: 240, height: 52 },
  lyra: { x: 1205, y: 168, width: 200, height: 28 },
} as const;

const MOBILE_LABELS = {
  orion: { x: 22, y: 148, width: 200, height: 48 },
  cygnus: { x: 22, y: 368, width: 200, height: 44 },
  lyra: { x: 248, y: 336, width: 120, height: 22 },
} as const;

export function Hero() {
  const mode = useLayoutMode();
  const stageRef = useRef<HTMLDivElement>(null);
  const [anchors, setAnchors] = useState<AnchorMap | null>(null);
  const [designSize, setDesignSize] = useState({ width: 1440, height: 900 });
  const [hovered, setHovered] = useState<FigureId | null>(null);

  const onSkyReady = useCallback(
    (payload: {
      anchors: AnchorMap;
      designWidth: number;
      designHeight: number;
    }) => {
      setAnchors(payload.anchors);
      setDesignSize({
        width: payload.designWidth,
        height: payload.designHeight,
      });
    },
    [],
  );

  useEffect(() => {
    if (!anchors) return;

    void (async () => {
      const { lines, stars } = await loadSkyCatalogues();
      const spec = getHeroLayoutSpec(mode);
      const figures = buildFigureLayouts(spec, lines, stars);
      const labels: { rect: Rect; figureId: FigureId }[] =
        mode === "desktop"
          ? [
              { rect: DESKTOP_LABELS.orion, figureId: "Orion" },
              { rect: DESKTOP_LABELS.cygnus, figureId: "Cygnus" },
              { rect: DESKTOP_LABELS.lyra, figureId: "Lyra" },
            ]
          : [
              { rect: MOBILE_LABELS.orion, figureId: "Orion" },
              { rect: MOBILE_LABELS.cygnus, figureId: "Cygnus" },
              { rect: MOBILE_LABELS.lyra, figureId: "Lyra" },
            ];

      const leaders: { line: Leader; figureId: FigureId }[] =
        mode === "desktop"
          ? [
              {
                figureId: "Orion",
                line: computeLeaderFromSky(
                  DESKTOP_LABELS.orion,
                  anchors.Betelgeuse,
                  "right",
                ),
              },
              {
                figureId: "Cygnus",
                line: computeLeaderFromSky(
                  DESKTOP_LABELS.cygnus,
                  anchors.Deneb,
                  "right",
                ),
              },
              {
                figureId: "Lyra",
                line: computeLeaderFromSky(
                  DESKTOP_LABELS.lyra,
                  anchors.Vega,
                  "left",
                ),
              },
            ]
          : [
              {
                figureId: "Orion",
                line: computeLeaderFromSky(
                  MOBILE_LABELS.orion,
                  anchors.Betelgeuse,
                  "left",
                ),
              },
              {
                figureId: "Cygnus",
                line: computeLeaderFromSky(
                  MOBILE_LABELS.cygnus,
                  anchors.Deneb,
                  "left",
                ),
              },
              {
                figureId: "Lyra",
                line: computeLeaderFromSky(
                  MOBILE_LABELS.lyra,
                  anchors.Vega,
                  "right",
                ),
              },
            ];

      try {
        assertClear(figures, labels, leaders);
      } catch (error) {
        console.warn("[asterism] assertClear:", error);
      }
    })();
  }, [anchors, mode]);

  const mapStyle = (x: number, y: number): CSSProperties => {
    const w = designSize.width;
    const h = designSize.height;
    return {
      left: `${(x / w) * 100}%`,
      top: `${(y / h) * 100}%`,
    };
  };

  return (
    <section className="hero">
      <HeroSky mode={mode} stageRef={stageRef} onReady={onSkyReady} />
      <div className="hero__stage" ref={stageRef}>
        <header className="hero-nav">
          <span className="hero-nav__brand">Asterism</span>
          <nav className="hero-nav__links" aria-label="Primary">
            <Link href="#how" className="hero-nav__link hero-nav__link--desk">
              How it works
            </Link>
            <Link href="#report" className="hero-nav__link">
              Sample report
            </Link>
          </nav>
        </header>

        {anchors && (
          <div className="hero-labels">
            {mode === "desktop" ? (
              <>
                <FigureLabel
                  style={mapStyle(484, 200)}
                  hovered={hovered === "Orion"}
                  onEnter={() => setHovered("Orion")}
                  onLeave={() => setHovered(null)}
                  leader={computeLeaderFromSky(
                    DESKTOP_LABELS.orion,
                    anchors.Betelgeuse,
                    "right",
                  )}
                  designSize={designSize}
                  align="end"
                >
                  <p className="text-title-s text-coral">Checkout is slow</p>
                  <p className="text-small text-ink tabular-nums">
                    9,412 customers
                  </p>
                  <p className="text-quote hero-label__quote">
                    &ldquo;Checkout took forty seconds.&rdquo;
                  </p>
                </FigureLabel>

                <FigureLabel
                  style={mapStyle(112, 388)}
                  hovered={hovered === "Cygnus"}
                  onEnter={() => setHovered("Cygnus")}
                  onLeave={() => setHovered(null)}
                  leader={computeLeaderFromSky(
                    DESKTOP_LABELS.cygnus,
                    anchors.Deneb,
                    "right",
                  )}
                  designSize={designSize}
                  align="end"
                >
                  <p className="text-title-s text-coral">
                    Login breaks on Android
                  </p>
                  <p className="text-small text-muted">Android 14 only</p>
                </FigureLabel>

                <FigureLabel
                  style={mapStyle(1205, 168)}
                  hovered={hovered === "Lyra"}
                  onEnter={() => setHovered("Lyra")}
                  onLeave={() => setHovered(null)}
                  leader={computeLeaderFromSky(
                    DESKTOP_LABELS.lyra,
                    anchors.Vega,
                    "left",
                  )}
                  designSize={designSize}
                  align="start"
                >
                  <p className="text-title-s text-ink">Love dark mode</p>
                </FigureLabel>
              </>
            ) : (
              <>
                <FigureLabel
                  style={mapStyle(22, 148)}
                  hovered={hovered === "Orion"}
                  onEnter={() => setHovered("Orion")}
                  onLeave={() => setHovered(null)}
                  leader={computeLeaderFromSky(
                    MOBILE_LABELS.orion,
                    anchors.Betelgeuse,
                    "left",
                  )}
                  designSize={designSize}
                  align="start"
                >
                  <p className="text-title-s text-coral">Checkout is slow</p>
                  <p className="text-small text-ink tabular-nums">
                    9,412 customers
                  </p>
                </FigureLabel>
                <FigureLabel
                  style={mapStyle(22, 368)}
                  hovered={hovered === "Cygnus"}
                  onEnter={() => setHovered("Cygnus")}
                  onLeave={() => setHovered(null)}
                  leader={computeLeaderFromSky(
                    MOBILE_LABELS.cygnus,
                    anchors.Deneb,
                    "left",
                  )}
                  designSize={designSize}
                  align="start"
                >
                  <p className="text-title-s text-coral leading-tight">
                    Login breaks
                    <br />
                    on Android
                  </p>
                </FigureLabel>
                <FigureLabel
                  style={mapStyle(248, 336)}
                  hovered={hovered === "Lyra"}
                  onEnter={() => setHovered("Lyra")}
                  onLeave={() => setHovered(null)}
                  leader={computeLeaderFromSky(
                    MOBILE_LABELS.lyra,
                    anchors.Vega,
                    "right",
                  )}
                  designSize={designSize}
                  align="end"
                >
                  <p className="text-title-s text-ink">Love dark mode</p>
                </FigureLabel>
              </>
            )}
          </div>
        )}

        <div className="hero__horizon" aria-hidden="true" />

        <div className="hero__copy">
          <h1 className="hero__headline text-display-xl text-ink measure-head">
            Asterism reads your reviews and tells you what to fix first.
          </h1>

          <div className="hero__aside">
            <p className="hero__subhead text-body-l text-muted measure-body">
              It reads every app review and support ticket, groups the repeats
              into themes, and ranks them by how many customers each one affects.
            </p>
            <Link href="#report" className="hero-cta">
              Open the sample report
            </Link>
          </div>
        </div>

        <p className="hero__support text-quote-l text-ink">
          By morning, you&apos;ll know what to fix.
        </p>
      </div>
    </section>
  );
}

function FigureLabel({
  children,
  style,
  hovered,
  onEnter,
  onLeave,
  leader,
  designSize,
  align,
}: {
  children: ReactNode;
  style: CSSProperties;
  hovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
  leader: Leader;
  designSize: { width: number; height: number };
  align: "start" | "end";
}) {
  return (
    <div
      className="hero-label"
      style={style}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <LeaderSvg
        leader={leader}
        designWidth={designSize.width}
        designHeight={designSize.height}
        active={hovered}
      />
      <div className={`hero-label__inner hero-label__inner--${align}`}>
        {children}
      </div>
    </div>
  );
}

function LeaderSvg({
  leader,
  designWidth,
  designHeight,
  active,
}: {
  leader: Leader;
  designWidth: number;
  designHeight: number;
  active: boolean;
}) {
  return (
    <svg
      className={`hero-leader ${active ? "is-active" : ""}`}
      viewBox={`0 0 ${designWidth} ${designHeight}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <line
        x1={leader.x1}
        y1={leader.y1}
        x2={leader.x2}
        y2={leader.y2}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}