// Aggregate image source: several sources merged into one layer, each switchable
import AggregateImageSource from '@giro3d/giro3d/sources/AggregateImageSource.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';

import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, overlay } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'One layer, three sub-sources stacked in array order' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));

  const picture = new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY });
  const grid = new StaticImageSource({ source: overlay('grid', '#ffd23a'), extent: VALLEY });
  const rings = new StaticImageSource({ source: overlay('rings', '#ff3d81'), extent: VALLEY });
  // Sources later in the array are drawn on top of the earlier ones.
  const source = new AggregateImageSource({ sources: [picture, grid, rings] });
  map.addLayer(new ColorLayer({ name: 'aggregate', source }));

  const parts: [string, StaticImageSource][] = [['picture', picture], ['grid', grid], ['rings', rings]];
  const set = (name: string, s: StaticImageSource, on: boolean): void => {
    source.setSourceVisibility(s, on);
    stage.say(`AggregateImageSource.setSourceVisibility(${name}, ${on})`);
  };
  for (const [name, s] of parts) stage.toggle(name, { checked: true, onChange: (on) => set(name, s, on) });
  if (ctx.preview) {
    const state = [true, true, true];
    stage.every(1100, (i) => {
      const k = 1 + (i % 2);
      state[k] = !state[k];
      set(parts[k]![0], parts[k]![1], state[k]!);
    });
  }

  stage.orbit(instance, { ...VIEW.steep, spin: 0.4 });
  return stage.dispose;
};

export default mount;
