// Extruded buildings: a FeatureCollection lifts flat footprints into 3D with extrusionOffset
import { AmbientLight, DirectionalLight } from 'three';
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeBuildings } from '../../shared/b-city.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to pan, right-drag to orbit, wheel to zoom' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  addTownGround(instance, ctx.preview ? 512 : 1024);

  // Footprints are flat polygons in OpenLayers features; the entity reads them from a VectorSource.
  const source = new VectorSource({ features: makeBuildings() });
  const buildings = new FeatureCollection({
    source,
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    // Each polygon is pushed up by the `height` property of its feature.
    extrusionOffset: (feature) => feature.get('height') as number,
    style: { fill: { color: '#d9d4c8', shading: true } },
  });
  instance.add(buildings);

  // Shaded surfaces need lights.
  const sun = new DirectionalLight('#fff4e0', 3);
  sun.position.set(-600, -400, 900);
  instance.add(sun);
  instance.add(new AmbientLight('#c8d4e4', 2.6));

  stage.orbit(instance, TOWN_VIEW);
  stage.say('FeatureCollection + extrusionOffset: footprints become buildings of their own height');
  return stage.dispose;
};

export default mount;
