// Globe controls limits: GlobeControls zoom speed, damping and the distance range you can travel
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import { GlobeControls } from '@giro3d/giro3d/controls/GlobeControls.js';
import Atmosphere from '@giro3d/giro3d/entities/Atmosphere.js';
import Globe from '@giro3d/giro3d/entities/Globe.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { earthLayer, placeCamera } from '../../shared/b-globe.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe, wheel to zoom: the sliders change how far you can go' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CoordinateSystem.epsg4978, backgroundColor: '#02030a' }));
  const globe = new Globe();
  instance.add(globe);
  globe.addLayer(earthLayer(ctx.preview));
  instance.add(new Atmosphere());

  const camera = instance.view.camera;
  placeCamera(camera, 25, 35, 12_000_000);
  if (ctx.preview) {
    stage.tick(instance, (_dt, t) => placeCamera(camera, 25 + t * 8, 35, 12_000_000 - 3_000_000 * (0.5 + 0.5 * Math.sin(t * 0.7))));
  } else {
    const controls = stage.own(
      new GlobeControls({
        scene: instance.scene,
        camera,
        domElement: instance.domElement,
        enableDamping: true,
        dampingFactor: 0.1,
        zoomSpeed: 1,
        minDistance: 500_000,
        maxDistance: 30_000_000,
      }),
    );
    instance.view.setControls(controls);
    stage.slider('Zoom speed', { min: 0.2, max: 4, step: 0.1, value: 1, onInput: (v) => { controls.zoomSpeed = v; } });
    stage.slider('Min distance (km)', { min: 10, max: 5000, step: 10, value: 500, onInput: (v) => { controls.minDistance = v * 1000; } });
    stage.slider('Max distance (1000 km)', { min: 8, max: 60, step: 1, value: 30, onInput: (v) => { controls.maxDistance = v * 1_000_000; } });
    stage.toggle('Damping', { checked: true, onChange: (on) => { controls.enableDamping = on; } });
  }
  stage.say('GlobeControls options: zoomSpeed, enableDamping, minDistance, maxDistance');
  return stage.dispose;
};

export default mount;
