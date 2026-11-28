// ImageryLayer dayAlpha and nightAlpha: a grid only on the dark side
import { Cartesian3, CesiumWidget, ClockRange, Color, GridImageryProvider, JulianDate } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const start = JulianDate.fromIso8601('2026-03-20T00:00:00Z');
  widget.clock.startTime = start.clone();
  widget.clock.currentTime = start.clone();
  widget.clock.stopTime = JulianDate.addDays(start, 1, new JulianDate());
  widget.clock.clockRange = ClockRange.LOOP_STOP;
  widget.clock.multiplier = 4000;
  // dayAlpha and nightAlpha only matter while the globe is lit by the sun.
  widget.scene.globe.enableLighting = true;

  const grid = widget.imageryLayers.addImageryProvider(
    new GridImageryProvider({ cells: 12, color: Color.CYAN, glowColor: Color.CYAN.withAlpha(0.3), backgroundColor: Color.TRANSPARENT }),
  );
  grid.dayAlpha = 0;
  grid.nightAlpha = 1;
  widget.imageryLayers.get(0).nightAlpha = 0.5;
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, 20, stage.preview ? 20e6 : 16e6) });
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.04));
  if (stage.bar) {
    slider(stage.bar, 'grid dayAlpha', [0, 1, 0.05], 0, (v) => (grid.dayAlpha = v));
    slider(stage.bar, 'grid nightAlpha', [0, 1, 0.05], 1, (v) => (grid.nightAlpha = v));
  }
  return () => stage.dispose();
};

export default mount;
