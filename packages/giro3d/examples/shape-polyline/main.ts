// Shape polyline: a Shape through survey stakes with vertex, segment and total length labels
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

  // A Shape is an entity made of connected vertices: here an open line with three kinds of labels.
  const shape = new Shape({
    color: '#ffd23f',
    lineWidth: 3,
    showVertices: true,
    vertexRadius: 6,
    showVertexLabels: true,
    showSegmentLabels: true,
    showLineLabel: true,
  });
  instance.add(shape);
  shape.setPoints([
    ground(SPOT.x - 160, SPOT.y - 80),
    ground(SPOT.x - 40, SPOT.y + 60),
    ground(SPOT.x + 110, SPOT.y + 20),
    ground(SPOT.x + 190, SPOT.y + 150),
  ]);

  stage.orbit(instance, spotView(heightAt(SPOT.x, SPOT.y), 0.9));
  stage.toggle('Segment labels', { checked: true, onChange: (v) => { shape.showSegmentLabels = v; instance.notifyChange(shape); } });
  stage.toggle('Line label', { checked: true, onChange: (v) => { shape.showLineLabel = v; instance.notifyChange(shape); } });
  stage.toggle('Vertex labels', { checked: true, onChange: (v) => { shape.showVertexLabels = v; instance.notifyChange(shape); } });
  stage.say(`Shape.setPoints: ${shape.points.length} vertices, length ${Math.round(shape.getLength() ?? 0)} m`);
  return stage.dispose;
};

export default mount;
