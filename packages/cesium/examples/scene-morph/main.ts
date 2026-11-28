// Scene.morphTo2D, morphToColumbusView and morphTo3D animate between the three
import { Cartesian3, CesiumWidget, Color, SceneMode } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { button, readout } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  const scene = widget.scene;
  for (const [lon, lat] of [[-74, 40.7], [2.3, 48.9], [139.7, 35.7], [151.2, -33.9], [-43.2, -22.9]] as const) {
    widget.entities.add({ position: Cartesian3.fromDegrees(lon, lat, 0), box: { dimensions: new Cartesian3(300000, 300000, 900000), material: Color.ORANGE } });
  }
  widget.camera.setView({ destination: Cartesian3.fromDegrees(20, 10, stage.preview ? 2.6e7 : 2e7) });
  const out = stage.bar ? readout(stage.box) : null;
  const show = (): void => {
    if (out) out.textContent = `scene.mode = ${SceneMode[scene.mode]}`;
  };
  scene.morphComplete.addEventListener(show);
  // The argument is the duration in seconds.
  const modes = [() => scene.morphTo2D(2), () => scene.morphToColumbusView(2), () => scene.morphTo3D(2)];
  stage.every(4000, (i) => modes[i % 3]!());
  show();
  if (stage.bar) {
    button(stage.bar, '2D', () => scene.morphTo2D(2));
    button(stage.bar, 'Columbus view', () => scene.morphToColumbusView(2));
    button(stage.bar, '3D', () => scene.morphTo3D(2));
  }
  return () => stage.dispose();
};

export default mount;
