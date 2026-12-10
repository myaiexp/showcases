// Inspector on features: the FeatureCollection panel lists the feature meshes, their styles and opacity
import { AmbientLight, DirectionalLight } from 'three';
import VectorSource from 'ol/source/Vector.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import FeatureCollection from '@giro3d/giro3d/entities/FeatureCollection.js';
import Inspector from '@giro3d/giro3d/gui/Inspector.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { TOWN, TOWN_VIEW, addTownGround, makeBuildings } from '../../shared/b-city.ts';

class OwnedInspector extends Inspector {
  public dispose(): void {
    this.detach();
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Open the Inspector and look under Entities for the buildings' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#a9c4dc' }));
  addTownGround(instance, ctx.preview ? 512 : 1024);
  const buildings = new FeatureCollection({
    name: 'Buildings',
    source: new VectorSource({ features: makeBuildings() }),
    extent: TOWN,
    minLevel: 0,
    maxLevel: 0,
    extrusionOffset: (f) => Math.max(1, f.get('height') as number),
    style: { fill: { color: '#e0d8c6', shading: true } },
  });
  instance.add(buildings);
  instance.add(new DirectionalLight('#fff4e0', 3).translateX(-600).translateY(-400).translateZ(900));
  instance.add(new AmbientLight('#c8d4e4', 2.6));

  if (!ctx.preview) {
    const slot = document.createElement('div');
    slot.style.cssText = 'position:absolute;top:8px;right:8px;z-index:5;max-height:calc(100% - 16px);overflow:auto';
    stage.root.parentElement?.append(slot);
    stage.own(new OwnedInspector(slot, instance, { width: 340 })).gui.open();
  }
  stage.orbit(instance, TOWN_VIEW);
  stage.say('Inspector on a FeatureCollection: materials, geometry counts and opacity, live');
  return stage.dispose;
};

export default mount;
