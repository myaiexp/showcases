// Viewshed frustum: the visible area of a camera-like cone from a hilltop, turned by an azimuth slider
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import { Viewshed, ViewshedMode } from '@giro3d/giro3d/interactions/Viewshed.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const POST = { x: -800, y: -2500 };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  const map = addValleyMap(instance, ctx.preview, false);

  const z = heightAt(POST.x, POST.y) + 30;
  const viewshed = stage.own(
    new Viewshed({
      instance,
      mode: ViewshedMode.Frustum,
      objects: [map],
      origin: new Vector3(POST.x, POST.y, z),
      direction: new Vector3(0, 1, -0.1),
      frustumFov: 70,
      frustumAspect: 1.6,
      maxDistance: 4500,
      minDistance: 5,
      textureSize: ctx.preview ? 1024 : 2048,
    }),
  );
  const aim = (deg: number): void => {
    const a = (deg * Math.PI) / 180;
    viewshed.direction = new Vector3(Math.sin(a), Math.cos(a), -0.12); // 0° is north, clockwise
    viewshed.render();
  };
  aim(0);

  stage.orbit(instance, { position: [POST.x - 1800, POST.y - 3400, z + 2200], target: [POST.x, POST.y + 1200, z - 100], spin: 0.4 });
  // Tiles are created as the map loads and each needs the viewshed shader: render once they are in.
  stage.after(3500, () => viewshed.render());
  stage.slider('Azimuth (°)', { min: -60, max: 60, step: 2, value: 0, onInput: aim });
  stage.slider('Field of view (°)', {
    min: 20, max: 120, step: 2, value: 70,
    onInput: (v) => { viewshed.frustumFov = v; viewshed.render(); },
  });
  if (ctx.preview) stage.every(1400, (i) => aim([-35, 0, 35, 0][i % 4]!));
  stage.say('Viewshed (Frustum): origin, direction, frustumFov and maxDistance define the cone');
  return stage.dispose;
};

export default mount;
