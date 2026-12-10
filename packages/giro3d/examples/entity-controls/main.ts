// Entity controls: visible, opacity, renderOrder and frozen on the entities of one Instance
import { AmbientLight, DirectionalLight } from 'three';
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeBuildings, makeRoute } from '../../shared/b-city.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  const ground = addTownGround(instance, ctx.preview ? 512 : 1024);
  const buildings = new FeatureCollection({
    source: new VectorSource({ features: makeBuildings() }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    extrusionOffset: (f) => Math.max(1, f.get('height') as number),
    style: { fill: { color: '#e0d8c6', shading: true } },
  });
  const route = new FeatureCollection({
    source: new VectorSource({ features: [makeRoute()] }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    style: { stroke: { color: '#ff4d6d', lineWidth: 14, lineWidthUnits: 'world' } },
  });
  instance.add(buildings);
  instance.add(route);
  instance.add(new DirectionalLight('#fff4e0', 3).translateX(-600).translateY(-400).translateZ(900));
  instance.add(new AmbientLight('#c8d4e4', 2.6));

  const entities = { Ground: ground, Buildings: buildings, Route: route };
  stage.orbit(instance, TOWN_VIEW);
  for (const [name, entity] of Object.entries(entities)) {
    stage.toggle(name, { checked: true, onChange: (v) => { entity.visible = v; instance.notifyChange(entity); } });
  }
  stage.slider('Buildings opacity', { min: 0.05, max: 1, step: 0.05, value: 1, onInput: (v) => { buildings.opacity = v; instance.notifyChange(buildings); } });
  stage.toggle('Freeze buildings', { checked: false, onChange: (v) => { buildings.frozen = v; } });
  if (ctx.preview) stage.every(1600, (i) => { buildings.visible = i % 3 !== 2; instance.notifyChange(buildings); });
  stage.say('Entity.visible, Entity3D.opacity and frozen: each entity of the Instance is switched on its own');
  return stage.dispose;
};

export default mount;
