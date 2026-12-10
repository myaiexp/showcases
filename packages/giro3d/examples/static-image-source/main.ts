// Static image source: a canvas picture pinned to a rectangle of the map
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

/** A "map sheet": a coloured card with a compass arrow and a frame. */
function sheet(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#f6efd8';
  g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#7a3b1d';
  g.lineWidth = 10;
  g.strokeRect(5, 5, 502, 246);
  g.fillStyle = '#7a3b1d';
  g.font = 'bold 54px sans-serif';
  g.fillText('MAP SHEET', 120, 120);
  g.beginPath();
  g.moveTo(256, 150);
  g.lineTo(226, 220);
  g.lineTo(286, 220);
  g.fill();
  return canvas;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The picture is stretched over its extent: change the extent and it moves and resizes' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // The sheet is twice as wide as tall, and so is its extent.
  const picture = sheet();
  const EXTENTS = [
    { value: new Extent(CRS, -4000, 0, -1000, 1000), label: 'west' },
    { value: new Extent(CRS, -1000, 4000, 0, 2500), label: 'north-east' },
    { value: new Extent(CRS, -2500, 2500, -4500, -2000), label: 'south' },
  ];
  let layer: ColorLayer | null = null;
  const place = (extent: Extent, label: string): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ColorLayer({ source: new StaticImageSource({ source: picture, extent }) });
    map.addLayer(layer);
    stage.say(`StaticImageSource({ source: canvas, extent }): ${label}`);
  };
  place(EXTENTS[0]!.value, 'west');
  stage.select('Extent', { options: EXTENTS, value: EXTENTS[0]!.value, onChange: (e) => place(e, EXTENTS.find((x) => x.value === e)!.label) });
  if (ctx.preview) stage.every(2200, (i) => { const x = EXTENTS[i % 3]!; place(x.value, x.label); });

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
