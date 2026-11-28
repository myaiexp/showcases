// A Viewer with its full widget set: animation dial, timeline, home
import { ClockRange, JulianDate, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  // Every widget is on by default. baseLayerPicker and geocoder would call Cesium ion, so they stay off.
  const viewer = stage.own(
    new Viewer(stage.container, {
      baseLayer: naturalEarth(),
      baseLayerPicker: false,
      geocoder: false,
      navigationHelpButton: true,
      navigationInstructionsInitiallyVisible: false,
      fullscreenButton: true,
      creditContainer: stage.credits,
      shouldAnimate: true,
    }),
  );
  const start = JulianDate.fromIso8601('2026-06-21T00:00:00Z');
  viewer.clock.startTime = start.clone();
  viewer.clock.currentTime = start.clone();
  viewer.clock.stopTime = JulianDate.addDays(start, 2, new JulianDate());
  viewer.clock.clockRange = ClockRange.LOOP_STOP;
  viewer.clock.multiplier = 7200;
  viewer.timeline.zoomTo(viewer.clock.startTime, viewer.clock.stopTime);
  viewer.scene.globe.enableLighting = true;
  stage.loop((dt) => viewer.camera.rotateRight(dt * 0.05));

  if (stage.bar) {
    // Each widget is a field on the viewer with a container element; hiding the container hides the widget.
    const widgets = {
      animation: viewer.animation,
      timeline: viewer.timeline,
      homeButton: viewer.homeButton,
      sceneModePicker: viewer.sceneModePicker,
      navigationHelpButton: viewer.navigationHelpButton,
      fullscreenButton: viewer.fullscreenButton,
    };
    for (const [name, w] of Object.entries(widgets)) {
      toggle(stage.bar, name, true, (on) => {
        (w.container as HTMLElement).style.display = on ? '' : 'none';
        viewer.forceResize();
      });
    }
  }
  return () => stage.dispose();
};

export default mount;
