// Feature picking: pickObjectsAt finds the building under the pointer and the style function highlights it
import { AmbientLight, DirectionalLight } from 'three';
import type Feature from 'ol/Feature';
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection, { type MeshUserData } from '@giro3d/giro3d/entities/FeatureCollection.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeBuildings } from '../../shared/b-city.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Hover or click a building' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  addTownGround(instance, ctx.preview ? 512 : 1024);

  const features = makeBuildings();
  let picked: Feature | null = null;
  const buildings = new FeatureCollection({
    source: new VectorSource({ features }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    extrusionOffset: (f) => Math.max(1, f.get('height') as number),
    style: (f) => ({ fill: { color: f === picked ? '#ff5d73' : '#d9d4c8', shading: true } }),
  });
  instance.add(buildings);
  instance.add(new DirectionalLight('#fff4e0', 3).translateX(-600).translateY(-400).translateZ(900));
  instance.add(new AmbientLight('#c8d4e4', 2.6));

  const choose = (f: Feature | null): void => {
    if (f === picked) return;
    picked = f;
    buildings.updateStyles(); // restyle every mesh with the new `picked`
    stage.say(
      f ? `${f.get('name') as string}: ${f.get('kind') as string}, ${Math.round(f.get('height') as number)} m` : 'Nothing picked',
    );
  };
  if (!ctx.preview) {
    instance.domElement.addEventListener(
      'pointermove',
      (e) => {
        // `where` limits picking to this entity; the hit mesh carries the OpenLayers feature.
        const hit = instance.pickObjectsAt(e, { where: [buildings] })[0];
        choose(hit ? ((hit.object.userData as MeshUserData).feature ?? null) : null);
      },
      { signal: stage.signal },
    );
  } else {
    stage.every(1400, (i) => choose(features[(i * 7 + 3) % features.length] ?? null));
  }

  stage.orbit(instance, TOWN_VIEW);
  stage.say('Instance.pickObjectsAt + FeatureCollection.updateStyles');
  return stage.dispose;
};

export default mount;
