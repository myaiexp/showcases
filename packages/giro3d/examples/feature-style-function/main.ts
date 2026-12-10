// Feature style function: a callback styles each building from its own properties
import { AmbientLight, Color, DirectionalLight } from 'three';
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeBuildings } from '../../shared/b-city.ts';

const KIND_COLORS: Record<string, string> = { house: '#e2a46d', office: '#6fa8d6', tower: '#c75b7a', park: '#4f9a4a' };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  addTownGround(instance, ctx.preview ? 512 : 1024);

  let by: 'kind' | 'height' = 'kind';
  const low = new Color('#3b6fb6');
  const high = new Color('#f2c14e');
  const buildings = new FeatureCollection({
    source: new VectorSource({ features: makeBuildings() }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    extrusionOffset: (f) => Math.max(1, f.get('height') as number),
    // Called for every feature, and again by updateStyles().
    style: (feature) => {
      const color =
        by === 'kind'
          ? KIND_COLORS[feature.get('kind') as string]
          : low.clone().lerp(high, Math.min(1, (feature.get('height') as number) / 150));
      return { fill: { color, shading: true }, stroke: { color: '#22262b', lineWidth: 1 } };
    },
  });
  instance.add(buildings);
  instance.add(new DirectionalLight('#fff4e0', 3).translateX(-600).translateY(-400).translateZ(900));
  instance.add(new AmbientLight('#c8d4e4', 2.6));

  const restyle = (v: 'kind' | 'height'): void => {
    by = v;
    buildings.updateStyles();
  };
  stage.orbit(instance, TOWN_VIEW);
  stage.select('Colour by', {
    options: [{ value: 'kind', label: 'kind' }, { value: 'height', label: 'height' }],
    onChange: restyle,
  });
  if (ctx.preview) stage.every(2500, (i) => restyle(i % 2 === 0 ? 'height' : 'kind'));
  stage.say('style: (feature) => ({ fill, stroke }), then updateStyles() to apply a new rule');
  return stage.dispose;
};

export default mount;
