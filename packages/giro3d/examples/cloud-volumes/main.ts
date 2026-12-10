// Cloud volumes: the bounding volumes of a PointCloud and of its nodes, drawn as boxes
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { makeCloud, surveyView } from '../../shared/b-cloud.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));
  const cloud = makeCloud(ctx.preview ? { ground: 30_000, trees: 100, houses: 6 } : {});
  const points = new PointCloud({ source: cloud.source });
  instance.add(points);
  points.pointSize = 3;
  // The whole-cloud volume and the volume of each node of the hierarchy.
  points.showVolume = true;
  points.showNodeVolumes = true;

  stage.orbit(instance, surveyView(cloud.floor, 1.6));
  const bind = (label: string, key: 'showVolume' | 'showNodeVolumes' | 'showNodeDataVolumes' | 'showPoints', on: boolean) =>
    stage.toggle(label, {
      checked: on,
      onChange: (v) => {
        points[key] = v;
        instance.notifyChange(points);
      },
    });
  bind('Cloud volume', 'showVolume', true);
  bind('Node volumes', 'showNodeVolumes', true);
  bind('Node data volumes', 'showNodeDataVolumes', false);
  bind('Points', 'showPoints', true);
  stage.say('showVolume, showNodeVolumes, showNodeDataVolumes: the boxes the entity culls and loads by');
  return stage.dispose;
};

export default mount;
