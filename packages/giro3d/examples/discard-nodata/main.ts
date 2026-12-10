// Discard no-data: heights that are NaN are holes in the source, and Map.discardNoData cuts them out
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { heightAt } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

/** The valley with a round hole of no-data punched in it. */
const withHole = (x: number, y: number): number => (Math.hypot(x - 800, y + 600) < 1800 ? NaN : heightAt(x, y));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'NaN marks no-data; discardNoData decides whether the hole is drawn' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 }, discardNoData: true });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(VALLEY, withHole), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  const set = (discard: boolean): void => {
    map.discardNoData = discard;
    instance.notifyChange(map);
    stage.say(`discardNoData = ${discard}`);
  };
  set(true);
  stage.toggle('Discard no-data', { checked: true, onChange: set });
  if (ctx.preview) stage.every(2200, (i) => set(i % 2 === 0));

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
