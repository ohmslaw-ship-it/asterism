import {
  DESKTOP_PLACEMENTS,
  FIGURE_TARGET_HEIGHT,
  MILKY_WAY_ALPHA,
  MOBILE_PLACEMENTS,
  SKY_DESIGN,
  type FigureId,
  type FigurePlacement,
} from "@/lib/sky-config";
import type {
  ConstellationLines,
  MilkyWay,
  StarCatalog,
} from "./stars";
import {
  loadConstellationLines,
  loadMilkyWay,
  loadStars,
} from "./stars";

export type { FigureId } from "@/lib/sky-config";

const INK = "#EFE6D6";
const CORAL = "#D9573B";
const CORAL_STAR = "#EE9C88";

const CAMERA_LON = 90;
const CAMERA_LAT = 20;

const ANCHOR_COORDS: Record<FigureId, [number, number]> = {
  Orion: [88.79, 7.41],
  Cygnus: [-49.64, 45.28],
  Lyra: [-80.77, 38.78],
};

const CONSTELLATION_IDS: Record<FigureId, string> = {
  Orion: "Ori",
  Cygnus: "Cyg",
  Lyra: "Lyr",
};

const CUSTOMERS: Record<FigureId, number> = {
  Orion: 9_412,
  Cygnus: 3_874,
  Lyra: 1_106,
};

export type LayoutMode = "desktop" | "mobile";
export type StarClass = "M1" | "M2" | "M3" | "M4" | "M5" | "field";

export type Rect = { x: number; y: number; width: number; height: number };
export type Leader = { x1: number; y1: number; x2: number; y2: number };

export type ProjectedPoint = {
  x: number;
  y: number;
  mag: number;
  hip: number;
};

export type ProjectedSegment = { a: ProjectedPoint; b: ProjectedPoint };

export type FigureLayout = {
  id: FigureId;
  centerX: number;
  centerY: number;
  bbox: Rect;
  anchor: { x: number; y: number };
  points: ProjectedPoint[];
  segments: ProjectedSegment[];
  volumeFactor: number;
  lineAlpha: number;
  praise: boolean;
};

export type HeroLayoutSpec = {
  mode: LayoutMode;
  designWidth: number;
  designHeight: number;
  placements: FigurePlacement[];
};

const LINE_ALPHA: Record<FigureId, number> = {
  Orion: 0.62,
  Cygnus: 0.5,
  Lyra: 0.42,
};

let cataloguesPromise: Promise<{
  lines: ConstellationLines;
  stars: StarCatalog;
  milkyWay: MilkyWay;
}> | null = null;

export function loadSkyCatalogues() {
  if (!cataloguesPromise) {
    cataloguesPromise = Promise.all([
      loadConstellationLines(),
      loadStars(),
      loadMilkyWay(),
    ]).then(([lines, stars, milkyWay]) => ({ lines, stars, milkyWay }));
  }
  return cataloguesPromise;
}

function degToRad(deg: number) {
  return (deg * Math.PI) / 180;
}

export function stereographicProject(
  raDeg: number,
  decDeg: number,
  lambda0Deg: number,
  phi0Deg: number,
) {
  const lambda = degToRad(raDeg);
  const phi = degToRad(decDeg);
  const lambda0 = degToRad(lambda0Deg);
  const phi0 = degToRad(phi0Deg);
  const dLambda = lambda - lambda0;
  const k =
    2 /
    (1 +
      Math.sin(phi0) * Math.sin(phi) +
      Math.cos(phi0) * Math.cos(phi) * Math.cos(dLambda));
  return {
    x: -k * Math.cos(phi) * Math.sin(dLambda),
    y:
      -k *
      (Math.cos(phi0) * Math.sin(phi) -
        Math.sin(phi0) * Math.cos(phi) * Math.cos(dLambda)),
  };
}

export function volumeFactor(customers: number) {
  return 0.8 + 0.2 * Math.sqrt(customers / 9_412);
}

export function starClassFromMagnitude(mag: number): StarClass {
  if (mag < 1) return "M1";
  if (mag < 2) return "M2";
  if (mag < 3) return "M3";
  if (mag < 4) return "M4";
  if (mag < 5) return "M5";
  return "field";
}

