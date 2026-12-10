// Cloud colour layer: points coloured by a ColorLayer (an aerial image) instead of their own colours
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, VALLEY } from '../../shared/terrain.ts';
import { paintValley } from '../../shared/imagery.ts';
import { makeCloud, surveyView } from '../../shared/b-cloud.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#05070b' }));
  const cloud = makeCloud(ctx.preview ? { ground: 40_000, trees: 120, houses: 8 } : {});
  const points = new PointCloud({ source: cloud.source });
  points.pointSize = 3;

  // The layer may be in any coordinate system: here, the painted aerial image of the valley.
  const layer = new ColorLayer({
    name: 'aerial',
    source: new StaticImageSource({ source: paintValley(ctx.preview ? 512 : 1024), extent: VALLEY }),
  });
  void instance.add(points).then(() => {
    points.setColorLayer(layer);
    points.setColoringMode('layer');
  });

  stage.orbit(instance, surveyView(cloud.floor));
  stage.toggle('Colour layer', {
    checked: true,
    onChange: (on) => {
      points.setColoringMode(on ? 'layer' : 'attribute');
      instance.notifyChange(points);
    },
  });
  stage.say('setColorLayer + setColoringMode("layer"): the image is draped over the points');
  return stage.dispose;
};

export default mount;
