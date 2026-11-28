// The sun's position from Simon1994PlanetaryPositions
import { Cartesian3, Cartographic, CesiumWidget, ClockRange, Color, JulianDate, Matrix3, PointPrimitiveCollection, Simon1994PlanetaryPositions, Transforms, Ellipsoid, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { overlay } from '../../shared/b-overlay.ts';
import { lookAt } from '../../shared/b-view.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const start = JulianDate.fromIso8601('2026-03-20T08:00:00Z');
  const clock = widget.clock;
  clock.startTime = start.clone();
  clock.currentTime = start.clone();
  clock.stopTime = JulianDate.addDays(start, 1, new JulianDate());
  clock.clockRange = ClockRange.LOOP_STOP;
  clock.multiplier = 3600;
  widget.scene.globe.enableLighting = true;
  lookAt(widget, { lon: 0, lat: 10, range: 2.6e7, pitch: -60 });
  const hud = overlay(stage);

  const draw = lines(widget.scene);
  const beam = draw.add([Cartesian3.ZERO, Cartesian3.ZERO], Color.GOLD, 3, true);
  const dots = widget.scene.primitives.add(new PointPrimitiveCollection());
  const subsolar = dots.add({ color: Color.GOLD, pixelSize: 14, outlineColor: Color.BLACK, outlineWidth: 2, position: Cartesian3.ZERO });

  stage.loop(() => {
    const time = clock.currentTime;
    // Position of the sun in the Earth-centred inertial frame, in metres...
    const inertial = Simon1994PlanetaryPositions.computeSunPositionInEarthInertialFrame(time);
    // ...rotated into the frame that turns with the Earth (TEME to pseudo-fixed).
    const rotation = Transforms.computeTemeToPseudoFixedMatrix(time);
    if (!rotation) return;
    const fixed = Matrix3.multiplyByVector(rotation, inertial, new Cartesian3());
    const direction = Cartesian3.normalize(fixed, new Cartesian3());
    const ground = Ellipsoid.WGS84.scaleToGeodeticSurface(direction, new Cartesian3());
    if (ground) subsolar.position = ground;
    beam.positions = [Cartesian3.ZERO, Cartesian3.multiplyByScalar(direction, 1.4e7, new Cartesian3())];
    const c = ground ? Cartographic.fromCartesian(ground) : undefined;
    hud.text(`sun ${(Cartesian3.magnitude(inertial) / 1.496e11).toFixed(3)} AU\nsubsolar ${c ? `${CesiumMath.toDegrees(c.longitude).toFixed(1)}, ${CesiumMath.toDegrees(c.latitude).toFixed(1)}` : '-'}`);
  });

  if (stage.bar) slider(stage.bar, 'Hours per second', [0, 12, 0.5], 1, (v) => (clock.multiplier = v * 3600));
  return () => stage.dispose();
};

export default mount;
