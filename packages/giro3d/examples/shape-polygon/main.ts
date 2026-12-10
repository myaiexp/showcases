// Shape polygon: a closed Shape with a translucent surface and an area label
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape from '@giro3d/giro3d/entities/Shape.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const ground = (x: number, y: number, lift = 2): Vector3 => new Vector3(x, y, heightAt(x, y) + lift);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const shape = new Shape({
    color: '#3dd6d0',
    showSurface: true,
    surfaceOpacity: 0.4,
    showSurfaceLabel: true,
    showLineLabel: false,
    vertexRadius: 5,
  });
  instance.add(shape);
  const ring = [
    ground(SPOT.x - 200, SPOT.y - 60),
    ground(SPOT.x - 60, SPOT.y - 140),
    ground(SPOT.x + 130, SPOT.y - 90),
    ground(SPOT.x + 180, SPOT.y + 90),
    ground(SPOT.x - 30, SPOT.y + 150),
  ];
  shape.setPoints(ring);
  shape.makeClosed(); // repeats the first point at the end: the line becomes a ring

  stage.orbit(instance, spotView(heightAt(SPOT.x, SPOT.y), 1));
  stage.slider('Surface opacity', {
    min: 0, max: 1, step: 0.05, value: 0.4,
    onInput: (v) => { shape.surfaceOpacity = v; instance.notifyChange(shape); },
  });
  stage.toggle('Surface label', { checked: true, onChange: (v) => { shape.showSurfaceLabel = v; instance.notifyChange(shape); } });
  stage.say(`makeClosed() + showSurface: area ${Math.round(shape.getArea() ?? 0).toLocaleString('en')} m²`);
  return stage.dispose;
};

export default mount;
