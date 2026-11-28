// An airliner loops over computed mountains while wind turbines turn on the ridges below
import {
  Cartesian3,
  CesiumWidget,
  ClockRange,
  Color,
  CustomHeightmapTerrainProvider,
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

/** Ridged hills in metres at a longitude/latitude in degrees: sums of sines, folded at zero. */
function ridges(lon: number, lat: number): number {
  const a = Math.abs(Math.sin(lon * 9.1 + Math.sin(lat * 6.3) * 1.7));
  const b = Math.abs(Math.sin(lat * 11.7 + Math.cos(lon * 4.9) * 2.1));
  const c = Math.sin(lon * 23 + lat * 19) * 0.15;
  return Math.max(0, (1 - a) * 1400 + (1 - b) * 1000 + c * 600);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  // Terrain computed per tile: the callback returns a width × height grid of heights for tile (x, y, level).
  const size = 32;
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
    position.addSample(JulianDate.addSeconds(start, s, new JulianDate()), Cartesian3.fromDegrees(lon, lat, 2900 + 250 * Math.sin(angle * 2)));
  }

  const plane = widget.entities.add({
    position,
    orientation: new VelocityOrientationProperty(position),
    // The tracking camera starts at this offset (metres, east/north/up of the plane).
    viewFrom: new Cartesian3(-900, -900, 450),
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
