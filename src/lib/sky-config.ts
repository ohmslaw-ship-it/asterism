export type FigureId = "Orion" | "Cygnus" | "Lyra";

export const SKY_DESIGN = {
  width: 1440,
  height: 900,
} as const;

/** Target bounding height per figure at design width (independent scale). */
export const FIGURE_TARGET_HEIGHT: Record<FigureId, number> = {
  Orion: 340,
  Cygnus: 260,
  Lyra: 150,
};

export type ThemeCopy = {
  id: FigureId;
  name: string;
  customers: number;
  quote: string | null;
  praise: boolean;
};

export const THEME_COPY: ThemeCopy[] = [
  {
    id: "Orion",
    name: "Checkout is slow",
    customers: 9_412,
    quote: "Checkout took forty seconds.",
    praise: false,
  },
  {
    id: "Cygnus",
    name: "Login breaks on Android",
    customers: 3_874,
    quote: null,
    praise: false,
  },
  {
    id: "Lyra",
    name: "Love dark mode",
    customers: 1_106,
    quote: null,
    praise: true,
  },
];

export type FigurePlacement = {
  id: FigureId;
  centerXRatio: number;
  centerYRatio: number;
};

export const DESKTOP_PLACEMENTS: FigurePlacement[] = [
  { id: "Orion", centerXRatio: 0.38, centerYRatio: 0.3 },
  { id: "Cygnus", centerXRatio: 0.74, centerYRatio: 0.22 },
  { id: "Lyra", centerXRatio: 0.83, centerYRatio: 0.48 },
];

export const MOBILE_PLACEMENTS: FigurePlacement[] = [
  { id: "Orion", centerXRatio: 0.5, centerYRatio: 0.36 },
];

export const MILKY_WAY_ALPHA = {
  ol1: 0.07,
  ol2: 0.065,
} as const;

export const LINE_DRAW_MS = 900;
export const FIGURE_STAGGER_MS = 160;
export const PARALLAX_CAP = 720;
export const PARALLAX_PAD = 80;