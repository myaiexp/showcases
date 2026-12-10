// Cloud on terrain: a PointCloud and a Map share one Instance, so the scan sits on the ground it measured
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import PointCloud from '@giro3d/giro3d/entities/PointCloud.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, VALLEY } from '../../shared/terrain.ts';
import { paintValley } from '../../shared/imagery.ts';
import { SURVEY, makeCloud } from '../../shared/b-cloud.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));

  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40, zFactor: 1.3 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: paintValley(ctx.preview ? 512 : 1024), extent: VALLEY }) }));

  // Both entities are in EPSG:3857, so the cloud needs no placing: its points carry map coordinates.
  const cloud = makeCloud(ctx.preview ? { ground: 40_000, trees: 120, houses: 8 } : {});
  const points = new PointCloud({ source: cloud.source });
  instance.add(points);
  points.pointSize = 3;

  stage.orbit(instance, {
    position: [SURVEY.cx - 1500, SURVEY.cy - 3500, 2200],
    target: [SURVEY.cx, SURVEY.cy, cloud.floor],
    spin: 0.4,
  });
  stage.toggle('Point cloud', {
    checked: true,
    onChange: (on) => {
      points.visible = on;
      instance.notifyChange(points);
    },
  });
  stage.say('A Map and a PointCloud in one Instance: the surveyed square lies on its terrain');
  return stage.dispose;
};

export default mount;
