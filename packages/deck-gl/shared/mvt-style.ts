// Seed Island styling for MVTLayer examples: fills, lines and sizes by layer and class
import type { Feature, Geometry } from 'geojson';

/** Properties a feature of the pretend vector tiles can carry (the fields vary by layer). */
export interface SeedProps {
  layerName: 'land' | 'landuse' | 'water' | 'roads' | 'buildings' | 'places';
  name?: string;
  class?: string;
  ref?: string;
  uid?: number;
  use?: string;
  height?: number;
  rank?: number;
  pop?: number;
  minzoom?: number;
}

export type SeedFeature = Feature<Geometry, SeedProps>;
type Rgb = [number, number, number];
type Rgba = [number, number, number, number];

const LANDUSE: Record<string, Rgb> = { park: [70, 140, 84], forest: [40, 92, 62], farm: [118, 112, 72] };
const BUILDING: Record<string, Rgb> = { office: [150, 164, 200], shop: [208, 176, 132], house: [184, 156, 150] };
const PLACE: Record<string, Rgb> = { city: [255, 110, 110], town: [255, 170, 90], village: [255, 220, 130], poi: [120, 220, 255] };

/** Fill colour of any feature: the land, its uses, the water, buildings and places. */
export function seedFill(f: SeedFeature): Rgba {
  const p = f.properties;
  switch (p.layerName) {
    case 'land':
      return p.class === 'island' ? [92, 116, 94, 255] : [40, 54, 72, 255];
    case 'landuse':
      return [...(LANDUSE[p.class ?? ''] ?? [90, 110, 90]), 255];
    case 'water':
      return [44, 96, 160, 255];
    case 'buildings':
      return [...(BUILDING[p.use ?? ''] ?? [180, 180, 180]), 255];
    case 'places':
      return [...(PLACE[p.class ?? ''] ?? [255, 255, 255]), 255];
    default:
      return [255, 255, 255, 255];
  }
}

/** Line colour: roads by class, the rest a faint outline. */
export function seedStroke(f: SeedFeature): Rgba {
  const p = f.properties;
  if (p.layerName === 'water') return [70, 130, 200, 255];
  if (p.layerName !== 'roads') return [20, 28, 40, 140];
  if (p.class === 'motorway') return [255, 196, 84, 255];
  if (p.class === 'path') return [170, 162, 130, 255];
  return [206, 214, 228, 255];
}

/** Line width in pixels: motorways wide, streets narrow, paths thin, rivers in between. */
export function seedWidth(f: SeedFeature): number {
  const p = f.properties;
  if (p.layerName === 'water') return 3;
  switch (p.class) {
    case 'motorway':
      return 5;
    case 'street':
      return 2;
    default:
      return 1;
  }
}

/** Point radius in pixels by place rank (1 is the biggest). */
export function seedRadius(f: SeedFeature): number {
  return 9 - 2 * (f.properties.rank ?? 4);
}
