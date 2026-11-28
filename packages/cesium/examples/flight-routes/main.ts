// Arcing great-circle routes from Helsinki, flown by dots, while the scene morphs 3D → Columbus → 2D
import {
  Cartesian3,
  Cartographic,
  CesiumWidget,
  ClockRange,
  Color,
  EllipsoidGeodesic,
  JulianDate,
  PolylineGlowMaterialProperty,
  SampledPositionProperty,
  SceneMode,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button } from '../../shared/controls.ts';

const HUB = { name: 'Helsinki', lon: 24.94, lat: 60.17 };
const CITIES = [
  { name: 'New York', lon: -74.0, lat: 40.71 },
  { name: 'Tokyo', lon: 139.69, lat: 35.69 },
  { name: 'Singapore', lon: 103.82, lat: 1.35 },
  { name: 'Cape Town', lon: 18.42, lat: -33.92 },
  { name: 'São Paulo', lon: -46.63, lat: -23.55 },
  { name: 'Delhi', lon: 77.21, lat: 28.61 },
  { name: 'Reykjavík', lon: -21.9, lat: 64.15 },
  { name: 'Dubai', lon: 55.27, lat: 25.2 },
];
const FLIGHT_SECONDS = 20;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, {
      baseLayer: naturalEarth(),
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );
  const scene = widget.scene;

  const start = JulianDate.fromIso8601('2026-01-01T00:00:00Z');
  widget.clock.startTime = start.clone();
  widget.clock.stopTime = JulianDate.addSeconds(start, FLIGHT_SECONDS, new JulianDate());
  widget.clock.currentTime = start.clone();
  widget.clock.clockRange = ClockRange.LOOP_STOP;

  CITIES.forEach((city, i) => {
    // The geodesic gives the shortest path on the ellipsoid; a sine of the fraction lifts it into an arc.
    const geodesic = new EllipsoidGeodesic(
      Cartographic.fromDegrees(HUB.lon, HUB.lat),
      Cartographic.fromDegrees(city.lon, city.lat),
    );
    const peak = geodesic.surfaceDistance * 0.12;
    const steps = 64;
    const points: Cartesian3[] = [];
    const position = new SampledPositionProperty();
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const c = geodesic.interpolateUsingFraction(f);
      const p = Cartesian3.fromRadians(c.longitude, c.latitude, Math.sin(Math.PI * f) * peak);
      points.push(p);
      position.addSample(JulianDate.addSeconds(start, f * FLIGHT_SECONDS, new JulianDate()), p);
    }
    const color = Color.fromHsl(i / CITIES.length, 0.9, 0.6);
    widget.entities.add({
      polyline: { positions: points, width: 6, material: new PolylineGlowMaterialProperty({ color, glowPower: 0.2 }) },
    });
    widget.entities.add({ position, point: { pixelSize: 7, color: Color.WHITE, outlineColor: color, outlineWidth: 2 } });
    widget.entities.add({ position: points.at(-1), point: { pixelSize: 5, color }, name: city.name });
  });

  widget.camera.setView({ destination: Cartesian3.fromDegrees(40, 30, stage.preview ? 26e6 : 22e6) });

  // morphTo* animates between modes over `duration` seconds; the same entities are drawn in each.
  const modes = [
    () => scene.morphTo3D(2),
    () => scene.morphToColumbusView(2),
    () => scene.morphTo2D(2),
  ];
  if (stage.preview) {
    stage.every(7000, (i) => modes[i % modes.length]!());
  } else if (stage.bar) {
    button(stage.bar, '3D', modes[0]!);
    button(stage.bar, 'Columbus view', modes[1]!);
    button(stage.bar, '2D', modes[2]!);
    stage.loop((dt) => scene.mode === SceneMode.SCENE3D && widget.camera.rotateRight(dt * 0.03));
  }
  return () => stage.dispose();
};

export default mount;
