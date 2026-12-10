// Tile outlines: showTileOutlines draws the border of every map tile, with a colour of your choice
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Zoom in and the outlines tighten: tiles split as the camera gets closer' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 }, showOutline: true, outlineColor: '#ff3d81' });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const show = (on: boolean): void => {
    map.showTileOutlines = on;
    instance.notifyChange(map);
    stage.say(`showTileOutlines = ${on}, tileOutlineColor = #${map.tileOutlineColor.getHexString()}`);
  };
  show(true);
  stage.toggle('Outlines', { checked: true, onChange: show });
  stage.color('Outline colour', { value: '#ff3d81', onInput: (c) => { map.tileOutlineColor = c; instance.notifyChange(map); } });

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