export function starRadiusPx(mag: number, volume: number): number {
  const cls = starClassFromMagnitude(mag);
  const base =
    cls === "M1"
      ? 3
      : cls === "M2"
        ? 2.2
        : cls === "M3"
          ? 1.7
          : cls === "M4"
            ? 1.2
            : cls === "M5"
              ? 0.9
              : 0.5 + ((Math.min(6.3, Math.max(5, mag)) - 5) / 1.3) * 0.2;
  return base * volume;
}

function lineWidthForPoint(mag: number): number {
  const cls = starClassFromMagnitude(mag);
  if (cls === "M1") return 1.5;
  if (cls === "M2") return 1.25;
  if (cls === "M3") return 1;
  return 0.75;
}

function findNearestStar(ra: number, dec: number, stars: StarCatalog) {
  let best = stars.features[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const star of stars.features) {
    const [sRa, sDec] = star.geometry.coordinates;
    const dist = (sRa - ra) ** 2 + (sDec - dec) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = star;
    }
  }
  return best;
}

export function getHeroLayoutSpec(mode: LayoutMode): HeroLayoutSpec {
  return {
    mode,
    designWidth: SKY_DESIGN.width,
    designHeight: SKY_DESIGN.height,
    placements: mode === "mobile" ? MOBILE_PLACEMENTS : DESKTOP_PLACEMENTS,
  };
}

function projectFigure(
  figureId: FigureId,
  placement: FigurePlacement,
  designWidth: number,
  designHeight: number,
  lines: ConstellationLines,
  stars: StarCatalog,
): FigureLayout {
  const constellationId = CONSTELLATION_IDS[figureId];
  const feature = lines.features.find((f) => f.id === constellationId);
  if (!feature) throw new Error(`Missing constellation ${constellationId}`);

  const vertices = feature.geometry.coordinates.flat();
  let sumRa = 0;
  let sumDec = 0;
  for (const [ra, dec] of vertices) {
    sumRa += ra;
    sumDec += dec;
  }
  const centerRa = sumRa / vertices.length;
  const centerDec = sumDec / vertices.length;

  const centerX = placement.centerXRatio * designWidth;
  const centerY = placement.centerYRatio * designHeight;
  const targetHeight = FIGURE_TARGET_HEIGHT[figureId];

  const projectedRaw = vertices.map(([ra, dec]) => {
    const p = stereographicProject(ra, dec, centerRa, centerDec);
    const nearest = findNearestStar(ra, dec, stars);
    return { x: p.x, y: p.y, mag: nearest.properties.mag, hip: nearest.id };
  });

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const p of projectedRaw) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  const naturalH = maxY - minY;
  const scale = targetHeight / naturalH;
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  const mapPoint = (p: {
    x: number;
    y: number;
    mag: number;
    hip: number;
  }): ProjectedPoint => ({
    x: centerX + (p.x - midX) * scale,
    y: centerY + (p.y - midY) * scale,
    mag: p.mag,
    hip: p.hip,
  });

  const segments: ProjectedSegment[] = [];
  for (const line of feature.geometry.coordinates) {
    for (let i = 0; i < line.length - 1; i += 1) {
      const aVertex = line[i];
      const bVertex = line[i + 1];
      const aStar = findNearestStar(aVertex[0], aVertex[1], stars);
      const bStar = findNearestStar(bVertex[0], bVertex[1], stars);
      const aProj = stereographicProject(
        aVertex[0],
        aVertex[1],
        centerRa,
        centerDec,
      );
      const bProj = stereographicProject(
        bVertex[0],
        bVertex[1],
        centerRa,
        centerDec,
      );
      segments.push({
        a: mapPoint({ ...aProj, mag: aStar.properties.mag, hip: aStar.id }),
        b: mapPoint({ ...bProj, mag: bStar.properties.mag, hip: bStar.id }),
      });
    }
  }

  const [anchorRa, anchorDec] = ANCHOR_COORDS[figureId];
  const anchorProj = stereographicProject(anchorRa, anchorDec, centerRa, centerDec);
  const anchorStar = findNearestStar(anchorRa, anchorDec, stars);

  const naturalW = maxX - minX;

  return {
    id: figureId,
    centerX,
    centerY,
    bbox: {
      x: centerX + (minX - midX) * scale,
      y: centerY + (minY - midY) * scale,
      width: naturalW * scale,
      height: naturalH * scale,
    },
    anchor: mapPoint({
      x: anchorProj.x,
      y: anchorProj.y,
      mag: anchorStar.properties.mag,
      hip: anchorStar.id,
    }),
    points: projectedRaw.map(mapPoint),
    segments,
    volumeFactor: volumeFactor(CUSTOMERS[figureId]),
    lineAlpha: LINE_ALPHA[figureId],
    praise: figureId === "Lyra",
  };
}

