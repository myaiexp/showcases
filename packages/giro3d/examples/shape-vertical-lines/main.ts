// Shape vertical lines: a floating ring dropped to a floor elevation with vertical line labels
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

  const floor = heightAt(SPOT.x, SPOT.y);
  const shape = new Shape({
    color: '#ff8fab',
    showVerticalLines: true,
    showVerticalLineLabels: true,
    showFloorLine: true,
    showFloorVertices: true,
    showSurface: true,
    surfaceOpacity: 0.25,
  });
  instance.add(shape);
  shape.floorElevation = floor;
  const h = floor + 90;
  shape.setPoints([
    new Vector3(SPOT.x - 150, SPOT.y - 100, h),
    new Vector3(SPOT.x + 150, SPOT.y - 100, h + 30),
    new Vector3(SPOT.x + 150, SPOT.y + 100, h + 60),
    new Vector3(SPOT.x - 150, SPOT.y + 100, h + 20),
  ]);
  shape.makeClosed();
  shape.dashSize = 8; // dashes of the secondary lines (a property, not an option)

  stage.orbit(instance, spotView(floor + 40, 1.3));
  stage.slider('Floor elevation', {
    min: floor - 40, max: floor + 80, step: 2, value: floor,
    format: (v) => `${Math.round(v)} m`,
    onInput: (v) => { shape.floorElevation = v; instance.notifyChange(shape); },
  });
  stage.toggle('Dashed', { checked: shape.dashed, onChange: (v) => { shape.dashed = v; instance.notifyChange(shape); } });
  stage.say('showVerticalLines, showFloorLine and floorElevation: a volume measured down to the floor');
  return stage.dispose;
};

export default mount;
