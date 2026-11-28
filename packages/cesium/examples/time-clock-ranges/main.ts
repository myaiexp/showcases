// Clock.clockRange: LOOP_STOP wraps, CLAMPED stops at the end
import { CallbackProperty, Cartesian3, CesiumWidget, ClockRange, Color, JulianDate } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const start = JulianDate.fromIso8601('2026-03-20T00:00:00Z');
  const clock = widget.clock;
  clock.startTime = start.clone();
  clock.stopTime = JulianDate.addHours(start, 6, new JulianDate());
  clock.currentTime = start.clone();
  clock.multiplier = 3600;
  clock.clockRange = ClockRange.LOOP_STOP;
  widget.scene.globe.enableLighting = true;
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, 25, stage.preview ? 2.2e7 : 1.8e7) });

  const names = ['LOOP_STOP', 'CLAMPED', 'UNBOUNDED'] as const;
  let range: (typeof names)[number] = 'LOOP_STOP';
  // The label's text is recomputed every frame from the clock the entity is evaluated at.
  widget.entities.add({
    position: Cartesian3.fromDegrees(0, 0, 0),
    label: {
      font: 'bold 24px monospace',
      fillColor: Color.YELLOW,
      showBackground: true,
      text: new CallbackProperty((time) => `${range}\n${JulianDate.toIso8601(time ?? clock.currentTime, 0).slice(11, 19)} UTC`, false),
    },
  });
  const set = (r: (typeof names)[number]): void => {
    range = r;
    clock.clockRange = ClockRange[r];
    clock.currentTime = start.clone();
    clock.shouldAnimate = true;
  };
  if (stage.preview) stage.every(9000, (i) => set(names[i % 3]!));
  if (stage.bar) select(stage.bar, 'clockRange', names, range, set);
  return () => stage.dispose();
};

export default mount;
