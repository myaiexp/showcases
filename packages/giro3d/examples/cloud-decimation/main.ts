// Cloud decimation: draw one point in N, or let a point budget choose
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { makeCloud, surveyView } from '../../shared/b-cloud.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));
  const cloud = makeCloud(ctx.preview ? { ground: 40_000, trees: 120, houses: 8 } : {});
  const points = new PointCloud({ source: cloud.source });
  instance.add(points);
  points.pointSize = 3;

  const report = (): void => {
    stage.say(`decimation ${points.decimation}: ${points.displayedPointCount.toLocaleString('en')} of ${cloud.count.toLocaleString('en')} points drawn`);
  };
  stage.orbit(instance, surveyView(cloud.floor));
  const set = (n: number): void => {
    points.decimation = n;
    instance.notifyChange(points);
    report();
  };
  stage.slider('Draw 1 point in', { min: 1, max: 40, step: 1, value: 1, onInput: set });
  if (ctx.preview) {
    // Cards cycle through decimation factors.
    stage.every(1500, (i) => set([1, 2, 4, 8, 16, 32][i % 6]!));
  }
  stage.after(300, report);
  stage.say('PointCloud.decimation is a drawing setting: it thins what is shown, not what is loaded');
  return stage.dispose;
};

export default mount;
