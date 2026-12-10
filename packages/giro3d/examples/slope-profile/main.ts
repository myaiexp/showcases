// Slope profile: stock label formatters turn a profile up the valley side into slopes, angles and heights
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape, { angleFormatter, angleSegmentFormatter, slopeSegmentFormatter, vertexHeightFormatter } from '@giro3d/giro3d/entities/Shape.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const ground = (x: number, y: number): Vector3 => new Vector3(x, y, heightAt(x, y) + 3);

const MODES = {
  'slope %': { segment: slopeSegmentFormatter, vertex: vertexHeightFormatter },
  'slope °': { segment: angleSegmentFormatter, vertex: vertexHeightFormatter },
  'turn angle': { segment: slopeSegmentFormatter, vertex: angleFormatter },
};
type Mode = keyof typeof MODES;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const pts: Vector3[] = [];
  for (let i = 0; i < 7; i++) pts.push(ground(SPOT.x - 260 + i * 110, SPOT.y - 20 + i * 75));
  let shape: Shape | null = null;
  // Formatters are options of the constructor, so a new mode builds a new Shape.
  const show = (mode: Mode): void => {
    if (shape) instance.remove(shape);
    shape = new Shape({
      color: '#ffb703',
      showVertices: true,
      showSegmentLabels: true,
      showVertexLabels: true,
      showLineLabel: false,
      segmentLabelFormatter: MODES[mode].segment,
      vertexLabelFormatter: MODES[mode].vertex,
    });
    instance.add(shape);
    shape.setPoints(pts);
    stage.say(`Shape formatters for "${mode}"`);
  };
  show('slope %');

  stage.orbit(instance, spotView(heightAt(SPOT.x, SPOT.y), 1.3));
  const keys = Object.keys(MODES) as Mode[];
  stage.select('Labels', { options: keys.map((k) => ({ value: k, label: k })), onChange: show });
  if (ctx.preview) stage.every(2500, (i) => show(keys[(i + 1) % keys.length]!));
  return stage.dispose;
};

export default mount;
