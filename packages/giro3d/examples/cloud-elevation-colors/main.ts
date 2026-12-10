// Cloud elevation colours: with no active attribute, a PointCloud is coloured by height through a ColorMap
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { makeCloud, ramp, surveyView } from '../../shared/b-cloud.ts';

const RAMPS = {
  terrain: ramp(['#2b6a8f', '#4f9a4a', '#d8c867', '#8a5a3a', '#ffffff']),
  heat: ramp(['#0b0b3b', '#8a1f6b', '#f0502a', '#fff3a8']),
  grey: ramp(['#101010', '#f0f0f0']),
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));
  const cloud = makeCloud(ctx.preview ? { ground: 40_000, trees: 120, houses: 8 } : {});
  const points = new PointCloud({ source: cloud.source });
  points.pointSize = 3;
  const colorMap = new ColorMap({
    colors: RAMPS.terrain,
    min: cloud.floor - 5,
    max: cloud.floor + 300,
    mode: ColorMapMode.Elevation,
  });
  points.elevationColorMap = colorMap;
  // Once the source is read (it starts on its first attribute, Color), drop every active
  // attribute: in 'attribute' mode with none left, points are coloured by elevation.
  void instance.add(points).then(() => {
    points.setActiveAttributes([]);
    points.setColoringMode('attribute');
  });

  stage.orbit(instance, surveyView(cloud.floor));
  stage.select('Ramp', {
    options: (Object.keys(RAMPS) as (keyof typeof RAMPS)[]).map((k) => ({ value: k, label: k })),
    onChange: (k) => {
      colorMap.colors = RAMPS[k];
      instance.notifyChange(points);
    },
  });
  stage.slider('Max height (m)', {
    min: cloud.floor + 20, max: cloud.floor + 900, step: 5, value: cloud.floor + 300,
    format: (v) => `${Math.round(v)}`,
    onInput: (v) => {
      colorMap.max = v;
      instance.notifyChange(points);
    },
  });
  stage.say('setColoringMode("attribute") + elevationColorMap: a ColorMap turns height into colour');
  return stage.dispose;
};

export default mount;
