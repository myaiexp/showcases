// Blending modes: how a layer combines with the layers below it, from the BlendingMode enum
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import BlendingMode from '@giro3d/giro3d/core/layer/BlendingMode.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { at, VALLEY, VIEW, aerial, gradient } from '../../shared/a-valley.ts';

const MODES = [
  { value: BlendingMode.Normal, label: 'Normal' },
  { value: BlendingMode.Add, label: 'Add' },
  { value: BlendingMode.Multiply, label: 'Multiply' },
  { value: BlendingMode.None, label: 'None' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The gradient layer on top takes each blending mode in turn' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const top = new ColorLayer({
    name: 'gradient',
    blendingMode: BlendingMode.Normal,
    source: new StaticImageSource({ source: gradient('#ff8a3d', '#3d8aff'), extent: VALLEY }),
  });
  map.addLayer(top);

  const setMode = (mode: BlendingMode): void => {
    top.blendingMode = mode;
    instance.notifyChange(map);
    stage.say(`blendingMode = BlendingMode.${BlendingMode[mode]}`);
  };
  stage.select('Blending', { options: MODES, value: BlendingMode.Normal, onChange: setMode });
  if (ctx.preview) stage.every(2000, (i) => setMode(at(MODES, i).value));
  else setMode(BlendingMode.Normal);

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
