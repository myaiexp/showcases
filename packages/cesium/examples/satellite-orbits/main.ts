// Five satellites on circular orbits, sampled in Earth's rotating frame with trailing paths
import {
  Cartesian2,
  Cartesian3,
  CesiumWidget,
  ClockRange,
  Color,
  JulianDate,
  LabelStyle,
  LagrangePolynomialApproximation,
  SampledPositionProperty,
  VerticalOrigin,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const EARTH_RADIUS = 6371e3;
const MU = 3.986004418e14; // Earth's gravitational parameter, m³/s²
const EARTH_SPIN = 7.2921159e-5; // rad/s

interface Orbit {
  name: string;
  altitude: number; // metres
  inclination: number; // degrees
  node: number; // longitude of the ascending node, degrees
  color: Color;
}

const orbits: Orbit[] = [
  { name: 'Polar', altitude: 800e3, inclination: 98, node: 0, color: Color.CYAN },
  { name: 'Station', altitude: 420e3, inclination: 51.6, node: 60, color: Color.GOLD },
  { name: 'Navigation', altitude: 20200e3, inclination: 55, node: 120, color: Color.LIME },
  { name: 'Molniya-ish', altitude: 8000e3, inclination: 63.4, node: 200, color: Color.HOTPINK },
  { name: 'Equatorial', altitude: 2000e3, inclination: 5, node: 300, color: Color.ORANGE },
];

/** Position at `t` seconds of a circular orbit, in the Earth-fixed frame (the Earth turns under it). */
function fixedPosition(o: Orbit, t: number): Cartesian3 {
  const r = EARTH_RADIUS + o.altitude;
  const u = Math.sqrt(MU / r ** 3) * t; // angle travelled along the orbit
  const i = (o.inclination * Math.PI) / 180;
  const node = (o.node * Math.PI) / 180 - EARTH_SPIN * t;
  const x = r * (Math.cos(node) * Math.cos(u) - Math.sin(node) * Math.sin(u) * Math.cos(i));
  const y = r * (Math.sin(node) * Math.cos(u) + Math.cos(node) * Math.sin(u) * Math.cos(i));
  const z = r * Math.sin(u) * Math.sin(i);
  return new Cartesian3(x, y, z);
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, {
      baseLayer: naturalEarth(),
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );

  const hours = 12;
  const start = JulianDate.fromIso8601('2026-03-20T00:00:00Z');
  const clock = widget.clock;
  clock.startTime = start.clone();
  clock.stopTime = JulianDate.addHours(start, hours, new JulianDate());
  clock.currentTime = start.clone();
  clock.clockRange = ClockRange.LOOP_STOP;
  clock.multiplier = 600;

  for (const o of orbits) {
    // Samples a minute apart; 5th-degree Lagrange interpolation fills in the curve between them.
    const position = new SampledPositionProperty();
    position.setInterpolationOptions({ interpolationDegree: 5, interpolationAlgorithm: LagrangePolynomialApproximation });
    for (let t = 0; t <= hours * 3600; t += 60) {
      position.addSample(JulianDate.addSeconds(start, t, new JulianDate()), fixedPosition(o, t));
    }
    const period = 2 * Math.PI * Math.sqrt((EARTH_RADIUS + o.altitude) ** 3 / MU);
    widget.entities.add({
      name: o.name,
      position,
      point: { pixelSize: 8, color: o.color, outlineColor: Color.WHITE, outlineWidth: 1 },
      label: stage.preview
        ? undefined
        : {
            text: o.name,
            font: '13px sans-serif',
            fillColor: o.color,
            style: LabelStyle.FILL_AND_OUTLINE,
            outlineWidth: 3,
            verticalOrigin: VerticalOrigin.BOTTOM,
            pixelOffset: new Cartesian2(0, -10),
          },
      // A trail of one orbit, so the Earth's turn shows as a shifted ground track.
      path: { leadTime: 0, trailTime: period, width: 2, material: o.color.withAlpha(0.8), resolution: 120 },
    });
  }

  widget.camera.setView({ destination: Cartesian3.fromDegrees(20, 25, stage.preview ? 62e6 : 52e6) });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.04));

  if (stage.bar) slider(stage.bar, 'Clock speed ×', [0, 2000, 50], 600, (v) => (clock.multiplier = v));
  return () => stage.dispose();
};

export default mount;
