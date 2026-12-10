// Draw sector and edit: DrawTool.createSector draws an angle, enterEditMode lets you drag, add and remove points
import { Vector3 } from 'three';
import Instance from '@giro3d/giro3d/core/Instance.js';
import Shape, { angleFormatter } from '@giro3d/giro3d/entities/Shape.js';
import { DrawTool } from '@giro3d/giro3d/interactions/DrawTool.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS, heightAt } from '../../shared/terrain.ts';
import { SPOT, addValleyMap, spotView } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch edit mode on, then drag a vertex; Alt+click or middle-click removes it' });
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);
  const ground = (x: number, y: number): Vector3 => new Vector3(x, y, heightAt(x, y) + 2);

  const sector = new Shape({
    color: '#f72585', showVertices: true, showVertexLabels: true, showSurface: true, surfaceOpacity: 0.35,
    vertexLabelFormatter: angleFormatter,
  });
  instance.add(sector);
  sector.setPoints([ground(SPOT.x + 200, SPOT.y), ground(SPOT.x, SPOT.y), ground(SPOT.x + 90, SPOT.y + 190)]);

  stage.orbit(instance, spotView(heightAt(SPOT.x, SPOT.y), 1));
  if (!ctx.preview) {
    const tool = stage.own(new DrawTool({ instance }));
    stage.button('Draw a sector', () => {
      tool.exitEditMode();
      void tool.createSector({ signal: stage.signal, color: '#ffd23f' }).catch(() => undefined);
    });
    stage.toggle('Edit mode', {
      checked: false,
      onChange: (on) => (on ? tool.enterEditMode() : tool.exitEditMode()),
    });
  }
  stage.say('DrawTool.createSector (3 points) and enterEditMode: shapes keep the constraints they were made with');
  return stage.dispose;
};

export default mount;
