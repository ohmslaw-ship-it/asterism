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

const INK = "#EFE6D6";
const CORAL = "#D9573B";
const CORAL_STAR = "#EE9C88";

const CAMERA_LON = 90;
const CAMERA_LAT = 20;

const CUSTOMERS = {
  Orion: 9_412,
  Cygnus: 3_874,
  Lyra: 1_106,
} as const;

const ANCHOR_COORDS: Record<
  keyof typeof CUSTOMERS,
  [number, number]
> = {
  Orion: [88.79, 7.41],
  Cygnus: [-49.64, 45.28],
  Lyra: [-80.77, 38.78],
};

const CONSTELLATION_IDS: Record<keyof typeof CUSTOMERS, string> = {
  Orion: "Ori",
  Cygnus: "Cyg",
  Lyra: "Lyr",
};

export type FigureId = keyof typeof CUSTOMERS;

export type StarClass = "M1" | "M2" | "M3" | "M4" | "M5" | "field";

export type LayoutMode = "desktop" | "mobile";

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Leader = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

export type ProjectedPoint = {
  x: number;
  y: number;
  mag: number;
  hip: number;
};

export type ProjectedSegment = {
  a: ProjectedPoint;
  b: ProjectedPoint;
};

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
  constellationId: string;
};

export type HeroFigureSpec = {
  id: FigureId;
  centerX: number;
  centerY: number;
  targetWidth: number;
  targetHeight: number;
};

export type HeroLayoutSpec = {
  mode: LayoutMode;
  designWidth: number;
  designHeight: number;
  figures: HeroFigureSpec[];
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

function findNearestStar(
  ra: number,
  dec: number,
  stars: StarCatalog,
): StarCatalog["features"][number] {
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
  if (mode === "mobile") {
    return {
      mode,
      designWidth: 390,
      designHeight: 844,
      figures: [
        { id: "Orion", centerX: 230, centerY: 215, targetWidth: 138, targetHeight: 208 },
        { id: "Cygnus", centerX: 110, centerY: 405, targetWidth: 102, targetHeight: 118 },
        { id: "Lyra", centerX: 305, centerY: 420, targetWidth: 46, targetHeight: 72 },
      ],
    };
  }
  return {
    mode,
    designWidth: 1440,
    designHeight: 900,
    figures: [
      { id: "Orion", centerX: 860, centerY: 340, targetWidth: 278, targetHeight: 416 },
      { id: "Cygnus", centerX: 420, centerY: 470, targetWidth: 204, targetHeight: 233 },
      { id: "Lyra", centerX: 1120, centerY: 250, targetWidth: 94, targetHeight: 145 },
    ],
  };
}

export function projectFigure(
  figureId: FigureId,
  spec: HeroFigureSpec,
  lines: ConstellationLines,
  stars: StarCatalog,
): FigureLayout {
  const constellationId = CONSTELLATION_IDS[figureId];
  const feature = lines.features.find((f) => f.id === constellationId);
  if (!feature) {
    throw new Error(`Missing constellation ${constellationId}`);
  }

  const vertices = feature.geometry.coordinates.flat();
  let sumRa = 0;
  let sumDec = 0;
  for (const [ra, dec] of vertices) {
    sumRa += ra;
    sumDec += dec;
  }
  const centerRa = sumRa / vertices.length;
  const centerDec = sumDec / vertices.length;

  const projected = vertices.map(([ra, dec]) => {
    const p = stereographicProject(ra, dec, centerRa, centerDec);
    const nearest = findNearestStar(ra, dec, stars);
    return {
      x: p.x,
      y: p.y,
      mag: nearest.properties.mag,
      hip: nearest.id,
    };
  });

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const p of projected) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }

  const naturalW = maxX - minX;
  const naturalH = maxY - minY;
  const scale = Math.min(
    spec.targetWidth / naturalW,
    spec.targetHeight / naturalH,
  );
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  const mapPoint = (p: { x: number; y: number; mag: number; hip: number }) => ({
    x: spec.centerX + (p.x - midX) * scale,
    y: spec.centerY + (p.y - midY) * scale,
    mag: p.mag,
    hip: p.hip,
  });

  const points = projected.map(mapPoint);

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
        a: mapPoint({
          x: aProj.x,
          y: aProj.y,
          mag: aStar.properties.mag,
          hip: aStar.id,
        }),
        b: mapPoint({
          x: bProj.x,
          y: bProj.y,
          mag: bStar.properties.mag,
          hip: bStar.id,
        }),
      });
    }
  }

  const [anchorRa, anchorDec] = ANCHOR_COORDS[figureId];
  const anchorProj = stereographicProject(anchorRa, anchorDec, centerRa, centerDec);
  const anchorStar = findNearestStar(anchorRa, anchorDec, stars);

  const bboxX = spec.centerX + (minX - midX) * scale;
  const bboxY = spec.centerY + (minY - midY) * scale;

  return {
    id: figureId,
    centerX: spec.centerX,
    centerY: spec.centerY,
    bbox: {
      x: bboxX,
      y: bboxY,
      width: naturalW * scale,
      height: naturalH * scale,
    },
    anchor: mapPoint({
      x: anchorProj.x,
      y: anchorProj.y,
      mag: anchorStar.properties.mag,
      hip: anchorStar.id,
    }),
    points,
    segments,
    volumeFactor: volumeFactor(CUSTOMERS[figureId]),
    lineAlpha: LINE_ALPHA[figureId],
    praise: figureId === "Lyra",
    constellationId,
  };
}

