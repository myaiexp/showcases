// Shape hooks: beforeRemovePoint and afterUpdatePoint keep a Shape consistent when its points change
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape from '@giro3d/giro3d/entities/Shape.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const z = heightAt(SPOT.x, SPOT.y) + 60;
  let blocked = 0;
  const shape = new Shape({
    color: '#80ed99',
    showVertices: true,
    showSegmentLabels: true,
    showVerticalLines: true,
    // PreHook: returning false cancels the operation.
    beforeRemovePoint: ({ shape: s }) => {
      if (s.points.length <= 2) {
        blocked++;
        stage.say(`Removal refused (${blocked}x): a segment needs two points`);
        return false;
      }
      return true;
    },
    // PostHook: after a point moves, the other one follows to the same height.
    afterUpdatePoint: ({ shape: s, index, newPosition }) => {
      const other = s.points[index === 0 ? 1 : 0];
      if (other && other.z !== newPosition.z) s.updatePoint(index === 0 ? 1 : 0, new Vector3(other.x, other.y, newPosition.z));
    },
  });
  instance.add(shape);
  shape.floorElevation = heightAt(SPOT.x, SPOT.y);
  shape.setPoints([new Vector3(SPOT.x - 150, SPOT.y, z), new Vector3(SPOT.x + 150, SPOT.y + 40, z)]);

  const lift = (h: number): void => {
    shape.updatePoint(0, new Vector3(SPOT.x - 150, SPOT.y, heightAt(SPOT.x, SPOT.y) + h));
    instance.notifyChange(shape);
  };
  stage.orbit(instance, spotView(z, 1.1));
  stage.slider('Raise point 0 (m)', { min: 10, max: 200, step: 5, value: 60, onInput: lift });
  stage.button('Remove a point', () => {
    shape.removePoint(0);
    instance.notifyChange(shape);
  });
  if (ctx.preview) {
    stage.tick(instance, (_dt, t) => lift(100 + 70 * Math.sin(t)));
    stage.say('afterUpdatePoint: move one end and the other follows');
  } else stage.say('Raising one end moves the other (afterUpdatePoint); removal is refused (beforeRemovePoint)');
  return stage.dispose;
};

export default mount;
