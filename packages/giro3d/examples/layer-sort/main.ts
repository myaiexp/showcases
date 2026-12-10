// Layer sorting: Map.sortColorLayers with a comparator, and insertLayerAfter to place one layer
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
  const stage = createStage(el, ctx, { hint: 'Nested squares: whichever layer is drawn last hides the others' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ name: 'aerial', source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // Squares of growing size share one centre.
  const sizes = [1200, 2200, 3200, 4200, 5200];
  const colors = ['#e0455a', '#f0a23a', '#e8d84a', '#3fbf6e', '#3d7be0'];
  const layers = sizes.map((s, i) => {
    const extent = new Extent(CRS, -s, s, -s, s);
    const layer = new ColorLayer({ name: 'size-' + s, source: new StaticImageSource({ source: swatch(colors[i]!), extent }) });
    layer.userData.size = s;
    map.addLayer(layer);
    return layer;
  });

  const apply = (label: string, fn: () => void): void => {
    fn();
    instance.notifyChange(map);
    stage.say(label);
  };
  const bySize = (dir: number) => () =>
    map.sortColorLayers((a, b) => dir * ((a.userData.size as number ?? 0) - (b.userData.size as number ?? 0)));
  const modes: [string, () => void][] = [
    ['sortColorLayers: small squares on top', bySize(-1)],
    ['sortColorLayers: large squares on top', bySize(1)],
    ['insertLayerAfter(smallest, null): smallest goes to the bottom of the colour layers', () => map.insertLayerAfter(layers[0]!, null)],
  ];
  for (const [label, fn] of modes) stage.button(label.split(':')[0] + (label.includes('small s') ? ' (small up)' : label.includes('large') ? ' (large up)' : ''), () => apply(label, fn));
  if (ctx.preview) stage.every(1800, (i) => apply(at(modes, i)[0], at(modes, i)[1]));

  stage.orbit(instance, { ...VIEW.top, spin: 0.3 });
  return stage.dispose;
};

export default mount;
