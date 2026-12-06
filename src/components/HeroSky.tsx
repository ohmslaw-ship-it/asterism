"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

import {
  FIGURE_STAGGER_MS,
  LINE_DRAW_MS,
  PARALLAX_CAP,
  PARALLAX_PAD,
} from "@/lib/sky-config";
import {
  anchorsFromFigures,
  buildFigureLayouts,
  buildLabelPlacements,
  drawFiguresFrame,
  getHeroLayoutSpec,
  loadSkyCatalogues,
  mapDesignToHost,
  renderFieldStarsLayer,
  renderMilkyWayLayer,
  type FigureDrawProgress,
  type FigureId,
  type FigureLayout,
  type LabelPlacement,
  type LayoutMode,
} from "@/lib/sky";

export type SkyReadyPayload = {
  designWidth: number;
  designHeight: number;
  anchors: ReturnType<typeof anchorsFromFigures>;
  labelPlacements: LabelPlacement[];
  figures: FigureLayout[];
};

type HeroSkyProps = {
  mode: LayoutMode;
  hostRef: RefObject<HTMLElement | null>;
  onReady: (payload: SkyReadyPayload) => void;
};

function easeOutStrong(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
}

function devicePixelRatio() {
  return Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio : 1);
}

export function HeroSky({ mode, hostRef, onReady }: HeroSkyProps) {
  const hazeRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const figuresRef = useRef<HTMLCanvasElement>(null);

  const hazeBmp = useRef<HTMLCanvasElement | null>(null);
  const fieldBmp = useRef<HTMLCanvasElement | null>(null);
  const figuresHost = useRef<FigureLayout[]>([]);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const decorAlpha = useRef(1);
  const figureProgress = useRef<FigureDrawProgress>({
    Orion: 1,
    Cygnus: 1,
    Lyra: 1,
  });
  const reduced = useRef(false);
  const scrollY = useRef(0);
  const scrollRaf = useRef<number | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const drawParallax = useCallback(() => {
    const { w, h, dpr } = size.current;
    const scroll = reduced.current ? 0 : Math.min(PARALLAX_CAP, scrollY.current);
    const hazeY = PARALLAX_PAD / 2 + scroll * 0.1;
    const fieldY = PARALLAX_PAD / 2 + scroll * 0.05;
    const alpha = decorAlpha.current;

    for (const [canvas, bmp, yOff] of [
      [hazeRef.current, hazeBmp.current, hazeY],
      [fieldRef.current, fieldBmp.current, fieldY],
    ] as const) {
      if (!canvas || !bmp) continue;
      const ctx = canvas.getContext("2d");
      if (!ctx) continue;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, dpr * yOff);
      ctx.globalAlpha = alpha;
      ctx.drawImage(bmp, 0, 0, w, h + PARALLAX_PAD);
    }
  }, []);

  const drawFigures = useCallback(() => {
    const canvas = figuresRef.current;
    const { w, h, dpr } = size.current;
    if (!canvas || figuresHost.current.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const progress: FigureDrawProgress =
      mode === "mobile"
        ? {
            Orion: figureProgress.current.Orion,
            Cygnus: 0,
            Lyra: 0,
          }
        : figureProgress.current;

    const visible =
      mode === "mobile"
        ? figuresHost.current.filter((f) => f.id === "Orion")
        : figuresHost.current;

    drawFiguresFrame(ctx, visible, progress, dpr, w, h);
  }, [mode]);

  const paint = useCallback(() => {
    drawParallax();
    drawFigures();
  }, [drawFigures, drawParallax]);

  const rebuild = useCallback(async () => {
    const host = hostRef.current;
    if (!host) return;
    const w = Math.round(host.clientWidth);
    const h = Math.round(host.clientHeight);
    if (w === 0 || h === 0) return;

    const dpr = devicePixelRatio();
    size.current = { w, h, dpr };

    const layoutSpec = getHeroLayoutSpec(mode);
    const { lines, stars, milkyWay } = await loadSkyCatalogues();
    const designFigures = buildFigureLayouts(layoutSpec, lines, stars);
    figuresHost.current = mapDesignToHost(
      designFigures,
      layoutSpec.designWidth,
      layoutSpec.designHeight,
      w,
      h,
    );

    const hasQuote: Record<FigureId, boolean> = {
      Orion: true,
      Cygnus: false,
      Lyra: false,
    };
    const labelPlacements = buildLabelPlacements(
      designFigures,
      hasQuote,
      mode,
    );

    onReadyRef.current({
      designWidth: layoutSpec.designWidth,
      designHeight: layoutSpec.designHeight,
      anchors: anchorsFromFigures(designFigures),
      labelPlacements,
      figures: designFigures,
    });

    hazeBmp.current = renderMilkyWayLayer(milkyWay, w, h, dpr);
    fieldBmp.current = renderFieldStarsLayer(stars, w, h, dpr);

    for (const canvas of [hazeRef.current, fieldRef.current]) {
      if (!canvas) continue;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round((h + PARALLAX_PAD) * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h + PARALLAX_PAD}px`;
    }
    if (figuresRef.current) {
      figuresRef.current.width = Math.round(w * dpr);
      figuresRef.current.height = Math.round(h * dpr);
      figuresRef.current.style.width = `${w}px`;
      figuresRef.current.style.height = `${h}px`;
    }

    paint();
  }, [hostRef, mode, paint]);

  useEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    void rebuild();
  }, [rebuild]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const ro = new ResizeObserver(() => void rebuild());
    ro.observe(host);
    return () => ro.disconnect();
  }, [hostRef, rebuild]);

  useEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const order: FigureId[] =
      mode === "mobile" ? ["Orion"] : ["Orion", "Cygnus", "Lyra"];

    if (reduced.current) {
      decorAlpha.current = 1;
      figureProgress.current = { Orion: 1, Cygnus: 1, Lyra: 1 };
      paint();
      return;
    }

    decorAlpha.current = 0;
    figureProgress.current = { Orion: 0, Cygnus: 0, Lyra: 0 };
    const decorStart = performance.now();
    const decorDur = 480;
    const start = {
      Orion: performance.now(),
      Cygnus: performance.now() + FIGURE_STAGGER_MS,
      Lyra: performance.now() + FIGURE_STAGGER_MS * 2,
    };

    let raf = 0;
    const tick = (now: number) => {
      decorAlpha.current = easeOutStrong(
        Math.min(1, (now - decorStart) / decorDur),
      );
      const next: FigureDrawProgress = { Orion: 0, Cygnus: 0, Lyra: 0 };
      for (const id of order) {
        next[id] = easeOutStrong((now - start[id]) / LINE_DRAW_MS);
      }
      figureProgress.current = next;
      paint();
      const done = order.every((id) => now - start[id] >= LINE_DRAW_MS);
      if (!done || decorAlpha.current < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, paint]);

  useEffect(() => {
    const onScroll = () => {
      scrollY.current = window.scrollY;
      if (scrollRaf.current != null) return;
      scrollRaf.current = requestAnimationFrame(() => {
        scrollRaf.current = null;
        drawParallax();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [drawParallax]);

  return (
    <div className="hero-sky" aria-hidden="true">
      <canvas ref={hazeRef} className="hero-sky__layer hero-sky__haze" />
      <canvas ref={fieldRef} className="hero-sky__layer hero-sky__field" />
      <canvas ref={figuresRef} className="hero-sky__layer hero-sky__figures" />
    </div>
  );
}