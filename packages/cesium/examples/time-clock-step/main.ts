// Clock.clockStep: SYSTEM_CLOCK_MULTIPLIER
import { CallbackProperty, Cartesian3, CesiumWidget, ClockRange, ClockStep, Color, JulianDate } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { select, slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const clock = widget.clock;
  const start = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  clock.startTime = start.clone();
  clock.currentTime = start.clone();
  clock.stopTime = JulianDate.addDays(start, 30, new JulianDate());
  clock.clockRange = ClockRange.LOOP_STOP;
  clock.multiplier = 1800;
  widget.scene.globe.enableLighting = true;
  widget.camera.setView({ destination: Cartesian3.fromDegrees(0, 25, stage.preview ? 2.2e7 : 1.8e7) });

  const steps = ['SYSTEM_CLOCK_MULTIPLIER', 'TICK_DEPENDENT', 'SYSTEM_CLOCK'] as const;
  let step: (typeof steps)[number] = 'SYSTEM_CLOCK_MULTIPLIER';
  widget.entities.add({
    position: Cartesian3.fromDegrees(0, 0, 0),
    label: {
      font: 'bold 20px monospace',
      fillColor: Color.YELLOW,
      showBackground: true,
      // SYSTEM_CLOCK_MULTIPLIER: multiplier × real seconds. TICK_DEPENDENT: multiplier seconds per frame.
      // SYSTEM_CLOCK: real time, the clock's multiplier is ignored.
      text: new CallbackProperty(() => `${step}\n${JulianDate.toIso8601(clock.currentTime, 0).slice(0, 19)}`, false),
    },
  });
  const set = (s: (typeof steps)[number]): void => {
    step = s;
    clock.clockStep = ClockStep[s];
    clock.shouldAnimate = true;
  };
  if (stage.preview) stage.every(5000, (i) => set(steps[i % 3]!));
  if (stage.bar) {
    select(stage.bar, 'clockStep', steps, step, set);
    slider(stage.bar, 'multiplier', [-6000, 6000, 100], 1800, (v) => (clock.multiplier = v));
  }
  return () => stage.dispose();
};

export default mount;