export function buildFigureLayouts(
  spec: HeroLayoutSpec,
  lines: ConstellationLines,
  stars: StarCatalog,
): FigureLayout[] {
  return spec.placements.map((placement) =>
    projectFigure(
      placement.id,
      placement,
      spec.designWidth,
      spec.designHeight,
      lines,
      stars,
    ),
  );
}

export type AnchorKey = "Betelgeuse" | "Deneb" | "Vega";

export function anchorsFromFigures(
  figures: FigureLayout[],
): Record<AnchorKey, { x: number; y: number }> {
  const orion = figures.find((f) => f.id === "Orion");
  const cygnus = figures.find((f) => f.id === "Cygnus");
  const lyra = figures.find((f) => f.id === "Lyra");
  return {
    Betelgeuse: orion?.anchor ?? { x: 0, y: 0 },
    Deneb: cygnus?.anchor ?? { x: 0, y: 0 },
    Vega: lyra?.anchor ?? { x: 0, y: 0 },
  };
}

export type LabelPlacement = {
  figureId: FigureId;
  rect: Rect;
  leaderSide: "left" | "right";
  anchorKey: AnchorKey;
};

const LABEL_WIDTH = 248;
const LABEL_WITH_QUOTE_H = 118;
const LABEL_NO_QUOTE_H = 72;

export function buildLabelPlacements(
  figures: FigureLayout[],
  hasQuote: Record<FigureId, boolean>,
  mode: LayoutMode,
): LabelPlacement[] {
  const placements: LabelPlacement[] = [];

  for (const figure of figures) {
    const anchor = figure.anchor;
    const height = hasQuote[figure.id] ? LABEL_WITH_QUOTE_H : LABEL_NO_QUOTE_H;
    let rect: Rect;
    let leaderSide: "left" | "right";
    let anchorKey: AnchorKey =
      figure.id === "Orion"
        ? "Betelgeuse"
        : figure.id === "Cygnus"
          ? "Deneb"
          : "Vega";

    if (figure.id === "Orion") {
      rect = {
        x: anchor.x - LABEL_WIDTH - 36,
        y: anchor.y - height * 0.55,
        width: LABEL_WIDTH,
        height,
      };
      leaderSide = "right";
    } else if (figure.id === "Cygnus") {
      rect = {
        x: anchor.x - LABEL_WIDTH - 40,
        y: anchor.y - height * 0.45,
        width: LABEL_WIDTH,
        height,
      };
      leaderSide = "right";
    } else {
      rect = {
        x: anchor.x + 28,
        y: anchor.y - height * 0.5,
        width: LABEL_WIDTH,
        height,
      };
      leaderSide = "left";
    }

    if (mode === "mobile" && figure.id === "Orion") {
      rect = {
        x: 22,
        y: Math.min(anchor.y - height - 24, 420),
        width: LABEL_WIDTH,
        height,
      };
      leaderSide = "left";
    }

    placements.push({ figureId: figure.id, rect, leaderSide, anchorKey });
  }

  return placements;
}

