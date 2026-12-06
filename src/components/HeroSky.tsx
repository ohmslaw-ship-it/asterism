"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type RefObject,
} from "react";

import {
  buildFigureLayouts,
  drawFiguresFrame,
  FIGURE_STAGGER_MS,
  getHeroLayoutSpec,
  LINE_DRAW_MS,
  listNamedAnchors,
  loadSkyCatalogues,
  scaleFiguresToCanvas,
  PARALLAX_CAP,
  renderFieldStarsBitmap,
  renderMilkyWayBitmap,
  type FigureDrawProgress,
  type FigureLayout,
  type LayoutMode,
} from "@/lib/sky";

type SkyReadyPayload = {
  anchors: ReturnType<typeof listNamedAnchors>;
  designWidth: number;
  designHeight: number;
};

type HeroSkyProps = {
  mode: LayoutMode;
  stageRef: RefObject<HTMLDivElement | null>;
  onReady: (payload: SkyReadyPayload) => void;
};

function easeOutStrong(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return 1 - (1 - x) ** 3;
}

function getDevicePixelRatio() {
  return Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio : 1);
}

export function HeroSky({ mode, stageRef, onReady }: HeroSkyProps) {
  const hazeRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const figuresRef = useRef<HTMLCanvasElement>(null);

  const hazeBitmapRef = useRef<HTMLCanvasElement | null>(null);
  const fieldBitmapRef = useRef<HTMLCanvasElement | null>(null);
  const figuresDataRef = useRef<FigureLayout[]>([]);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const decorOpacityRef = useRef(1);
  const figureProgressRef = useRef<FigureDrawProgress>({
    Orion: 1,
    Cygnus: 1,
    Lyra: 1,
  });

  const reducedMotionRef = useRef(false);
  const scrollYRef = useRef(0);
  const scrollRafRef = useRef<number | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const drawParallax = useCallback(() => {
    const { width, height, dpr } = sizeRef.current;
    const reduced = reducedMotionRef.current;
    const scroll = reduced
      ? 0
      : Math.min(PARALLAX_CAP, scrollYRef.current);
    const hazeOffset = scroll * 0.1;
    const fieldOffset = scroll * 0.05;

    const hazeCanvas = hazeRef.current;
    const fieldCanvas = fieldRef.current;
    const hazeBmp = hazeBitmapRef.current;
    const fieldBmp = fieldBitmapRef.current;
    const alpha = decorOpacityRef.current;

    if (hazeCanvas && hazeBmp) {
      const ctx = hazeCanvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, hazeCanvas.width, hazeCanvas.height);
        ctx.setTransform(dpr, 0, 0, dpr, 0, dpr * (40 + hazeOffset));
        ctx.globalAlpha = alpha;
        ctx.drawImage(hazeBmp, 0, 0, width, height + 80);
      }
    }

    if (fieldCanvas && fieldBmp) {
      const ctx = fieldCanvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, fieldCanvas.width, fieldCanvas.height);
        ctx.setTransform(dpr, 0, 0, dpr, 0, dpr * (40 + fieldOffset));
        ctx.globalAlpha = alpha;
        ctx.drawImage(fieldBmp, 0, 0, width, height + 80);
      }
    }
  }, []);

  const drawFigures = useCallback(() => {
    const canvas = figuresRef.current;
    const figures = figuresDataRef.current;
    const { width, height, dpr } = sizeRef.current;
    if (!canvas || figures.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawFiguresFrame(
      ctx,
      figures,
      figureProgressRef.current,
      dpr,
      width,
      height,
    );
  }, []);

  const paintFrame = useCallback(() => {
    drawParallax();
    drawFigures();
  }, [drawFigures, drawParallax]);

  const rebuildBitmaps = useCallback(async () => {
    const stage = stageRef.current;
    if (!stage) return;

    const rect = stage.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (width === 0 || height === 0) return;

    const dpr = getDevicePixelRatio();
    sizeRef.current = { width, height, dpr };

    const layoutSpec = getHeroLayoutSpec(mode);
    const { lines, stars, milkyWay } = await loadSkyCatalogues();
    const designFigures = buildFigureLayouts(layoutSpec, lines, stars);
    figuresDataRef.current = scaleFiguresToCanvas(
      designFigures,
      layoutSpec.designWidth,
      layoutSpec.designHeight,
      width,
      height,
    );

    onReadyRef.current({
      anchors: listNamedAnchors(designFigures),
      designWidth: layoutSpec.designWidth,
      designHeight: layoutSpec.designHeight,
    });

    hazeBitmapRef.current = renderMilkyWayBitmap(
      milkyWay,
      width,
      height,
      dpr,
    );
    fieldBitmapRef.current = renderFieldStarsBitmap(
      stars,
      width,
      height,
      dpr,
    );

    for (const canvas of [hazeRef.current, fieldRef.current]) {
      if (!canvas) continue;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round((height + 80) * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height + 80}px`;
    }

    if (figuresRef.current) {
      const figuresCanvas = figuresRef.current;
      figuresCanvas.width = Math.round(width * dpr);
      figuresCanvas.height = Math.round(height * dpr);
      figuresCanvas.style.width = `${width}px`;
      figuresCanvas.style.height = `${height}px`;
    }

    paintFrame();
  }, [mode, paintFrame, stageRef]);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    void rebuildBitmaps();
  }, [rebuildBitmaps]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(() => {
      void rebuildBitmaps();
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [rebuildBitmaps, stageRef]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    reducedMotionRef.current = reduced;

    if (reduced) {
      decorOpacityRef.current = 1;
      figureProgressRef.current = { Orion: 1, Cygnus: 1, Lyra: 1 };
      paintFrame();
      return;
    }

    decorOpacityRef.current = 0;
    figureProgressRef.current = { Orion: 0, Cygnus: 0, Lyra: 0 };

    const decorStart = performance.now();
    const decorDuration = 480;
    const order: Array<keyof FigureDrawProgress> = [
      "Orion",
      "Cygnus",
      "Lyra",
    ];
    const startTimes = {
      Orion: performance.now(),
      Cygnus: performance.now() + FIGURE_STAGGER_MS,
      Lyra: performance.now() + FIGURE_STAGGER_MS * 2,
    };

    let frameId = 0;
    const tick = (now: number) => {
      const decorT = Math.min(1, (now - decorStart) / decorDuration);
      decorOpacityRef.current = easeOutStrong(decorT);

      const nextProgress = { Orion: 0, Cygnus: 0, Lyra: 0 };
      for (const id of order) {
        const elapsed = now - startTimes[id];
        nextProgress[id] = easeOutStrong(elapsed / LINE_DRAW_MS);
      }
      figureProgressRef.current = nextProgress;
      paintFrame();

      const allDone = order.every(
        (id) => now - startTimes[id] >= LINE_DRAW_MS,
      );
      if (!allDone || decorT < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [mode, paintFrame]);

  useEffect(() => {
    const onScroll = () => {
      scrollYRef.current = window.scrollY;
      if (scrollRafRef.current != null) return;
      scrollRafRef.current = requestAnimationFrame(() => {
        scrollRafRef.current = null;
        drawParallax();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (scrollRafRef.current != null) {
        cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, [drawParallax]);

  return (
    <div className="hero-sky" aria-hidden="true">
      <canvas ref={hazeRef} className="hero-sky__layer hero-sky__haze" />
      <canvas ref={fieldRef} className="hero-sky__layer hero-sky__field" />
      <canvas ref={figuresRef} className="hero-sky__layer hero-sky__figures" />
    </div>
  );
}