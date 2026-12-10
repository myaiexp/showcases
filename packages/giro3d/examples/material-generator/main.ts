// Material generator: shadedSurfaceMaterialGenerator builds the three.js material of every fill style
import { AmbientLight, DirectionalLight, MeshPhongMaterial } from 'three';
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

  const materials: MeshPhongMaterial[] = [];
  const buildings = new FeatureCollection({
    source: new VectorSource({ features: makeBuildings() }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    extrusionOffset: (f) => Math.max(1, f.get('height') as number),
    style: (f) => ({ fill: { color: f.get('kind') === 'tower' ? '#9ad1ff' : '#f2e3c6', shading: true } }),
    // Called once per distinct style: here a glossy Phong material instead of the default one.
    shadedSurfaceMaterialGenerator: (style) => {
      const m = new MeshPhongMaterial({ color: style.color, shininess: 90, specular: '#ffffff', opacity: style.opacity, transparent: style.opacity < 1 });
      materials.push(m);
      return m;
    },
  });
  instance.add(buildings);
  instance.add(new DirectionalLight('#fff4e0', 3).translateX(-600).translateY(-400).translateZ(900));
  instance.add(new AmbientLight('#c8d4e4', 1.8));

  stage.orbit(instance, TOWN_VIEW);
  stage.slider('Shininess', {
    min: 5, max: 300, step: 5, value: 90,
    onInput: (v) => {
      for (const m of materials) m.shininess = v;
      instance.notifyChange(buildings);
    },
  });
  stage.say('shadedSurfaceMaterialGenerator: (style) => Material, one call per distinct fill style');
  return stage.dispose;
};

export default mount;
