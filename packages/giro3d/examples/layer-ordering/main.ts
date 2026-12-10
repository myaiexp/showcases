// Layer ordering: Map.moveLayerUp and moveLayerDown reorder overlapping colour layers
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { at, VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

function swatch(color: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 8;
  const g = canvas.getContext('2d')!;
  g.fillStyle = color;
  g.fillRect(0, 0, 8, 8);
  return canvas;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move a card up or down: the layer added last is drawn on top' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // Three overlapping squares, one colour layer each.
  const make = (name: string, color: string, x: number, y: number): ColorLayer => {
    const extent = new Extent(CRS, x, x + 5000, y, y + 5000);
    const layer = new ColorLayer({ name, opacity: 0.95, source: new StaticImageSource({ source: swatch(color), extent }) });
    map.addLayer(layer);
    return layer;
  };
  const red = make('red', '#e0455a', -5000, -4500);
  const green = make('green', '#3fbf6e', -2500, -2000);
  const blue = make('blue', '#3d7be0', -500, -4000);
  const all = [red, green, blue];

  const order = (): string =>
    all.map((l) => l.name + ':' + map.getIndex(l)).join('  ');
  const move = (layer: ColorLayer, up: boolean): void => {
    if (up) map.moveLayerUp(layer);
    else map.moveLayerDown(layer);
    instance.notifyChange(map);
    stage.say('index (0 = elevation)  ' + order());
  };
  for (const layer of all) {
    stage.button(layer.name + ' up', () => move(layer, true));
    stage.button(layer.name + ' down', () => move(layer, false));
  }
  if (ctx.preview) stage.every(1400, (i) => move(at(all, i), i % 2 === 0));
  else stage.say('index (0 = elevation)  ' + order());

  stage.orbit(instance, { ...VIEW.top, spin: 0.3 });
  return stage.dispose;
};

export default mount;
