// Draw polygon: DrawTool.createPolygon lets you click a polygon on the terrain, then measures its area
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape from '@giro3d/giro3d/entities/Shape.js';
import { DrawTool } from '@giro3d/giro3d/interactions/DrawTool.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press "Draw", click points on the valley floor, right-click to finish' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);
  const ground = (x: number, y: number): Vector3 => new Vector3(x, y, heightAt(x, y) + 2);

  // A first polygon made in code, so the view starts with something to measure.
  const style = { color: '#3dd6d0', showSurfaceLabel: true, surfaceOpacity: 0.4, showLineLabel: false };
  const first = new Shape(style);
  first.showSurface = true;
  instance.add(first);
  first.setPoints([ground(SPOT.x - 180, SPOT.y - 60), ground(SPOT.x - 20, SPOT.y - 140), ground(SPOT.x + 150, SPOT.y - 30), ground(SPOT.x + 40, SPOT.y + 120)]);
  first.makeClosed();

  stage.orbit(instance, spotView(heightAt(SPOT.x, SPOT.y), 1.1));
  if (!ctx.preview) {
    const tool = stage.own(new DrawTool({ instance }));
    const draw = (): void => {
      stage.say('Click to add points, right-click to finish, Escape is not needed: pick "Draw" again to start over');
      void tool
        .createPolygon({ ...style, color: '#ffd23f', signal: stage.signal })
        .then((shape) => stage.say(shape ? `Polygon of ${Math.round(shape.getArea() ?? 0).toLocaleString('en')} m²` : 'Cancelled'))
        .catch(() => undefined);
    };
    stage.button('Draw a polygon', draw);
  } else stage.say(`DrawTool.createPolygon: area ${Math.round(first.getArea() ?? 0).toLocaleString('en')} m²`);
  return stage.dispose;
};

export default mount;
