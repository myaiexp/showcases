// Shape label formatters: your own functions decide the text of vertex, segment and surface labels
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape from '@giro3d/giro3d/entities/Shape.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const ground = (x: number, y: number): Vector3 => new Vector3(x, y, heightAt(x, y) + 2);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  let imperial = false;
  const shape = new Shape({
    color: '#b8f2a1',
    showSurface: true,
    surfaceOpacity: 0.3,
    showSurfaceLabel: true,
    showSegmentLabels: true,
    showVertexLabels: true,
    showLineLabel: false,
    // A formatter returns the label text, or null to hide that label.
    segmentLabelFormatter: ({ length }) => (imperial ? `${(length * 3.28084).toFixed(0)} ft` : `${length.toFixed(0)} m`),
    surfaceLabelFormatter: ({ area }) => (imperial ? `${(area * 0.000247105).toFixed(2)} acres` : `${(area / 10000).toFixed(2)} ha`),
    vertexLabelFormatter: ({ index }) => (index % 2 === 0 ? `even ${index}` : null),
  });
  instance.add(shape);
  shape.setPoints([
    ground(SPOT.x - 180, SPOT.y - 90),
    ground(SPOT.x + 20, SPOT.y - 150),
    ground(SPOT.x + 200, SPOT.y - 20),
    ground(SPOT.x + 90, SPOT.y + 140),
    ground(SPOT.x - 150, SPOT.y + 100),
  ]);
  shape.makeClosed();

  const setUnits = (v: boolean): void => {
    imperial = v;
    shape.rebuildLabels(); // formatters are read again
    instance.notifyChange(shape);
  };
  stage.orbit(instance, spotView(heightAt(SPOT.x, SPOT.y), 1));
  stage.toggle('Imperial units', { checked: false, onChange: setUnits });
  if (ctx.preview) stage.every(2500, (i) => setUnits(i % 2 === 0));
  stage.say('segmentLabelFormatter, surfaceLabelFormatter, vertexLabelFormatter: text is yours');
  return stage.dispose;
};

export default mount;
