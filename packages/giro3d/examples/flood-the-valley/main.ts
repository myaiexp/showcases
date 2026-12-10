// Flooding the valley: a rising lake drawn by a colour layer limited to the ground below the water line
import { DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import ColorLayer from '@giro3d/giro3d/core/layer/ColorLayer.js';
import ElevationLayer from '@giro3d/giro3d/core/layer/ElevationLayer.js';
import Map from '@giro3d/giro3d/entities/Map.js';
import StaticImageSource from '@giro3d/giro3d/sources/StaticImageSource.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, HeightFunctionSource, LAKE_LEVEL, heightAt } from '../../shared/terrain.ts';
import { VALLEY, VIEW, aerial, gradient } from '../../shared/a-valley.ts';

/** Share of the valley lying below `level`, sampled on a 60 × 60 grid. */
function floodedShare(level: number): number {
  let wet = 0;
  for (let j = 0; j < 60; j++) for (let i = 0; i < 60; i++) if (heightAt(-6000 + i * 200, -6000 + j * 200) <= level) wet++;
  return wet / 3600;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise the water: every spot lower than the line goes under' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = new Map({ extent: VALLEY, lighting: { enabled: true, hillshadeZenith: 40 } });
  instance.add(map);
  map.addLayer(new ElevationLayer({ source: new HeightFunctionSource(), resolutionFactor: 1 / 4 }));
  map.addLayer(new ColorLayer({ source: new StaticImageSource({ source: aerial(ctx.preview), extent: VALLEY }) }));

  // The water: a deep blue picture shown only where the ground is between the lake floor and the level...
  const water = new ColorLayer({
    name: 'water',
    opacity: 0.85,
    elevationRange: { min: 0, max: LAKE_LEVEL },
    source: new StaticImageSource({ source: gradient('#1d6fa5', '#0b3d66'), extent: VALLEY }),
  });
  map.addLayer(water);
  // ...plus a translucent plane at the same height so the surface reads in 3D.
  const plane = new Mesh(
    stage.own(new PlaneGeometry(12000, 12000)),
    stage.own(new MeshBasicMaterial({ color: '#2b8ccf', transparent: true, opacity: 0.35, side: DoubleSide, depthWrite: false })),
  );
  instance.add(plane);

  const setLevel = (level: number): void => {
    water.elevationRange = { min: 0, max: level };
    plane.position.z = level;
    plane.updateMatrixWorld();
    instance.notifyChange(map);
    stage.say(`water level ${Math.round(level)} m: ${Math.round(floodedShare(level) * 100)}% of the valley is under water`);
  };
  setLevel(LAKE_LEVEL + 20);
  stage.slider('Water level (m)', { min: LAKE_LEVEL, max: 1500, step: 10, value: LAKE_LEVEL + 20, onInput: setLevel });
  if (ctx.preview) stage.tick(instance, (_dt, t) => setLevel(LAKE_LEVEL + 20 + (0.5 - 0.5 * Math.cos(t * 0.35)) * 900));

  stage.orbit(instance, { ...VIEW.oblique, spin: 0.35 });
  return stage.dispose;
};

export default mount;
