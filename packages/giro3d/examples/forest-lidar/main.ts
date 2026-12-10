// Forest lidar: a dense scan of valley forest, coloured by canopy height, with a switch to the scanner's own colours
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { makeCloud, ramp, surveyView } from '../../shared/b-cloud.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to pan, right-drag to orbit, wheel to zoom into the canopy' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#04060a' }));

  // About 150,000 points: ground returns plus hundreds of trees of 9 to 18 m, and a few farm roofs.
  const cloud = makeCloud(ctx.preview ? { ground: 30_000, trees: 900, houses: 6 } : { ground: 60_000, trees: 2600, houses: 10, seed: 11 });
  const points = new PointCloud({ source: cloud.source, name: 'Forest scan' });
  points.pointSize = ctx.preview ? 3 : 3.5;

  // Height colours: from the valley floor through the canopy.
  const heights = new ColorMap({
    colors: ramp(['#14213d', '#1d6f7a', '#4aa86b', '#d9e35a', '#fff6c2']),
    min: cloud.floor - 8,
    max: cloud.floor + 40,
  });
  points.elevationColorMap = heights;
  void instance.add(points).then(() => {
    // With no active attribute the points take their colour from the elevation colour map.
    points.setActiveAttributes([]);
    points.setColoringMode('attribute');
  });

  stage.orbit(instance, surveyView(cloud.floor, 0.8));
  stage.toggle('Scanner colours', {
    checked: false,
    onChange: (on) => {
      if (on) points.setActiveAttribute('Color');
      else points.setActiveAttributes([]);
      instance.notifyChange(points);
    },
  });
  stage.slider('Colour range (m)', {
    min: 15, max: 200, step: 5, value: 48,
    onInput: (v) => {
      heights.max = cloud.floor - 8 + v;
      instance.notifyChange(points);
    },
  });
  stage.say(`PointCloud of ${cloud.count.toLocaleString('en')} lidar-style returns: ground, canopy and roofs, coloured by height`);
  return stage.dispose;
};

export default mount;
