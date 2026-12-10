// Inspector on a point cloud: the PointCloud panel exposes colouring, attributes, point size and volumes
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import Inspector from '@giro3d/giro3d/gui/Inspector.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { makeCloud, surveyView } from '../../shared/b-cloud.ts';

class OwnedInspector extends Inspector {
  public dispose(): void {
    this.detach();
  }
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Open the Inspector, expand Entities and choose the point cloud' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));
  const cloud = makeCloud(ctx.preview ? { ground: 40_000, trees: 120, houses: 8 } : {});
  const points = new PointCloud({ source: cloud.source, name: 'Survey' });
  instance.add(points);
  points.pointSize = 3;

  if (!ctx.preview) {
    const slot = document.createElement('div');
    slot.style.cssText = 'position:absolute;top:8px;right:8px;z-index:5;max-height:calc(100% - 16px);overflow:auto';
    stage.root.parentElement?.append(slot);
    stage.own(new OwnedInspector(slot, instance, { width: 340 })).gui.open();
  }

  stage.orbit(instance, surveyView(cloud.floor));
  stage.say('The Inspector picks a panel for each entity type: here the point cloud inspector');
  return stage.dispose;
};

export default mount;
