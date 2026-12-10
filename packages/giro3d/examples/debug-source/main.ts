// Debug source: coloured tiles labelled with their ids, to see how a layer asks its source for images
import { Color } from 'three';
import DebugSource from '@giro3d/giro3d/sources/DebugSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, at } from '../../shared/a-valley.ts';

const SUBDIVISIONS = [1, 2, 4].map((n) => ({ value: n, label: `${n} × ${n} images per tile` }));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each coloured square is one image the source was asked for' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, showOutline: true, outlineColor: '#ffffff' });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  let layer: ColorLayer | null = null;
  const apply = (subdivisions: number): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ColorLayer({
      source: new DebugSource({
        extent: VALLEY,
        subdivisions,
        opacity: 0.55,
        // A colour per image, chosen from where it is.
        color: ({ extent }) => new Color().setHSL(((extent.centerAsVector2().x + extent.centerAsVector2().y) / 9000) % 1, 0.7, 0.55),
      }),
    });
    map.addLayer(layer);
    stage.say(`DebugSource({ subdivisions: ${subdivisions} })`);
  };
  apply(1);
  stage.select('Subdivisions', { options: SUBDIVISIONS, value: 1, onChange: apply });
  if (ctx.preview) stage.every(2400, (i) => apply(at(SUBDIVISIONS, i).value));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
