// Loading progress: a source with a delay makes tiles arrive late, and loading and progress show it
import { Color } from 'three';
import DebugSource from '@giro3d/giro3d/sources/DebugSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Orbit to reveal new tiles: each image takes a random 300 to 1500 ms to arrive' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, showOutline: true, outlineColor: '#ffffff' });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  // The delay option takes a number or a function called for every image.
  const layer = new ColorLayer({
    name: 'slow',
    source: new DebugSource({ extent: VALLEY, delay: () => 300 + Math.random() * 1200, opacity: 0.6, color: new Color('#ff8a3d') }),
  });
  map.addLayer(layer);

  stage.every(200, () => {
    const pct = Math.round(instance.progress * 100);
    stage.say(`instance.loading = ${instance.loading}, progress ${pct}%, layer.loading = ${layer.loading}`);
  });
  // Moving the camera over new ground starts new requests.
  stage.button('Reload all', () => layer.clear());
  if (ctx.preview) stage.every(5000, () => layer.clear());

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.6 });
  return stage.dispose;
};

export default mount;
