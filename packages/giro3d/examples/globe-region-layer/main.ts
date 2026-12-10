// Globe region layer: a map projected in metres (EPSG:3857) is laid on a Globe next to a world layer in degrees
import Instance from '@giro3d/giro3d/core/Instance.js';
import CoordinateSystem from '@giro3d/giro3d/core/geographic/CoordinateSystem.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import { GlobeControls } from '@giro3d/giro3d/controls/GlobeControls.js';
import Globe from '@giro3d/giro3d/entities/Globe.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { VALLEY } from '../../shared/terrain.ts';
import { paintValley } from '../../shared/imagery.ts';
import { earthLayer, placeCamera } from '../../shared/b-globe.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the globe, wheel to zoom down to the valley' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CoordinateSystem.epsg4978, backgroundColor: '#02030a' }));
  const globe = new Globe();
  instance.add(globe);
  globe.addLayer(earthLayer(ctx.preview));

  // VALLEY is a 12 km square in EPSG:3857 metres around 0°, 0°; the globe reprojects it on its own.
  const valley = new ColorLayer({
    name: 'valley',
    source: new StaticImageSource({ source: paintValley(ctx.preview ? 256 : 1024), extent: VALLEY }),
  });
  globe.addLayer(valley);

  const camera = instance.view.camera;
  const altitude = (t: number): number => 25_000 + 4_000_000 * Math.exp(-t * 0.35);
  placeCamera(camera, 0, 0, 120_000);
  if (!ctx.preview) {
    instance.view.setControls(stage.own(new GlobeControls({ scene: instance.scene, camera, domElement: instance.domElement, enableDamping: true })));
  } else {
    stage.tick(instance, (_dt, t) => placeCamera(camera, 0.02 * Math.sin(t * 0.3), -0.05 + 0.02 * Math.cos(t * 0.3), altitude(t % 14) + 16_000));
  }
  stage.slider('Valley opacity', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => { valley.opacity = v; instance.notifyChange(globe); } });
  stage.say('One Globe, two colour layers: a world map in EPSG:4326 and a valley image in EPSG:3857');
  return stage.dispose;
};

export default mount;
