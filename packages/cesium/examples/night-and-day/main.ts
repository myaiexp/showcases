// Sunlight sweeps the globe: a fast clock moves the terminator and the night side dims
import { Cartesian3, CesiumWidget, ClockRange, JulianDate } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  const start = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  const widget = stage.own(
    new CesiumWidget(stage.container, {
      baseLayer: naturalEarth(),
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );

  // The sun's position comes from the clock's time, so an hour per second sweeps day and night.
  const clock = widget.clock;
  clock.startTime = start.clone();
  clock.stopTime = JulianDate.addDays(start, 1, new JulianDate());
  clock.currentTime = start.clone();
  clock.clockRange = ClockRange.LOOP_STOP;
  clock.multiplier = 3600;

  const globe = widget.scene.globe;
  globe.enableLighting = true;
  globe.dynamicAtmosphereLighting = true;
  globe.dynamicAtmosphereLightingFromSun = true;
  // Dim the imagery on the night side instead of leaving it black.
  const base = widget.imageryLayers.get(0);
  base.nightAlpha = 0.25;

  widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 20, stage.preview ? 26e6 : 20e6) });
  // Turn the camera with the clock so the sunlit side drifts across the view.
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.05));

  if (stage.bar) {
    slider(stage.bar, 'Hours per second', [0, 12, 0.5], 1, (v) => (clock.multiplier = v * 3600));
    slider(stage.bar, 'Night alpha', [0, 1, 0.05], 0.25, (v) => (base.nightAlpha = v));
  }
  return () => stage.dispose();
};

export default mount;
