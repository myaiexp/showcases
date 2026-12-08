// A point that wanders over the globe at a speed given in kilometres per second
import { ll, type LonLat } from '../../shared/map.ts';

export function createGlide(start: LonLat): { readonly at: LonLat; step(dt: number, kmPerSec: number): LonLat } {
  let at = start;
  let heading = 0.7;
  let clock = 0;
  return {
    get at() {
      return at;
    },
    step(dt, kmPerSec) {
      clock += dt;
      heading += dt * (0.6 * Math.sin(clock * 0.37) + 0.3);
      const lat = Math.max(-75, Math.min(75, at[1] + (dt * kmPerSec * Math.cos(heading)) / 111.32));
      const lon = at[0] + (dt * kmPerSec * Math.sin(heading)) / (111.32 * Math.cos((lat * Math.PI) / 180));
      at = ll(((lon + 540) % 360) - 180, lat);
      return at;
    },
  };
}
