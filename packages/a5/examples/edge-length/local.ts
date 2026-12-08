// Flat local projection for cells too small for d3-geo (under about 6 m)
import type { GeoMap, Pt } from '../../shared/map.ts';

/** Screen position of `p` on a flat map centred on `centre`, `widthM` metres across the canvas. */
export function localProject(map: GeoMap, centre: Pt, widthM: number): (p: Pt) => [number, number] {
  const perM = map.width / widthM;
  const mPerDeg = 111195;
  const cos = Math.cos((centre[1] * Math.PI) / 180);
  return (p) => [map.width / 2 + (p[0] - centre[0]) * cos * mPerDeg * perM, map.height / 2 - (p[1] - centre[1]) * mPerDeg * perM];
}
