// No-data replacement: NoDataOptions fills transparent holes in a layer from their nearest valid pixels
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

/** The aerial picture with a grid of transparent round holes cut out of it. */
function holey(from: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = from.width;
  const g = canvas.getContext('2d')!;
  g.drawImage(from, 0, 0);
  g.globalCompositeOperation = 'destination-out';
  const n = 5;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      g.beginPath();
      g.arc(((i + 0.5) / n) * canvas.width, ((j + 0.5) / n) * canvas.height, canvas.width / 24, 0, Math.PI * 2);
      g.fill();
    }
  }
  return canvas;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Without replacement the holes show the map background' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, backgroundColor: '#ff3d81', lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  const picture = holey(aerial(ctx.preview));
  let layer: ColorLayer | null = null;
  const apply = (fill: boolean): void => {
    if (layer) map.removeLayer(layer, { disposeLayer: true });
    layer = new ColorLayer({
      // Fill each hole from the nearest valid pixel within 400 m, and make it opaque.
      noDataOptions: { replaceNoData: fill, maxSearchDistance: 400, alpha: 1 },
      source: new StaticImageSource({ source: picture, extent: VALLEY }),
    });
    map.addLayer(layer);
    stage.say(`noDataOptions.replaceNoData = ${fill}`);
  };
  apply(false);
  stage.toggle('Replace no-data', { checked: false, onChange: apply });
  if (ctx.preview) stage.every(2200, (i) => apply(i % 2 === 1));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
