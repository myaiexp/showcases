// Globe wavelengths: the Atmosphere scatters three wavelengths; changing them recolours the sky
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import { GlobeControls } from '@giro3d/giro3d/controls/GlobeControls.js';
import Atmosphere from '@giro3d/giro3d/entities/Atmosphere.js';
import Globe from '@giro3d/giro3d/entities/Globe.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { earthLayer, placeCamera } from '../../shared/b-globe.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe, wheel to zoom' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CoordinateSystem.epsg4978, backgroundColor: '#02030a' }));
  const globe = new Globe();
  instance.add(globe);
  globe.addLayer(earthLayer(ctx.preview));

  // A thicker atmosphere, and the sun fixed on the camera's side.
  const atmosphere = new Atmosphere({ thickness: 450_000 });
  instance.add(atmosphere);
  atmosphere.setSunPosition(new Vector3(1, 0.4, 0.2).multiplyScalar(1.5e11));

  const camera = instance.view.camera;
  placeCamera(camera, 10, 15, 19_000_000);
  if (!ctx.preview) {
    instance.view.setControls(stage.own(new GlobeControls({ scene: instance.scene, camera, domElement: instance.domElement, enableDamping: true })));
  }
  const redraw = (): void => instance.notifyChange(atmosphere);
  stage.slider('Red', { min: 0.3, max: 0.9, step: 0.01, value: atmosphere.redWavelength, onInput: (v) => { atmosphere.redWavelength = v; redraw(); } });
  stage.slider('Green', { min: 0.3, max: 0.9, step: 0.01, value: atmosphere.greenWavelength, onInput: (v) => { atmosphere.greenWavelength = v; redraw(); } });
  stage.slider('Blue', { min: 0.3, max: 0.9, step: 0.01, value: atmosphere.blueWavelength, onInput: (v) => { atmosphere.blueWavelength = v; redraw(); } });
  if (ctx.preview) {
    stage.tick(instance, (_dt, t) => {
      atmosphere.redWavelength = 0.65 - 0.2 * (0.5 + 0.5 * Math.sin(t * 0.7));
      atmosphere.blueWavelength = 0.475 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.7));
      placeCamera(camera, 10 + t * 6, 15, 19_000_000);
    });
  }
  stage.say('Atmosphere.redWavelength / greenWavelength / blueWavelength tint the scattering');
  return stage.dispose;
};

export default mount;
