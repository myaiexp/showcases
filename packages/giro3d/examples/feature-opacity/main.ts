// Feature opacity: entity opacity and style opacity fade extruded buildings, with depth testing on or off
import { AmbientLight, DirectionalLight } from 'three';
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeBuildings } from '../../shared/b-city.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  addTownGround(instance, ctx.preview ? 512 : 1024);

  const buildings = new FeatureCollection({
    source: new VectorSource({ features: makeBuildings() }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    extrusionOffset: (f) => Math.max(1, f.get('height') as number),
    style: { fill: { color: '#7fb7ff', shading: true, depthTest: false }, stroke: { color: '#ffffff', lineWidth: 1 } },
  });
  instance.add(buildings);
  instance.add(new DirectionalLight('#fff4e0', 3).translateX(-600).translateY(-400).translateZ(900));
  instance.add(new AmbientLight('#c8d4e4', 2.6));

  stage.orbit(instance, TOWN_VIEW);
  const fade = (v: number): void => {
    buildings.opacity = v; // Entity3D.opacity applies to every mesh of the entity
    instance.notifyChange(buildings);
  };
  fade(0.6);
  stage.slider('Opacity', { min: 0.05, max: 1, step: 0.05, value: 0.6, onInput: fade });
  if (ctx.preview) stage.tick(instance, (_dt, t) => fade(0.55 + 0.4 * Math.sin(t * 0.8)));
  stage.say('Entity3D.opacity with the style\'s depthTest: false shows buildings through each other');
  return stage.dispose;
};

export default mount;
