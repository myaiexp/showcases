// Mask layer: a MaskLayer hides the map wherever its picture is transparent, or the opposite when inverted
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import MaskLayer, { MaskMode } from '@giro3d/giro3d/core/layer/MaskLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { at, VALLEY, VIEW, aerial, disc } from '../../shared/a-valley.ts';

const MODES = [
  { value: MaskMode.Normal, label: 'MaskMode.Normal' },
  { value: MaskMode.Inverted, label: 'MaskMode.Inverted' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The disc is opaque in the mask picture: the map shows through it, or everywhere but there' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#16202c' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const mask = new MaskLayer({
    maskMode: MaskMode.Normal,
    source: new StaticImageSource({ source: disc(256), extent: VALLEY }),
  });
  map.addLayer(mask);

  const setMode = (mode: MaskMode): void => {
    mask.maskMode = mode;
    instance.notifyChange(map);
    stage.say(`maskMode = ${MODES.find((m) => m.value === mode)!.label}`);
  };
  stage.select('Mask mode', { options: MODES, value: MaskMode.Normal, onChange: setMode });
  if (ctx.preview) stage.every(2200, (i) => setMode(at(MODES, i).value));
  else setMode(MaskMode.Normal);

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
