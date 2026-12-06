"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { HeroSky, type SkyReadyPayload } from "@/components/HeroSky";
import { THEME_COPY } from "@/lib/sky-config";
import {
  assertClear,
  computeLeader,
  type FigureId,
  type LabelPlacement,
  type LayoutMode,
} from "@/lib/sky";

function useLayoutMode(): LayoutMode {
  const [mode, setMode] = useState<LayoutMode>("desktop");
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const apply = () => setMode(mq.matches ? "mobile" : "desktop");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return mode;
}

const COPY_BY_ID = Object.fromEntries(
  THEME_COPY.map((t) => [t.id, t]),
) as Record<FigureId, (typeof THEME_COPY)[number]>;

export function Hero() {
  const mode = useLayoutMode();
  const heroRef = useRef<HTMLElement>(null);
  const [sky, setSky] = useState<SkyReadyPayload | null>(null);
  const [hovered, setHovered] = useState<FigureId | null>(null);

  const onSkyReady = useCallback((payload: SkyReadyPayload) => {
    setSky(payload);
  }, []);

  useEffect(() => {
    if (!sky) return;
    const labels = sky.labelPlacements.map((p) => ({
      rect: p.rect,
      figureId: p.figureId,
    }));
    const leaders = sky.labelPlacements.map((p) => ({
      figureId: p.figureId,
      line: computeLeader(
        p.rect,
        sky.anchors[p.anchorKey],
        p.leaderSide,
      ),
    }));
    try {
      assertClear(sky.figures, labels, leaders);
    } catch (error) {
      console.warn("[asterism] assertClear:", error);
    }
  }, [sky]);

  const mapPos = (x: number, y: number) => {
    const w = sky?.designWidth ?? 1440;
    const h = sky?.designHeight ?? 900;
    return {
      left: `${(x / w) * 100}%`,
      top: `${(y / h) * 100}%`,
    };
  };

  return (
    <section className="hero" ref={heroRef}>
      <HeroSky mode={mode} hostRef={heroRef} onReady={onSkyReady} />
      <div className="hero__stage">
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

        {sky && (
          <div className="hero-labels">
            {sky.labelPlacements.map((placement) => (
              <ThemeLabel
                key={placement.figureId}
                placement={placement}
                anchor={sky.anchors[placement.anchorKey]}
                designWidth={sky.designWidth}
                designHeight={sky.designHeight}
                hovered={hovered === placement.figureId}
                onEnter={() => setHovered(placement.figureId)}
                onLeave={() => setHovered(null)}
                style={{
                  ...mapPos(placement.rect.x, placement.rect.y),
                  width: placement.rect.width,
                }}
              />
            ))}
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

function ThemeLabel({
  placement,
  anchor,
  designWidth,
  designHeight,
  hovered,
  onEnter,
  onLeave,
  style,
}: {
  placement: LabelPlacement;
  anchor: { x: number; y: number };
  designWidth: number;
  designHeight: number;
  hovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
  style: CSSProperties;
}) {
  const copy = COPY_BY_ID[placement.figureId];
  const leader = computeLeader(
    placement.rect,
    anchor,
    placement.leaderSide,
  );
  const titleClass = copy.praise ? "text-ink" : "text-coral";
  const align =
    placement.leaderSide === "right"
      ? "hero-label__inner--end"
      : "hero-label__inner--start";

  return (
    <div
      className="hero-label"
      style={style}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
    >
      <svg
        className={`hero-leader ${hovered ? "is-active" : ""}`}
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
      <div className={`hero-label__inner ${align}`}>
        <p className={`text-title-s ${titleClass}`}>{copy.name}</p>
        <p className="text-small text-muted tabular-nums">
          {copy.customers.toLocaleString("en-US")} customers
        </p>
        {copy.quote ? (
          <p className="text-quote hero-label__quote">
            &ldquo;{copy.quote}&rdquo;
          </p>
        ) : null}
      </div>
    </div>
  );
}