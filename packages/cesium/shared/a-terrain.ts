// Computed terrain for the Terrain examples: a mountain range around 10°E 45°N
import { Color, createElevationBandMaterial, CustomHeightmapTerrainProvider, Material, Math as CesiumMath, Scene } from 'cesium';

/** Where the range sits, in degrees. */
export const RANGE = { lon: 10, lat: 45 };

const peaks = [
  [0, 0, 5200, 0.22],
  [0.35, 0.12, 4300, 0.16],
  [-0.3, -0.18, 3600, 0.18],
  [0.05, -0.4, 2800, 0.2],
  [-0.5, 0.3, 3200, 0.14],
] as const;

/** Height in metres at a longitude/latitude in degrees: gaussian peaks over low ridges, zero at sea. */
export function mountains(lon: number, lat: number): number {
  const dx = lon - RANGE.lon;
  const dy = lat - RANGE.lat;
  let h = 0;
  for (const [px, py, ph, w] of peaks) h += ph * Math.exp(-((dx - px) ** 2 + (dy - py) ** 2) / (2 * w * w));
  h += 260 * (1 + Math.sin(dx * 47) * Math.cos(dy * 39)) * Math.exp(-(dx * dx + dy * dy) / 0.8);
  return Math.max(0, h - 80);
}

/** A heightmap provider that samples `height(lonDeg, latDeg)` on a size × size grid per tile. */
export function heightmapTerrain(height: (lon: number, lat: number) => number, size = 32): CustomHeightmapTerrainProvider {
  const provider: CustomHeightmapTerrainProvider = new CustomHeightmapTerrainProvider({
    width: size,
    height: size,
    callback(x, y, level) {
      const r = provider.tilingScheme.tileXYToRectangle(x, y, level);
      const out = new Float32Array(size * size);
      for (let row = 0; row < size; row++) {
        const lat = CesiumMath.toDegrees(r.north - ((r.north - r.south) * row) / (size - 1));
        for (let col = 0; col < size; col++) {
          out[row * size + col] = height(CesiumMath.toDegrees(r.west + ((r.east - r.west) * col) / (size - 1)), lat);
        }
      }
      return out;
    },
  });
  return provider;
}

/** Height tint for computed terrain, which has no normals to light: green lowlands to white peaks. */
export function reliefMaterial(scene: Scene, top = 5200): Material {
  const c = Color.fromCssColorString;
  return createElevationBandMaterial({
    scene,
    layers: [
      {
        entries: [
          { height: 0, color: c('#2d6a4f') },
          { height: top * 0.3, color: c('#b08968') },
          { height: top * 0.6, color: c('#7a7a7a') },
          { height: top, color: Color.WHITE },
        ],
        extendDownwards: true,
        extendUpwards: true,
      },
    ],
  });
}
