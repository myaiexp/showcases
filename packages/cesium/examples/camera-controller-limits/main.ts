// ScreenSpaceCameraController limits: zoom distances, tilt
import { Cartesian3, CesiumWidget } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { readout, slider, toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const camera = widget.camera;
  const c = widget.scene.screenSpaceCameraController;
  camera.setView({ destination: Cartesian3.fromDegrees(10, 40, 6e6) });
  // Cards turn inputs off in stage.own(); the full view leaves them on, with these limits.
  c.minimumZoomDistance = 500000;
  c.maximumZoomDistance = 12e6;
  // A card has no pointer, so it just orbits the same view.
  if (stage.preview) stage.loop((dt) => camera.rotateRight(dt * 0.15));

  if (stage.bar) {
    const out = readout(stage.box);
    stage.loop(() => {
      out.textContent = `camera height ${(camera.positionCartographic.height / 1000).toFixed(0)} km  (limits ${(c.minimumZoomDistance / 1000).toFixed(0)}–${(c.maximumZoomDistance / 1000).toFixed(0)} km)`;
    });
    slider(stage.bar, 'Min zoom (km)', [0, 5000, 100], 500, (v) => (c.minimumZoomDistance = v * 1000));
    slider(stage.bar, 'Max zoom (km)', [1000, 40000, 500], 12000, (v) => (c.maximumZoomDistance = v * 1000));
    toggle(stage.bar, 'enableTilt', true, (v) => (c.enableTilt = v));
    toggle(stage.bar, 'enableRotate', true, (v) => (c.enableRotate = v));
    toggle(stage.bar, 'enableZoom', true, (v) => (c.enableZoom = v));
    toggle(stage.bar, 'enableLook', true, (v) => (c.enableLook = v));
  }
  return () => stage.dispose();
};

export default mount;
