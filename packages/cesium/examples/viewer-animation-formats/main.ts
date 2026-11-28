// Animation widget formatters: the dial shows custom date and time strings
import { ClockRange, JulianDate, Viewer } from 'cesium';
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
      homeButton: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      fullscreenButton: false,
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );
  const start = JulianDate.fromIso8601('2026-01-01T00:00:00Z');
  viewer.clock.startTime = start.clone();
  viewer.clock.currentTime = start.clone();
  viewer.clock.stopTime = JulianDate.addDays(start, 365, new JulianDate());
  viewer.clock.clockRange = ClockRange.LOOP_STOP;
  viewer.clock.multiplier = 86400 * 10;
  viewer.timeline.zoomTo(viewer.clock.startTime, viewer.clock.stopTime);

  // The dial calls these with the clock's JulianDate; return the text to show.
  const vm = viewer.animation.viewModel;
  vm.dateFormatter = (date) => {
    const g = JulianDate.toGregorianDate(date);
    const doy = Math.floor(JulianDate.daysDifference(date, start)) + 1;
    return `Year ${g.year}, day ${doy}`;
  };
  vm.timeFormatter = (date) => `${(JulianDate.secondsDifference(date, start) / 86400).toFixed(1)} d`;
  // Shuttle ring ticks: the multipliers the dial's ring snaps to (here whole days per second).
  vm.setShuttleRingTicks([86400, 86400 * 5, 86400 * 10, 86400 * 30]);
  if (stage.bar) toggle(stage.bar, 'Snap to ticks', vm.snapToTicks, (on) => (vm.snapToTicks = on));
  return () => stage.dispose();
};

export default mount;
