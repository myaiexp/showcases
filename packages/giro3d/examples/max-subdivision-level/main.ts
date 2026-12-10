// Maximum subdivision level: a cap on how many times tiles may split
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const LEVELS = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: `level ${n}` }));

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The level is fixed when the map is created, so each choice builds a new map' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));

  let map: Map | null = null;
  const build = (level: number): void => {
    if (map) instance.remove(map);
    // maxSubdivisionLevel caps the quad-tree depth; tiles stop splitting there however close the camera is.
    map = new Map({ extent: VALLEY, maxSubdivisionLevel: level, lighting: { enabled: true, hillshadeZenith: 45 }, showOutline: true, outlineColor: '#ffffff' });
    instance.add(map);
    map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
    map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }), }));
    stage.say(`maxSubdivisionLevel = ${level}`);
  };
  build(3);
  stage.select('Max level', { options: LEVELS, value: 3, onChange: build });
  if (ctx.preview) stage.every(2400, (i) => build(1 + (i % 5)));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.4 });
  return stage.dispose;
};

export default mount;