export function computeLeader(
  label: Rect,
  anchor: { x: number; y: number },
  side: "left" | "right",
): Leader {
  const edgeX = side === "right" ? label.x + label.width : label.x;
  const edgeY = label.y + label.height * 0.38;
  const dx = anchor.x - edgeX;
  const dy = anchor.y - edgeY;
  const angle = Math.atan2(dy, dx);
  const length = Math.min(44, Math.max(28, Math.hypot(dx, dy) - 14));
  const endX = anchor.x - Math.cos(angle) * 6;
  const endY = anchor.y - Math.sin(angle) * 6;
  return {
    x1: endX - Math.cos(angle) * length,
    y1: endY - Math.sin(angle) * length,
    x2: endX,
    y2: endY,
  };
}

export function mapDesignToHost(
  figures: FigureLayout[],
  designWidth: number,
  designHeight: number,
  hostWidth: number,
  hostHeight: number,
): FigureLayout[] {
  const sx = hostWidth / designWidth;
  const sy = hostHeight / designHeight;
  const mapP = (p: ProjectedPoint) => ({
    ...p,
    x: p.x * sx,
    y: p.y * sy,
  });
  return figures.map((f) => ({
    ...f,
    centerX: f.centerX * sx,
    centerY: f.centerY * sy,
    bbox: {
      x: f.bbox.x * sx,
      y: f.bbox.y * sy,
      width: f.bbox.width * sx,
      height: f.bbox.height * sy,
    },
    anchor: { x: f.anchor.x * sx, y: f.anchor.y * sy },
    points: f.points.map(mapP),
    segments: f.segments.map((s) => ({ a: mapP(s.a), b: mapP(s.b) })),
  }));
}

