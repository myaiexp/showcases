// Layer opacity: a colour wash over the aerial picture, faded with ColorLayer.opacity
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, gradient } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the opacity of the top layer from 0 (gone) to 1 (opaque)' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // Layers are drawn in the order they were added, so this one lies on top of the aerial picture.
  const wash = new ColorLayer({
    name: 'wash',
    opacity: 0.5,
    source: new StaticImageSource({ source: gradient('#ff4d6d', '#4d79ff'), extent: VALLEY }),
  });
  map.addLayer(wash);

  const setOpacity = (v: number): void => {
    wash.opacity = v;
    instance.notifyChange(map);
    stage.say(`wash.opacity = ${v.toFixed(2)}`);
  };
  stage.slider('Opacity', { min: 0, max: 1, step: 0.01, value: wash.opacity, onInput: setOpacity });
  if (ctx.preview) stage.tick(instance, (_dt, t) => setOpacity(0.5 + 0.5 * Math.sin(t * 1.2)));
  else setOpacity(wash.opacity);

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
