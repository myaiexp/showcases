// requestRenderMode: the viewer draws only when the scene changes
import { Cartesian3, Color, ConstantProperty, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button, readout, toggle } from '../../shared/controls.ts';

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
      selectionIndicator: false,
      creditContainer: stage.credits,
      requestRenderMode: true,
      maximumRenderTimeChange: Infinity,
    }),
  );
  viewer.camera.setView({ destination: Cartesian3.fromDegrees(10, 30, 20e6) });
  const dot = viewer.entities.add({ position: Cartesian3.fromDegrees(10, 30), point: { pixelSize: 16, color: Color.RED } });

  // postRender fires once per drawn frame; with request mode it is silent while nothing changes.
  let frames = 0;
  viewer.scene.postRender.addEventListener(() => frames++);
  // Changes made in code do not draw by themselves: ask for a frame.
  let flip = false;
  const blink = (): void => {
    flip = !flip;
    dot.point!.color = new ConstantProperty(flip ? Color.LIME : Color.RED);
    viewer.scene.requestRender();
  };
  stage.every(1500, blink);

  const out = stage.bar ? readout(stage.box) : null;
  stage.every(250, () => {
    if (out) out.textContent = `frames drawn: ${frames}   (requestRenderMode: ${viewer.scene.requestRenderMode})`;
  });
  if (stage.bar) {
    toggle(stage.bar, 'requestRenderMode', true, (on) => (viewer.scene.requestRenderMode = on));
    button(stage.bar, 'Blink now', blink);
  }
  return () => stage.dispose();
};

export default mount;
