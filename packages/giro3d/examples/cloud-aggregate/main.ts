// Cloud aggregate: two surveys side by side behind one AggregatePointCloudSource
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import AggregatePointCloudSource from '@giro3d/giro3d/sources/AggregatePointCloudSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { SURVEY, makeCloud } from '../../shared/b-cloud.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));
  const opts = ctx.preview ? { ground: 20_000, trees: 60, houses: 5 } : { ground: 70_000, trees: 150, houses: 9 };
  const west = makeCloud({ ...opts, center: [SURVEY.cx - 520, SURVEY.cy], seed: 3 });
  const east = makeCloud({ ...opts, center: [SURVEY.cx + 520, SURVEY.cy], seed: 4 });

  // The aggregate unions the volumes, adds the point counts and keeps the shared attributes.
  const source = new AggregatePointCloudSource({ sources: [west.source, east.source] });
  const points = new PointCloud({ source });
  instance.add(points);
  points.pointSize = 3;

  stage.orbit(instance, {
    position: [SURVEY.cx - 300, SURVEY.cy - 1100, west.floor + 650],
    target: [SURVEY.cx, SURVEY.cy, west.floor],
  });
  stage.toggle('Show volume', {
    checked: false,
    onChange: (on) => {
      points.showVolume = on;
      instance.notifyChange(points);
    },
  });
  stage.say(`AggregatePointCloudSource: ${(west.count + east.count).toLocaleString('en')} points from 2 sources`);
  return stage.dispose;
};

export default mount;