export function buildFigureLayouts(
  layoutSpec: HeroLayoutSpec,
  lines: ConstellationLines,
  stars: StarCatalog,
): FigureLayout[] {
  return layoutSpec.figures.map((spec) =>
    projectFigure(spec.id, spec, lines, stars),
  );
}

export function listNamedAnchors(
  figures: FigureLayout[],
): Record<"Betelgeuse" | "Deneb" | "Vega", { x: number; y: number }> {
  const orion = figures.find((f) => f.id === "Orion");
  const cygnus = figures.find((f) => f.id === "Cygnus");
  const lyra = figures.find((f) => f.id === "Lyra");
  if (!orion || !cygnus || !lyra) {
    throw new Error("Missing hero figures for anchors");
  }
  return {
    Betelgeuse: { x: orion.anchor.x, y: orion.anchor.y },
    Deneb: { x: cygnus.anchor.x, y: cygnus.anchor.y },
    Vega: { x: lyra.anchor.x, y: lyra.anchor.y },
  };
}

function expandRect(rect: Rect, padding: number): Rect {
  return {
    x: rect.x - padding,
    y: rect.y - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
  };
}

function rectsIntersect(a: Rect, b: Rect) {
  return !(
    a.x + a.width <= b.x ||
    b.x + b.width <= a.x ||
    a.y + a.height <= b.y ||
    b.y + b.height <= a.y
  );
}

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rect: Rect,
) {
  const lines = [
    [rect.x, rect.y, rect.x + rect.width, rect.y],
    [rect.x + rect.width, rect.y, rect.x + rect.width, rect.y + rect.height],
    [rect.x + rect.width, rect.y + rect.height, rect.x, rect.y + rect.height],
    [rect.x, rect.y + rect.height, rect.x, rect.y],
  ] as const;

  function orient(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    cx: number,
    cy: number,
  ) {
    return (by - ay) * (cx - bx) - (bx - ax) * (cy - by);
  }

  function onSegment(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    cx: number,
    cy: number,
  ) {
    return (
      Math.min(ax, bx) <= cx &&
      cx <= Math.max(ax, bx) &&
      Math.min(ay, by) <= cy &&
      cy <= Math.max(ay, by)
    );
  }

  function segmentsCross(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    cx: number,
    cy: number,
    dx: number,
    dy: number,
  ) {
    const o1 = orient(ax, ay, bx, by, cx, cy);
    const o2 = orient(ax, ay, bx, by, dx, dy);
    const o3 = orient(cx, cy, dx, dy, ax, ay);
    const o4 = orient(cx, cy, dx, dy, bx, by);
    if (o1 !== o2 && o3 !== o4) return true;
    if (o1 === 0 && onSegment(ax, ay, bx, by, cx, cy)) return true;
    if (o2 === 0 && onSegment(ax, ay, bx, by, dx, dy)) return true;
    if (o3 === 0 && onSegment(cx, cy, dx, dy, ax, ay)) return true;
    if (o4 === 0 && onSegment(cx, cy, dx, dy, bx, by)) return true;
    return false;
  }

  for (const [rx1, ry1, rx2, ry2] of lines) {
    if (segmentsCross(x1, y1, x2, y2, rx1, ry1, rx2, ry2)) return true;
  }

  const pointIn =
    x1 >= rect.x &&
    x1 <= rect.x + rect.width &&
    y1 >= rect.y &&
    y1 <= rect.y + rect.height;
  return pointIn;
}