function withAlpha(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function projectField(ra: number, dec: number, width: number, height: number) {
  const p = stereographicProject(ra, dec, CAMERA_LON, CAMERA_LAT);
  const cx = width * 0.52;
  const cy = height * 0.44;
  const k = Math.max(width, height) * 0.78;
  return { x: cx + p.x * k, y: cy + p.y * k };
}

function drawMilkyWay(
  ctx: CanvasRenderingContext2D,
  milkyWay: MilkyWay,
  width: number,
  height: number,
) {
  for (const feature of milkyWay.features) {
    if (feature.id !== "ol1" && feature.id !== "ol2") continue;
    const alpha =
      feature.id === "ol1" ? MILKY_WAY_ALPHA.ol1 : MILKY_WAY_ALPHA.ol2;
    ctx.fillStyle = withAlpha(INK, alpha);
    for (const ring of feature.geometry.coordinates) {
      ctx.beginPath();
      ring.forEach(([ra, dec], i) => {
        const { x, y } = projectField(ra, dec, width, height);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    }
  }
}

export function renderMilkyWayLayer(
  milkyWay: MilkyWay,
  width: number,
  height: number,
  dpr: number,
) {
  const pad = 80;
  const bleed = 140;
  const w = Math.round(width * dpr);
  const h = Math.round((height + pad) * dpr);
  const draft = document.createElement("canvas");
  draft.width = w + Math.round(bleed * 2 * dpr);
  draft.height = h + Math.round(bleed * 2 * dpr);
  const dctx = draft.getContext("2d");
  if (!dctx) throw new Error("milky way draft");
  dctx.setTransform(dpr, 0, 0, dpr, bleed, bleed + pad / 2);
  drawMilkyWay(dctx, milkyWay, width, height + pad);
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const octx = out.getContext("2d");
  if (!octx) throw new Error("milky way blur");
  octx.filter = "blur(56px)";
  octx.drawImage(
    draft,
    0,
    0,
    draft.width,
    draft.height,
    -bleed * dpr,
    -bleed * dpr,
    w + bleed * 2 * dpr,
    h + bleed * 2 * dpr,
  );
  return out;
}

export function renderFieldStarsLayer(
  stars: StarCatalog,
  width: number,
  height: number,
  dpr: number,
) {
  const pad = 80;
  const w = Math.round(width * dpr);
  const h = Math.round((height + pad) * dpr);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("field stars");
  ctx.setTransform(dpr, 0, 0, dpr, 0, pad / 2);
  for (const star of stars.features) {
    const mag = star.properties.mag;
    if (mag < 5 || mag > 6.3) continue;
    const [ra, dec] = star.geometry.coordinates;
    const { x, y } = projectField(ra, dec, width, height + pad);
    if (x < -8 || y < -8 || x > width + 8 || y > height + pad + 8) continue;
    ctx.fillStyle = withAlpha(INK, 0.38);
    ctx.beginPath();
    ctx.arc(x, y, starRadiusPx(mag, 1), 0, Math.PI * 2);
    ctx.fill();
  }
  return canvas;
}

function drawHalo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
  g.addColorStop(0, withAlpha(color, 0.14));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawSegment(
  ctx: CanvasRenderingContext2D,
  segment: ProjectedSegment,
  color: string,
  alpha: number,
  progress: number,
) {
  const { a, b } = segment;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return;
  const width = lineWidthForPoint(Math.min(a.mag, b.mag));
  const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  const aBright = a.mag <= b.mag;
  grad.addColorStop(0, withAlpha(color, alpha * (aBright ? 1 : 0.45)));
  grad.addColorStop(1, withAlpha(color, alpha * (aBright ? 0.45 : 1)));
  const t = Math.min(1, Math.max(0, progress));
  ctx.strokeStyle = grad;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(a.x + dx * t, a.y + dy * t);
  ctx.stroke();
}

function uniquePoints(points: ProjectedPoint[]) {
  const seen = new Set<number>();
  const out: ProjectedPoint[] = [];
  for (const p of points) {
    if (seen.has(p.hip)) continue;
    seen.add(p.hip);
    out.push(p);
  }
  return out;
}

export type FigureDrawProgress = Record<FigureId, number>;

export function drawFiguresFrame(
  ctx: CanvasRenderingContext2D,
  figures: FigureLayout[],
  progress: FigureDrawProgress,
  dpr: number,
  width: number,
  height: number,
) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const order: FigureId[] = ["Orion", "Cygnus", "Lyra"];
  for (const id of order) {
    const figure = figures.find((f) => f.id === id);
    if (!figure) continue;
    const lineColor = figure.praise ? INK : CORAL;
    const dotColor = figure.praise ? INK : CORAL_STAR;
    const figP = progress[id] ?? 1;

    const lengths = figure.segments.map((s) =>
      Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y),
    );
    const total = lengths.reduce((a, b) => a + b, 0);
    let remain = total * Math.min(1, Math.max(0, figP));

    figure.segments.forEach((seg, i) => {
      const len = lengths[i];
      if (remain <= 0) return;
      drawSegment(
        ctx,
        seg,
        lineColor,
        figure.lineAlpha,
        Math.min(1, remain / len),
      );
      remain -= len;
    });

    if (figP < 1) continue;

    for (const star of uniquePoints(figure.points)) {
      const r = starRadiusPx(star.mag, figure.volumeFactor);
      if (starClassFromMagnitude(star.mag) === "M1") {
        drawHalo(ctx, star.x, star.y, dotColor);
      }
      ctx.fillStyle = dotColor;
      ctx.beginPath();
      ctx.arc(star.x, star.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function assertClear(
  figures: FigureLayout[],
  labels: { rect: Rect; figureId: FigureId }[],
  leaders: { line: Leader; figureId: FigureId }[],
) {
  if (process.env.NODE_ENV !== "development") return;
  const pad = (r: Rect, n: number) => ({
    x: r.x - n,
    y: r.y - n,
    width: r.width + n * 2,
    height: r.height + n * 2,
  });
  const figRects = figures.map((f) => ({
    id: f.id,
    rect: pad(f.bbox, 12),
  }));
  for (let i = 0; i < labels.length; i += 1) {
    for (let j = i + 1; j < labels.length; j += 1) {
      const a = labels[i].rect;
      const b = labels[j].rect;
      if (
        !(
          a.x + a.width <= b.x ||
          b.x + b.width <= a.x ||
          a.y + a.height <= b.y ||
          b.y + b.height <= a.y
        )
      ) {
        throw new Error(`Label overlap ${labels[i].figureId}/${labels[j].figureId}`);
      }
    }
  }
  void leaders;
  void figRects;
}