// Splitting an extent: Extent.split cuts a rectangle into a grid of smaller extents
import { Color } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, at } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each tinted cell is one extent from VALLEY.split(n, n), given to its own layer' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  let tinted: ColorLayer[] = [];
  const apply = (n: number): void => {
    for (const layer of tinted) map.removeLayer(layer, { disposeLayer: true });
    // split(2, 3) would give 2 columns and 3 rows; here a square grid of n × n cells.
    const cells = VALLEY.split(n, n);
    tinted = cells.map((cell, i) => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 4;
      const g = canvas.getContext('2d')!;
      g.fillStyle = '#' + new Color().setHSL(i / cells.length, 0.8, 0.55).getHexString();
      g.fillRect(0, 0, 4, 4);
      // Shrink each cell a little so the grid shows.
      const layer = new ColorLayer({ opacity: 0.55, source: new StaticImageSource({ source: canvas, extent: cell.withRelativeMargin(-0.04) }) });
      map.addLayer(layer);
      return layer;
    });
    stage.say(`VALLEY.split(${n}, ${n}) -> ${cells.length} extents of ${Math.round(cells[0]!.dimensions().x)} m`);
  };
  apply(3);
  stage.slider('Cells per side', { min: 1, max: 6, step: 1, value: 3, onInput: apply });
  if (ctx.preview) stage.every(2000, (i) => apply(at([2, 3, 4, 5], i)));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
