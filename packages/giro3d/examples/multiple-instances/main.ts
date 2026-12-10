// Multiple instances: two Instances on one page, each with its own scene, map and camera
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';
import ColorMap from '@giro3d/giro3d/core/ColorMap.js';
import ColorMapMode from '@giro3d/giro3d/core/ColorMapMode.js';
import { RAMPS, ramp } from '../../shared/a-valley.ts';
import { LAKE_LEVEL, PEAK } from '../../shared/terrain.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Two independent instances side by side; each has its own controls' });
  // Left half: the stage's own root. Right half: a second element made here.
  stage.root.style.right = '50%';
  const second = document.createElement('div');
  second.style.cssText = 'position:absolute;top:0;bottom:0;left:50%;right:0;touch-action:none';
  stage.root.parentElement?.append(second);

  const left = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const right = stage.own(new Instance({ target: second, crs: CRS, backgroundColor: '#2a2438' }));

  const mapA = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  left.add(mapA);
  mapA.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  mapA.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(true), extent: VALLEY }) }));

  const colorMap = stage.own(new ColorMap({ colors: ramp(RAMPS.heat), min: LAKE_LEVEL, max: PEAK, mode: ColorMapMode.Elevation }));
  const mapB = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 45 } });
  right.add(mapB);
  mapB.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4, colorMap }));

  stage.orbit(left, { ...VIEW.steep, spin: 0.4 });
  stage.orbit(right, { ...VIEW.steep, spin: -0.4 });
  stage.say('two Instance objects, two canvases, two WebGL contexts');
  return stage.dispose;
};

export default mount;
