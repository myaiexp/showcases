// The camera's PerspectiveFrustum: fov widens and narrows the view without
import { Cartesian3, CesiumWidget, Color, Math as CesiumMath, PerspectiveFrustum } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const camera = widget.camera;
  camera.setView({ destination: Cartesian3.fromDegrees(8, 45, 3e6), orientation: { heading: 0, pitch: CesiumMath.toRadians(-50), roll: 0 } });
  for (let i = 0; i < 7; i++) {
    widget.entities.add({
      position: Cartesian3.fromDegrees(2 + i * 2.2, 45 + (i % 2) * 2),
      cylinder: { length: 90000, topRadius: 40000, bottomRadius: 40000, material: Color.fromHsl(i / 7, 0.7, 0.55) },
    });
  }
  // The frustum is a PerspectiveFrustum in 3D; fov is the larger of the two view angles, in radians.
  const frustum = camera.frustum as PerspectiveFrustum;
  frustum.fov = CesiumMath.toRadians(60);
  stage.loop((_dt, t) => {
    if (!stage.bar) frustum.fov = CesiumMath.toRadians(60 + 35 * Math.sin(t * 0.8));
  });
  if (stage.bar) {
    slider(stage.bar, 'fov (°)', [15, 120, 1], 60, (v) => (frustum.fov = CesiumMath.toRadians(v)));
    slider(stage.bar, 'near (m)', [1, 100000, 1000], frustum.near, (v) => (frustum.near = v));
  }
  return () => stage.dispose();
};

export default mount;
