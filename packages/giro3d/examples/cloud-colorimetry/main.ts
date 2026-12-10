// Cloud colorimetry: brightness, contrast and saturation of a PointCloud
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

  stage.orbit(instance, surveyView(cloud.floor));
  const slide = (label: string, key: 'brightness' | 'contrast' | 'saturation', min: number, max: number) =>
    stage.slider(label, {
      min, max, step: 0.05, value: points[key],
      onInput: (v) => {
        points[key] = v;
        instance.notifyChange(points);
      },
    });
  slide('Brightness', 'brightness', -0.5, 0.5);
  slide('Contrast', 'contrast', 0.5, 2);
  slide('Saturation', 'saturation', 0, 2);
  if (ctx.preview) {
    // Cards have no controls: sweep the saturation instead.
    stage.tick(instance, (_dt, t) => {
      points.saturation = 1 + Math.sin(t * 0.8);
      points.contrast = 1.2 + 0.3 * Math.sin(t * 0.8);
    });
  }
  stage.say('PointCloud.brightness / contrast / saturation grade the colours of the points');
  return stage.dispose;
};

export default mount;
