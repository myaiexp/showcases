// Cloud blend attributes: up to three attributes at once, mixed by weight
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
  points.pointSize = 3;

  // Colour and class are drawn together; the weights say how much each contributes.
  let ready = false;
  const mix = (classWeight: number): void => {
    if (!ready) return;
    points.setActiveAttributes([
      { name: 'Color', weight: 1 - classWeight },
      { name: 'Classification', weight: classWeight },
    ]);
    instance.notifyChange(points);
  };
  void instance.add(points).then(() => {
    ready = true;
    mix(0.5);
  });

  stage.orbit(instance, surveyView(cloud.floor));
  stage.slider('Classification weight', { min: 0.01, max: 0.99, step: 0.01, value: 0.5, onInput: mix });
  if (ctx.preview) {
    stage.tick(instance, (_dt, t) => mix(0.5 + 0.45 * Math.sin(t * 0.9)));
  }
  stage.say('setActiveAttributes([{ name: "Color", weight }, { name: "Classification", weight }])');
  return stage.dispose;
};

export default mount;
