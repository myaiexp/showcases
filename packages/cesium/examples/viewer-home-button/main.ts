// The home button flies to Camera.DEFAULT_VIEW_RECTANGLE
import { Camera, Cartesian3, Rectangle, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  // The default view is a static on Camera, shared by the whole page: change it, restore it on cleanup.
  const previous = Camera.DEFAULT_VIEW_RECTANGLE;
  const previousFactor = Camera.DEFAULT_VIEW_FACTOR;
  Camera.DEFAULT_VIEW_RECTANGLE = Rectangle.fromDegrees(5, 54, 32, 70);
  Camera.DEFAULT_VIEW_FACTOR = 0.3;
  stage.onDispose(() => {
    Camera.DEFAULT_VIEW_RECTANGLE = previous;
    Camera.DEFAULT_VIEW_FACTOR = previousFactor;
  });

  const viewer = stage.own(
    new Viewer(stage.container, {
      baseLayer: naturalEarth(),
      baseLayerPicker: false,
      geocoder: false,
      animation: false,
      timeline: false,
      sceneModePicker: false,
      navigationHelpButton: false,
      fullscreenButton: false,
      creditContainer: stage.credits,
    }),
  );
  // The button's view model holds the flight duration in seconds.
  viewer.homeButton.viewModel.duration = 2.5;
  // The button runs camera.flyHome(duration); the cards press it for the reader: away, then home.
  viewer.camera.setView({ destination: Cartesian3.fromDegrees(100, -20, 20e6) });
  stage.every(4000, (i) => {
    if (i % 2) viewer.camera.flyHome(viewer.homeButton.viewModel.duration);
    else viewer.camera.flyTo({ destination: Cartesian3.fromDegrees(100, -20, 20e6), duration: 2.5 });
  });
  stage.after(600, () => viewer.camera.flyHome(viewer.homeButton.viewModel.duration));
  if (stage.bar) {
    slider(stage.bar, 'Home flight (s)', [0.5, 6, 0.5], 2.5, (v) => (viewer.homeButton.viewModel.duration = v));
  }
  return () => stage.dispose();
};

export default mount;
