// Scanned valley: a PointCloud of a lidar-style survey, fed by an in-memory StaticPointCloudSource
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { makeCloud, surveyView } from '../../shared/b-cloud.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to pan, right-drag to orbit, wheel to zoom' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));

  // A source holds the points (here made in code); the entity draws them.
  const cloud = makeCloud(ctx.preview ? { ground: 40_000, trees: 120, houses: 8 } : {});
  const points = new PointCloud({ source: cloud.source });
  instance.add(points);
  // The default 'attribute' mode paints the 'Color' attribute of the points.
  points.pointSize = 3;

  stage.orbit(instance, surveyView(cloud.floor));
  stage.slider('Point size', {
    min: 1, max: 8, step: 0.5, value: 3,
    onInput: (v) => {
      points.pointSize = v;
      instance.notifyChange(points);
    },
  });
  stage.say(`PointCloud + StaticPointCloudSource: ${cloud.count.toLocaleString('en')} points scanned in code`);
  return stage.dispose;
};

export default mount;