export function computeLeader(
  label: Rect,
  anchor: { x: number; y: number },
  side: "left" | "right",
): Leader {
  const startX = side === "right" ? label.x + label.width : label.x;
  const startY = label.y + label.height * 0.35;
  const dx = anchor.x - startX;
  const dy = anchor.y - startY;
  const angle = Math.atan2(dy, dx);
  const dist = Math.hypot(dx, dy);
  const length = Math.min(44, Math.max(28, dist - 12));
  const endX = anchor.x - Math.cos(angle) * 6;
  const endY = anchor.y - Math.sin(angle) * 6;
  return {
    x1: endX - Math.cos(angle) * length,
    y1: endY - Math.sin(angle) * length,
    x2: endX,
    y2: endY,
  };
}

export function assertClear(
  figures: FigureLayout[],
  labels: { rect: Rect; figureId: FigureId }[],
  leaders: { line: Leader; figureId: FigureId }[],
) {
  if (process.env.NODE_ENV !== "development") return;

  const paddedFigures = figures.map((f) => ({
    id: f.id,
    rect: expandRect(f.bbox, 12),
  }));

  for (let i = 0; i < labels.length; i += 1) {
    for (let j = i + 1; j < labels.length; j += 1) {
      if (rectsIntersect(labels[i].rect, labels[j].rect)) {
        throw new Error(
          `Label overlap between ${labels[i].figureId} and ${labels[j].figureId}`,
        );
      }
    }
    for (const figure of paddedFigures) {
      if (figure.id === labels[i].figureId) continue;
      if (rectsIntersect(labels[i].rect, figure.rect)) {
        throw new Error(
          `Label ${labels[i].figureId} intersects figure ${figure.id}`,
        );
      }
    }
  }

  for (const leader of leaders) {
    for (const figure of paddedFigures) {
      if (figure.id === leader.figureId) continue;
      if (
        segmentIntersectsRect(
          leader.line.x1,
          leader.line.y1,
          leader.line.x2,
          leader.line.y2,
          figure.rect,
        )
      ) {
        throw new Error(
          `Leader for ${leader.figureId} crosses figure ${figure.id}`,
        );
      }
    }
  }
}

