// Globe graticule: the Globe draws its own lat/long grid, with steps, colour and thickness you set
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
  // Graticule steps and thickness are in the units of the globe's own CRS: degrees.
  const globe = new Globe({
    graticule: { enabled: true, color: '#ffd166', xStep: 15, yStep: 15, xOffset: 0, yOffset: 0, thickness: 0.4, opacity: 1 },
  });
  instance.add(globe);
  globe.addLayer(earthLayer(ctx.preview));
  instance.add(new Atmosphere());

  const camera = instance.view.camera;
  placeCamera(camera, 5, 30, 21_000_000);
  if (!ctx.preview) {
    instance.view.setControls(stage.own(new GlobeControls({ scene: instance.scene, camera, domElement: instance.domElement, enableDamping: true })));
  } else {
    stage.tick(instance, (_dt, t) => placeCamera(camera, 5 + t * 7, 30, 21_000_000));
  }
  const set = (step: number): void => {
    globe.graticule = { ...globe.graticule, xStep: step, yStep: step };
    instance.notifyChange(globe);
  };
  stage.slider('Step (°)', { min: 5, max: 45, step: 5, value: 15, onInput: set });
  stage.toggle('Graticule', { checked: true, onChange: (on) => { globe.graticule = { ...globe.graticule, enabled: on }; instance.notifyChange(globe); } });
  stage.say('GlobeOptions.graticule: enabled, color, xStep, yStep, thickness and opacity in degrees');
  return stage.dispose;
};

export default mount;
