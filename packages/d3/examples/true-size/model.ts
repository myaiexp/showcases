// The countries and where each has been moved to: pure state, no drawing
import { areaKm2, centroidOf, moveTo, type Land, type LonLat } from './move.ts';

export interface Country {
  id: string;
  name: string;
  land: Land;
  /** Centroid at home. */
  home: LonLat;
  /** True area, km². */
  area: number;
}

export interface Model {
  countries: Country[];
  byId: Map<string, Country>;
  /** Ids of moved countries, in the order they were first moved. */
  moved(): string[];
  isMoved(id: string): boolean;
  /** Where the country's centroid is now (its home when it has not been moved). */
  target(id: string): LonLat;
  setTarget(id: string, to: LonLat): void;
  clear(id: string): void;
  /** The country's land at its current place (cached until its target changes). */
  land(id: string): Land;
}

/** Antarctica spans the pole, which Mercator cannot draw: it stays out of the game. */
const HIDDEN = new Set(['Antarctica']);

export function createModel(features: Land[]): Model {
  const countries: Country[] = features
    .filter((f) => f.properties?.name && !HIDDEN.has(f.properties.name))
    .map((land) => ({ id: land.properties.name, name: land.properties.name, land, home: centroidOf(land), area: areaKm2(land) }));
  const byId = new Map(countries.map((c) => [c.id, c]));
  const targets = new Map<string, LonLat>();
  const cache = new Map<string, Land>();
  const need = (id: string): Country => {
    const c = byId.get(id);
    if (!c) throw new Error(`unknown country ${id}`);
    return c;
  };
  return {
    countries,
    byId,
    moved: () => [...targets.keys()],
    isMoved: (id) => targets.has(id),
    target: (id) => targets.get(id) ?? need(id).home,
    setTarget(id, to) {
      need(id);
      targets.set(id, [to[0], to[1]]);
      cache.delete(id);
    },
    clear(id) {
      targets.delete(id);
      cache.delete(id);
    },
    land(id) {
      const c = need(id);
      const to = targets.get(id);
      if (!to) return c.land;
      let hit = cache.get(id);
      if (!hit) {
        hit = moveTo(c.land, to, c.home);
        cache.set(id, hit);
      }
      return hit;
    },
  };
}
