// A Viewer with every widget switched off at construction: just the globe
import { Cartesian2, Cartesian3, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  // A widget set to false is never created, so viewer.timeline and friends are undefined.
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
      shouldAnimate: true,
    }),
  );
  viewer.camera.setView({ destination: Cartesian3.fromDegrees(24, 30, 20e6) });
  viewer.entities.add({ position: Cartesian3.fromDegrees(24.94, 60.17), point: { pixelSize: 10 }, label: { text: 'Helsinki', pixelOffset: new Cartesian2(0, -20) } });
  stage.loop((dt) => viewer.camera.rotateRight(dt * 0.08));
  if (stage.bar) {
    const out = document.createElement('p');
    out.textContent = `timeline: ${String(viewer.timeline)}, animation: ${String(viewer.animation)}, homeButton: ${String(viewer.homeButton)}`;
    stage.box.append(out);
  }
  return () => stage.dispose();
};

export default mount;
