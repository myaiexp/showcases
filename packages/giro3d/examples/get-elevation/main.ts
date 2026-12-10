// Sampling elevation: Map.getElevation reads the ground height under any coordinate
import { Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import Coordinates from '@giro3d/giro3d/core/geographic/Coordinates.js';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial } from '../../shared/a-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A ball rolls along a circle, asking the map for the ground height under it' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // A plain three.js ball to mark the sampled point.
  const ball = new Mesh(stage.own(new SphereGeometry(140, 20, 12)), stage.own(new MeshBasicMaterial({ color: '#ff3d81' })));
  instance.add(ball);

  let angle = 0;
  const sample = (x: number, y: number): void => {
    const result = map.getElevation({ coordinates: new Coordinates(CRS, x, y, 0) });
    // Several tiles can answer; the best sample has the smallest resolution value.
    const best = result.samples.sort((a, b) => a.resolution - b.resolution)[0];
    if (best) {
      ball.position.set(x, y, best.elevation + 150);
      stage.say(`getElevation(${Math.round(x)}, ${Math.round(y)}) = ${best.elevation.toFixed(1)} m`);
    }
  };
  stage.tick(instance, (dt) => {
    angle += dt * 0.5;
    sample(3200 * Math.cos(angle), 3200 * Math.sin(angle));
    ball.updateMatrixWorld();
  });

  stage.orbit(instance, { ...VIEW.steep, spin: 0.3 });
  return stage.dispose;
};

export default mount;
