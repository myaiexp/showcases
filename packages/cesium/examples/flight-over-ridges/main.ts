// An airliner loops over computed mountains while wind turbines turn on the ridges below
import {
  Cartesian3,
  CesiumWidget,
  ClockRange,
  Color,
  CustomHeightmapTerrainProvider,
  createElevationBandMaterial,
  HeightReference,
  JulianDate,
  Math as CesiumMath,
  PolylineGlowMaterialProperty,
  SampledPositionProperty,
  VelocityOrientationProperty,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { airplane, windTurbine } from '../../shared/models.ts';

/** Ridged hills in metres at a longitude/latitude in degrees: folded sines a few km apart. */
function ridges(lon: number, lat: number): number {
  const a = Math.abs(Math.sin(lon * 70 + Math.sin(lat * 45) * 1.7));
  const b = Math.abs(Math.sin(lat * 95 + Math.cos(lon * 38) * 2.1));
  const c = Math.sin(lon * 230 + lat * 190) * 0.12;
  return Math.max(0, (1 - a) ** 2 * 1700 + (1 - b) ** 2 * 1100 + c * 500 + 400);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  // Terrain computed per tile: the callback returns a width × height grid of heights for tile (x, y, level).
  const size = 64;
  const terrainProvider = new CustomHeightmapTerrainProvider({
    width: size,
    height: size,
    callback(x, y, level) {
      const r = terrainProvider.tilingScheme.tileXYToRectangle(x, y, level);
      const heights = new Float32Array(size * size);
      for (let row = 0; row < size; row++) {
        const lat = CesiumMath.toDegrees(r.north - ((r.north - r.south) * row) / (size - 1));
        for (let col = 0; col < size; col++) {
          const lon = CesiumMath.toDegrees(r.west + ((r.east - r.west) * col) / (size - 1));
          heights[row * size + col] = ridges(lon, lat);
        }
      }
      return heights;
    },
  });

  const widget = stage.own(
    new CesiumWidget(stage.container, {
      baseLayer: naturalEarth(),
      terrainProvider,
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );
  widget.scene.globe.enableLighting = true;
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
  widget.scene.globe.depthTestAgainstTerrain = true;

  // One lap of a 6 km circle in 80 s, sampled every 5 s; the clock loops it.
  const start = JulianDate.fromIso8601('2026-06-21T07:30:00Z');
  const stop = JulianDate.addSeconds(start, 80, new JulianDate());
  const clock = widget.clock;
  clock.startTime = start.clone();
  clock.stopTime = stop.clone();
  clock.currentTime = start.clone();
  clock.clockRange = ClockRange.LOOP_STOP;

  const centre = { lon: 8.2, lat: 46.4 };
  const position = new SampledPositionProperty();
  for (let s = 0; s <= 80; s += 5) {
    const angle = (s / 80) * 2 * Math.PI;
    const lon = centre.lon + 0.08 * Math.cos(angle);
    const lat = centre.lat + 0.055 * Math.sin(angle);
    position.addSample(JulianDate.addSeconds(start, s, new JulianDate()), Cartesian3.fromDegrees(lon, lat, 3600 + 300 * Math.sin(angle * 2)));
  }

  const plane = widget.entities.add({
    position,
    orientation: new VelocityOrientationProperty(position),
    // The tracking camera starts at this offset (metres, east/north/up of the plane).
    viewFrom: new Cartesian3(-700, -700, 300),
    model: { uri: airplane(), minimumPixelSize: 48, scale: 4 },
    path: {
      leadTime: 0,
      trailTime: 30,
      width: 8,
      material: new PolylineGlowMaterialProperty({ glowPower: 0.25, color: Color.ORANGE }),
    },
  });

  // Turbines stand on the terrain: CLAMP_TO_GROUND samples the heightmap under each one.
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * 2 * Math.PI;
    widget.entities.add({
      position: Cartesian3.fromDegrees(centre.lon + 0.035 * Math.cos(angle), centre.lat + 0.025 * Math.sin(angle)),
      model: { uri: windTurbine(), heightReference: HeightReference.CLAMP_TO_GROUND, minimumPixelSize: 24, runAnimations: true },
    });
  }

  widget.trackedEntity = plane;
  return () => stage.dispose();
};

export default mount;
