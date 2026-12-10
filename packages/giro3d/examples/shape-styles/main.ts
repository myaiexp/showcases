// Shape styles: colour, line width, vertex radius, border, dashes and label font of one Shape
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
    color: '#ffd23f',
    showVertices: true,
    showVerticalLines: true,
    showSegmentLabels: true,
    lineWidth: 3,
    vertexRadius: 7,
    borderWidth: 2,
    fontSize: 13,
  });
  instance.add(shape);
  shape.floorElevation = floor;
  shape.setPoints([
    new Vector3(SPOT.x - 160, SPOT.y - 60, floor + 50),
    new Vector3(SPOT.x - 30, SPOT.y + 60, floor + 90),
    new Vector3(SPOT.x + 100, SPOT.y - 40, floor + 40),
    new Vector3(SPOT.x + 210, SPOT.y + 80, floor + 110),
  ]);

  stage.orbit(instance, spotView(floor + 40, 1));
  const redraw = (): void => instance.notifyChange(shape);
  stage.color('Colour', { value: '#ffd23f', onInput: (c) => { shape.color = c; redraw(); } });
  stage.slider('Line width', { min: 1, max: 10, step: 1, value: 3, onInput: (v) => { shape.lineWidth = v; redraw(); } });
  stage.slider('Vertex radius', { min: 2, max: 16, step: 1, value: 7, onInput: (v) => { shape.vertexRadius = v; redraw(); } });
  stage.slider('Border', { min: 0, max: 6, step: 1, value: 2, onInput: (v) => { shape.borderWidth = v; redraw(); } });
  stage.slider('Font size', { min: 9, max: 24, step: 1, value: 13, onInput: (v) => { shape.fontSize = v; redraw(); } });
  stage.toggle('Dashed', { checked: shape.dashed, onChange: (v) => { shape.dashed = v; redraw(); } });
  if (ctx.preview) stage.tick(instance, (_dt, t) => {
    shape.lineWidth = 4 + 3 * Math.sin(t * 1.5);
    shape.vertexRadius = 8 + 4 * Math.sin(t * 1.5 + 1);
  });
  stage.say('color, lineWidth, vertexRadius, borderWidth, dashed and fontSize style a Shape');
  return stage.dispose;
};

export default mount;
