// SceneModePicker and ProjectionPicker on a Viewer: buttons for 3D
import { Cartesian3, Color, Viewer } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';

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
      navigationHelpButton: false,
      fullscreenButton: false,
      infoBox: false,
      selectionIndicator: false,
      sceneModePicker: true,
      // The projection picker (Perspective, Orthographic) is off unless asked for.
      projectionPicker: true,
      creditContainer: stage.credits,
    }),
  );
  viewer.entities.add({ position: Cartesian3.fromDegrees(10, 47), point: { pixelSize: 14, color: Color.ORANGE } });
  viewer.camera.setView({ destination: Cartesian3.fromDegrees(10, 30, 2.2e7) });
  // The cards press the picker's buttons through the scene, the same calls its view model makes.
  const modes = [() => viewer.scene.morphToColumbusView(1.5), () => viewer.scene.morphTo2D(1.5), () => viewer.scene.morphTo3D(1.5)];
  if (stage.preview) stage.every(3500, (i) => modes[i % 3]!());
  return () => stage.dispose();
};

export default mount;
