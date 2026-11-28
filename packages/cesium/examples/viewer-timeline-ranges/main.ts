// The timeline widget: highlight ranges, zoomTo, and a track shown on the bar
import { ClockRange, Color, JulianDate, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const viewer = stage.own(
    new Viewer(stage.container, {
      baseLayer: naturalEarth(),
      baseLayerPicker: false,
      geocoder: false,
      animation: false,
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      fullscreenButton: false,
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );
  const start = JulianDate.fromIso8601('2026-03-01T00:00:00Z');
  const stop = JulianDate.addDays(start, 30, new JulianDate());
  const at = (day: number): JulianDate => JulianDate.addDays(start, day, new JulianDate());
  viewer.clock.startTime = start.clone();
  viewer.clock.stopTime = stop.clone();
  viewer.clock.currentTime = start.clone();
  viewer.clock.multiplier = 86400 * 1.5;
  viewer.clock.clockRange = ClockRange.LOOP_STOP;

  // addHighlightRange(color, height in px, base offset in px) returns a range with settable start and stop.
  // The typings omit addHighlightRange, which the Timeline class documents.
  interface Ranged { setRange(start: JulianDate, stop: JulianDate): void }
  const timeline = viewer.timeline as typeof viewer.timeline & { addHighlightRange(c: Color, h: number, b: number): Ranged };
  const launch = timeline.addHighlightRange(Color.ORANGE, 6, 0);
  launch.setRange(at(4), at(9));
  const window2 = timeline.addHighlightRange(Color.CYAN, 6, 8);
  window2.setRange(at(15), at(24));
  timeline.zoomTo(start, stop);

  const views: [JulianDate, JulianDate][] = [
    [start, stop],
    [at(3), at(10)],
    [at(14), at(25)],
  ];
  const zoom = (i: number): void => timeline.zoomTo(views[i % 3]![0], views[i % 3]![1]);
  stage.every(2500, zoom);
  if (stage.bar) {
    button(stage.bar, 'Whole month', () => zoom(0));
    button(stage.bar, 'Orange range', () => zoom(1));
    button(stage.bar, 'Cyan range', () => zoom(2));
  }
  return () => stage.dispose();
};

export default mount;
