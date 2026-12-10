// Cloud intensity: a scalar attribute coloured through its own ColorMap
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { makeCloud, ramp, surveyView } from '../../shared/b-cloud.ts';

const RAMPS = {
  viridis: ramp(['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725']),
  grey: ramp(['#000000', '#ffffff']),
  fire: ramp(['#000004', '#781c6d', '#ed6925', '#fcffa4']),
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));
  const cloud = makeCloud(ctx.preview ? { ground: 40_000, trees: 120, houses: 8 } : {});
  const points = new PointCloud({ source: cloud.source });
  points.pointSize = 3;

  // Any scalar attribute of the source can be drawn: it gets a ColorMap of its own.
  const colorMap = new ColorMap({ colors: RAMPS.viridis, min: 0, max: 65535 });
  points.setAttributeColorMap('Intensity', colorMap);
  void instance.add(points).then(() => {
    points.setColoringMode('attribute');
    points.setActiveAttribute('Intensity');
  });

  stage.orbit(instance, surveyView(cloud.floor));
  stage.select('Ramp', {
    options: (Object.keys(RAMPS) as (keyof typeof RAMPS)[]).map((k) => ({ value: k, label: k })),
    onChange: (k) => {
      colorMap.colors = RAMPS[k];
      instance.notifyChange(points);
    },
  });
  stage.slider('Min', {
    min: 0, max: 40000, step: 500, value: 0,
    onInput: (v) => {
      colorMap.min = v;
      instance.notifyChange(points);
    },
  });
  stage.say('setActiveAttribute("Intensity") + setAttributeColorMap: scalars are mapped to colours');
  return stage.dispose;
};

export default mount;
