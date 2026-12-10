// Draw measure: DrawTool.createSegment, createLineString and createVerticalMeasure on the terrain
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape, { angleSegmentFormatter } from '@giro3d/giro3d/entities/Shape.js';
import { DrawTool } from '@giro3d/giro3d/interactions/DrawTool.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Choose a tool, click on the valley floor; right-click ends a line' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  const base = heightAt(SPOT.x, SPOT.y) + 2;
  // A sample vertical measure drawn in code, to show what the tool produces.
  const sample = new Shape({
    color: '#4cc9f0', showVertices: true, showFloorLine: true, showVerticalLines: true, showVerticalLineLabels: true,
    showSegmentLabels: true, segmentLabelFormatter: angleSegmentFormatter,
  });
  instance.add(sample);
  sample.floorElevation = base;
  sample.setPoints([new Vector3(SPOT.x - 100, SPOT.y, base), new Vector3(SPOT.x + 90, SPOT.y + 50, base + 110)]);

  stage.orbit(instance, spotView(base + 40, 1));
  if (!ctx.preview) {
    const tool = stage.own(new DrawTool({ instance }));
    const done = (s: Shape | null): void => stage.say(s ? `Length ${Math.round(s.getLength() ?? 0)} m` : 'Cancelled');
    const opts = { signal: stage.signal, color: '#ffd23f', showSegmentLabels: true };
    stage.button('Segment', () => void tool.createSegment(opts).then(done).catch(() => undefined));
    stage.button('Line', () => void tool.createLineString({ ...opts, showLineLabel: true }).then(done).catch(() => undefined));
    stage.button('Height', () => void tool.createVerticalMeasure({ signal: stage.signal, color: '#f72585' }).then(done).catch(() => undefined));
  }
  stage.say('DrawTool: createSegment, createLineString and createVerticalMeasure return the finished Shape');
  return stage.dispose;
};

export default mount;
