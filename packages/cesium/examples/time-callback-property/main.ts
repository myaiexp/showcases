// CallbackProperty: position and radius computed from the time each frame
import { CallbackPositionProperty, CallbackProperty, Cartesian3, CesiumWidget, Color, JulianDate } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const origin = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  let speed = 1;
  const seconds = (time: JulianDate | undefined): number => JulianDate.secondsDifference(time ?? widget.clock.currentTime, origin) * speed;
  // The callback receives the time the entity is evaluated at; false says the value is not constant, so Cesium re-reads it each frame.
  const position = new CallbackPositionProperty((time) => Cartesian3.fromDegrees(10 + 8 * Math.cos(seconds(time) * 0.6), 45 + 4 * Math.sin(seconds(time) * 1.2), 200000), false);
  const radii = new CallbackProperty((time, result) => {
    const r = 100000 + 60000 * Math.sin(seconds(time) * 3);
    return Cartesian3.clone(new Cartesian3(r, r, r), result);
  }, false);
  widget.entities.add({ position, ellipsoid: { radii: radii as never, material: Color.ORANGE.withAlpha(0.85) } });
  widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 36, stage.preview ? 2.4e6 : 2e6), orientation: { heading: 0, pitch: -1.0, roll: 0 } });
  if (stage.bar) slider(stage.bar, 'speed', [0, 4, 0.1], speed, (v) => (speed = v));
  return () => stage.dispose();
};

export default mount;
