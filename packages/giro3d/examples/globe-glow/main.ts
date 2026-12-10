// Globe glow: a Glow entity wraps a Globe in a soft halo of any colour and thickness
import { Color } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import { GlobeControls } from '@giro3d/giro3d/controls/GlobeControls.js';
import Glow from '@giro3d/giro3d/entities/Glow.js';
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

  // The halo is a pair of translucent spheres around the ellipsoid.
  const glow = new Glow({ color: '#6bd0ff', thickness: 900_000 });
  instance.add(glow);

  const camera = instance.view.camera;
  placeCamera(camera, 20, 25, 20_000_000);
  if (!ctx.preview) {
    instance.view.setControls(stage.own(new GlobeControls({ scene: instance.scene, camera, domElement: instance.domElement, enableDamping: true })));
  } else {
    stage.tick(instance, (_dt, t) => {
      placeCamera(camera, 20 + t * 8, 25, 20_000_000);
      glow.color = new Color().setHSL((t * 0.05) % 1, 0.8, 0.65);
    });
  }
  stage.color('Colour', { value: '#6bd0ff', onInput: (c) => { glow.color = new Color(c); instance.notifyChange(glow); } });
  stage.say('Glow: colour and thickness of the halo around the Globe');
  return stage.dispose;
};

export default mount;
