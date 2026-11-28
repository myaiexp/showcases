// The selection indicator: a bracket that follows the selected entity
import { Cartesian3, ClockRange, Color, JulianDate, SampledPositionProperty, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const viewer = stage.own(
    new Viewer(stage.container, {
      baseLayer: naturalEarth(),
      baseLayerPicker: false,
      geocoder: false,
      animation: false,
      timeline: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      fullscreenButton: false,
      infoBox: false,
      selectionIndicator: true,
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );
  const start = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  viewer.clock.currentTime = start.clone();
  viewer.clock.startTime = start.clone();
  viewer.clock.stopTime = JulianDate.addSeconds(start, 60, new JulianDate());
  viewer.clock.clockRange = ClockRange.LOOP_STOP;
  viewer.clock.multiplier = 1;

  // A point that drifts along a line; the indicator tracks it on screen as it moves.
  const position = new SampledPositionProperty();
  for (let s = 0; s <= 60; s += 10) {
    position.addSample(JulianDate.addSeconds(start, s, new JulianDate()), Cartesian3.fromDegrees(-30 + s * 1.2, 20 + 15 * Math.sin(s / 10), 0));
  }
  const drifter = viewer.entities.add({ name: 'drifter', position, point: { pixelSize: 14, color: Color.ORANGE } });
  viewer.camera.setView({ destination: Cartesian3.fromDegrees(10, 15, 18e6) });
  viewer.selectedEntity = drifter;
  if (stage.bar) toggle(stage.bar, 'Selected', true, (on) => (viewer.selectedEntity = on ? drifter : undefined));
  return () => stage.dispose();
};

export default mount;