function withAlpha(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawMilkyWayPolygons(
  ctx: CanvasRenderingContext2D,
  milkyWay: MilkyWay,
  width: number,
  height: number,
) {
  const projectCam = (ra: number, dec: number) => {
    const p = stereographicProject(ra, dec, CAMERA_LON, CAMERA_LAT);
    const cx = width / 2;
    const cy = height * 0.42;
    const k = Math.min(width, height) * 0.62;
    return { x: cx + p.x * k, y: cy + p.y * k };
  };

  for (const feature of milkyWay.features) {
    if (feature.id !== "ol1" && feature.id !== "ol2") continue;
    const alpha = feature.id === "ol1" ? 0.035 : 0.03;
    ctx.fillStyle = withAlpha(INK, alpha);
    for (const ring of feature.geometry.coordinates) {
      ctx.beginPath();
      ring.forEach(([ra, dec], index) => {
        const { x, y } = projectCam(ra, dec);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fill();
    }
  }
}

export function renderMilkyWayBitmap(
  milkyWay: MilkyWay,
  width: number,
  height: number,
  dpr: number,
) {
  const pad = 80;
  const bw = Math.round(width * dpr);
  const bh = Math.round((height + pad) * dpr);
  const off = document.createElement("canvas");
  off.width = bw;
  off.height = bh;
  const ctx = off.getContext("2d");
  if (!ctx) throw new Error("Cannot create Milky Way canvas");
  ctx.setTransform(dpr, 0, 0, dpr, 0, pad / 2);
  drawMilkyWayPolygons(ctx, milkyWay, width, height + pad);
  const blurred = document.createElement("canvas");
  blurred.width = bw;
  blurred.height = bh;
  const bctx = blurred.getContext("2d");
  if (!bctx) throw new Error("Cannot blur Milky Way");
  bctx.filter = "blur(56px)";
  bctx.drawImage(off, 0, 0);
  return blurred;
}

export function renderFieldStarsBitmap(
  stars: StarCatalog,
  width: number,
  height: number,
  dpr: number,
) {
  const pad = 80;
  const bw = Math.round(width * dpr);
  const bh = Math.round((height + pad) * dpr);
  const off = document.createElement("canvas");
  off.width = bw;
  off.height = bh;
  const ctx = off.getContext("2d");
  if (!ctx) throw new Error("Cannot create field canvas");
  ctx.setTransform(dpr, 0, 0, dpr, 0, pad / 2);

  const cx = width / 2;
  const cy = (height + pad) * 0.42;
  const k = Math.min(width, height + pad) * 0.62;

  for (const star of stars.features) {
    const mag = star.properties.mag;
    if (mag < 5 || mag > 6.3) continue;
    const [ra, dec] = star.geometry.coordinates;
    const p = stereographicProject(ra, dec, CAMERA_LON, CAMERA_LAT);
    const x = cx + p.x * k;
    const y = cy + p.y * k;
    if (x < -4 || y < -4 || x > width + 4 || y > height + pad + 4) continue;
    const r = starRadiusPx(mag, 1);
    ctx.fillStyle = withAlpha(INK, 0.35);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return off;
}

function drawHalo(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, 9);
  gradient.addColorStop(0, withAlpha(color, 0.14));
  gradient.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawSegment(
  ctx: CanvasRenderingContext2D,
  segment: ProjectedSegment,
  lineColor: string,
  lineAlpha: number,
  progress: number,
) {
  const { a, b } = segment;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len === 0) return;

  const brighter = a.mag <= b.mag ? a : b;
  const fainter = a.mag <= b.mag ? b : a;
  const width = lineWidthForPoint(brighter.mag);
  const gradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
  gradient.addColorStop(0, withAlpha(lineColor, lineAlpha * (a.mag <= b.mag ? 1 : 0.45)));
  gradient.addColorStop(1, withAlpha(lineColor, lineAlpha * (a.mag <= b.mag ? 0.45 : 1)));

  const drawLen = len * Math.min(1, Math.max(0, progress));
  const t = drawLen / len;
  const endX = a.x + dx * t;
  const endY = a.y + dy * t;

  ctx.strokeStyle = gradient;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
}

function uniquePoints(points: ProjectedPoint[]) {
  const seen = new Set<number>();
  const list: ProjectedPoint[] = [];
  for (const p of points) {
    if (seen.has(p.hip)) continue;
    seen.add(p.hip);
    list.push(p);
  }
  return list;
}

export type FigureDrawProgress = Record<FigureId, number>;

export function scaleFiguresToCanvas(
  figures: FigureLayout[],
  designWidth: number,
  designHeight: number,
  canvasWidth: number,
  canvasHeight: number,
): FigureLayout[] {
  const sx = canvasWidth / designWidth;
  const sy = canvasHeight / designHeight;
  const mapPoint = (p: ProjectedPoint) => ({
    ...p,
    x: p.x * sx,
    y: p.y * sy,
  });
  return figures.map((figure) => ({
    ...figure,
    centerX: figure.centerX * sx,
    centerY: figure.centerY * sy,
    bbox: {
      x: figure.bbox.x * sx,
      y: figure.bbox.y * sy,
      width: figure.bbox.width * sx,
      height: figure.bbox.height * sy,
    },
    anchor: {
      x: figure.anchor.x * sx,
      y: figure.anchor.y * sy,
    },
    points: figure.points.map(mapPoint),
    segments: figure.segments.map((segment) => ({
      a: mapPoint(segment.a),
      b: mapPoint(segment.b),
    })),
  }));
}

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
    const figProgress = progress[id];

    const lengths = figure.segments.map((s) =>
      Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y),
    );
    const totalLength = lengths.reduce((sum, len) => sum + len, 0);
    let remaining = totalLength * Math.min(1, Math.max(0, figProgress));

    figure.segments.forEach((segment, index) => {
      const len = lengths[index];
      if (remaining <= 0) return;
      const segProgress = Math.min(1, remaining / len);
      drawSegment(ctx, segment, lineColor, figure.lineAlpha, segProgress);
      remaining -= len;
    });

    if (figProgress < 1) continue;

    const stars = uniquePoints(figure.points);
    for (const star of stars) {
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

export const HERO_EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
export const LINE_DRAW_MS = 900;
export const FIGURE_STAGGER_MS = 160;
export const LABEL_FADE_MS = 120;
export const PARALLAX_CAP = 720;

export function figureFinishTimeMs(figure: FigureId) {
  const index = figure === "Orion" ? 0 : figure === "Cygnus" ? 1 : 2;
  return FIGURE_STAGGER_MS * index + LINE_DRAW_MS;
}