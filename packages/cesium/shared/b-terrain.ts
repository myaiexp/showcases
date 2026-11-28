// A small rolling terrain computed in code, for ground-clamped primitives
import { Color, createElevationBandMaterial, CustomHeightmapTerrainProvider, Math as CesiumMath, type Scene } from 'cesium';

/** Terrain height in metres at a longitude/latitude in degrees: soft hills about 8 km across. */
export function hillHeight(lon: number, lat: number): number {
  return 450 + 300 * Math.sin(lon * 52) * Math.cos(lat * 61) + 150 * Math.sin(lon * 130 + lat * 110);
}

/** A CustomHeightmapTerrainProvider over `hillHeight`: the callback fills each tile row by row. */
export function hillTerrain(size = 32): CustomHeightmapTerrainProvider {
  const provider: CustomHeightmapTerrainProvider = new CustomHeightmapTerrainProvider({
    width: size,
    height: size,
    callback(x, y, level) {
      const r = provider.tilingScheme.tileXYToRectangle(x, y, level);
      const out = new Float32Array(size * size);
      for (let row = 0; row < size; row++) {
        const lat = CesiumMath.toDegrees(r.north - ((r.north - r.south) * row) / (size - 1));
        for (let col = 0; col < size; col++) {
          out[row * size + col] = hillHeight(CesiumMath.toDegrees(r.west + ((r.east - r.west) * col) / (size - 1)), lat);
        }
      }
      return out;
    },
  });
  return provider;
}

/** Colours the globe by height (green lowlands to sand ridges), the only way computed relief shows. */
export function colourByHeight(scene: Scene): void {
  const stops: [number, string][] = [[0, '#1f3a2a'], [350, '#3f6b3a'], [600, '#8a9a5b'], [800, '#c8b78a'], [950, '#e8e0d0']];
  scene.globe.material = createElevationBandMaterial({
    scene,
    layers: [
      {
        entries: stops.map(([height, css]) => ({ height, color: Color.fromCssColorString(css) })),
        extendDownwards: true,
        extendUpwards: true,
      },
    ],
  });
}
