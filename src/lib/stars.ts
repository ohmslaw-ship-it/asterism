type LonLat = [number, number];

export type ConstellationLineFeature = {
  type: "Feature";
  id: string;
  properties: {
    rank: string;
  };
  geometry: {
    type: "MultiLineString";
    coordinates: LonLat[][];
  };
};

export type ConstellationLines = {
  type: "FeatureCollection";
  features: ConstellationLineFeature[];
};

export type StarFeature = {
  type: "Feature";
  id: number;
  properties: {
    mag: number;
    bv: string;
  };
  geometry: {
    type: "Point";
    coordinates: LonLat;
  };
};

export type StarCatalog = {
  type: "FeatureCollection";
  features: StarFeature[];
};

export type MilkyWayFeature = {
  type: "Feature";
  id: string;
  properties: Record<string, never>;
  geometry: {
    type: "Polygon";
    coordinates: LonLat[][];
  };
};

export type MilkyWay = {
  type: "FeatureCollection";
  features: MilkyWayFeature[];
};

export async function loadConstellationLines(): Promise<ConstellationLines> {
  const response = await fetch("/data/constellations.lines.json");

  if (!response.ok) {
    throw new Error(
      `Failed to load constellation lines: ${response.status} ${response.statusText}`,
    );
  }

  return response.json() as Promise<ConstellationLines>;
}

export async function loadStars(): Promise<StarCatalog> {
  const response = await fetch("/data/stars.6.json");

  if (!response.ok) {
    throw new Error(
      `Failed to load stars: ${response.status} ${response.statusText}`,
    );
  }

  return response.json() as Promise<StarCatalog>;
}

export async function loadMilkyWay(): Promise<MilkyWay> {
  const response = await fetch("/data/milkyway.json");

  if (!response.ok) {
    throw new Error(
      `Failed to load Milky Way: ${response.status} ${response.statusText}`,
    );
  }

  return response.json() as Promise<MilkyWay>;
}