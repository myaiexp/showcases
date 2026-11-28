// Cumulus clouds drift over computed ridges while a low sun lights the terrain and the sky
import {
  Cartesian2,
  Cartesian3,
  CesiumWidget,
  Color,
  CloudCollection,
  CustomHeightmapTerrainProvider,
  createElevationBandMaterial,
  HeadingPitchRange,
  JulianDate,
  Math as CesiumMath,
  type CumulusCloud,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const CENTRE = { lon: 8.2, lat: 46.4 };

function ridges(lon: number, lat: number): number {
  const a = Math.abs(Math.sin(lon * 70 + Math.sin(lat * 45) * 1.7));
  const b = Math.abs(Math.sin(lat * 95 + Math.cos(lon * 38) * 2.1));
  return (1 - a) ** 2 * 1000 + (1 - b) ** 2 * 700 + 400;
}

/** A small seeded generator, so the sky is the same on every visit. */
function random(seed: number): () => number {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const size = 48;
  const terrainProvider = new CustomHeightmapTerrainProvider({
    width: size,
    height: size,
    callback(x, y, level) {
      const r = terrainProvider.tilingScheme.tileXYToRectangle(x, y, level);
      const heights = new Float32Array(size * size);
      for (let row = 0; row < size; row++) {
        const lat = CesiumMath.toDegrees(r.north - ((r.north - r.south) * row) / (size - 1));
        for (let col = 0; col < size; col++) {
          heights[row * size + col] = ridges(CesiumMath.toDegrees(r.west + ((r.east - r.west) * col) / (size - 1)), lat);
        }
      }
      return heights;
    },
  });

  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: naturalEarth(), terrainProvider, creditContainer: stage.credits }),
  );
  const scene = widget.scene;
  // Late afternoon in the Alps: a low sun warms the light and the sky near the horizon.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-07-01T17:40:00Z');
  scene.globe.enableLighting = true;
  // Computed terrain has no vertex normals, so sunlight cannot shade it: colour it by height instead.
  widget.scene.globe.material = createElevationBandMaterial({
    scene: widget.scene,
    layers: [
      {
        entries: [
          { height: 400, color: Color.fromCssColorString('#35603a') },
          { height: 1300, color: Color.fromCssColorString('#7b7448') },
          { height: 2100, color: Color.fromCssColorString('#8d8a86') },
          { height: 2600, color: Color.fromCssColorString('#f4f6f8') },
        ],
        extendDownwards: true,
        extendUpwards: true,
      },
    ],
  });

  // One collection draws every cloud; each is a billboard shaded from a 3D noise texture.
  const clouds = scene.primitives.add(new CloudCollection({ noiseDetail: 16 }));
  stage.onDispose(() => scene.primitives.remove(clouds));
  const rand = random(7);
  const count = stage.preview ? 18 : 45;
  const drifting: { cloud: CumulusCloud; lon: number; lat: number; height: number }[] = [];
  for (let i = 0; i < count; i++) {
    const lon = CENTRE.lon - 0.07 + rand() * 0.14;
    const lat = CENTRE.lat - 0.05 + rand() * 0.1;
    const height = 4200 + rand() * 1200;
    const w = 1500 + rand() * 1500;
    const cloud = clouds.add({
      position: Cartesian3.fromDegrees(lon, lat, height),
      scale: new Cartesian2(w, w * 0.45),
      maximumSize: new Cartesian3(w, w * 0.45, w * 0.4), // the cloud's volume inside its billboard, metres
      slice: 0.3 + rand() * 0.3,
      brightness: 1,
    });
    drifting.push({ cloud, lon, lat, height });
  }

  let wind = 1;
  const target = Cartesian3.fromDegrees(CENTRE.lon, CENTRE.lat, 3800);
  let heading = 0;
  stage.loop((dt) => {
    for (const d of drifting) {
      d.lon += dt * wind * 0.0012;
      if (d.lon > CENTRE.lon + 0.07) d.lon -= 0.14;
      d.cloud.position = Cartesian3.fromDegrees(d.lon, d.lat, d.height);
    }
    heading += dt * 0.05;
    widget.camera.lookAt(target, new HeadingPitchRange(heading, CesiumMath.toRadians(-4), 17000));
  });

  if (stage.bar) {
    slider(stage.bar, 'Wind', [0, 5, 0.1], wind, (v) => (wind = v));
    slider(stage.bar, 'Hour (UTC)', [4, 20, 0.25], 17.67, (v) => {
      const h = Math.floor(v);
      const m = Math.round((v - h) * 60);
      widget.clock.currentTime = JulianDate.fromIso8601(`2026-07-01T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00Z`);
    });
  }
  return () => stage.dispose();
};

export default mount;
