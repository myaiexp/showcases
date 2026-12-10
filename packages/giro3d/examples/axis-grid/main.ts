// Axis grid: an AxisGrid frames a volume of the valley with labelled grid lines on its floor, ceiling and sides
import Instance from '@giro3d/giro3d/core/Instance.js';
import Extent from '@giro3d/giro3d/core/geographic/Extent.js';
import AxisGrid, { TickOrigin } from '@giro3d/giro3d/entities/AxisGrid.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { CRS } from '../../shared/terrain.ts';
import { addValleyMap } from '../../shared/b-valley.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const instance = stage.own(new Instance({ target: stage.root, crs: CRS, backgroundColor: '#9fb8cc' }));
  addValleyMap(instance, ctx.preview);

  // A box 4 km wide and 2 km high, with a line every 500 m horizontally and every 250 m vertically.
  const grid = new AxisGrid({
    volume: { extent: new Extent(CRS, -2000, 2000, -2000, 2000), floor: 0, ceiling: 2000 },
    origin: TickOrigin.Relative,
    ticks: { x: 500, y: 500, z: 250 },
    style: { color: '#ffffff', fontSize: 11, numberFormat: new Intl.NumberFormat('en') },
  });
  instance.add(grid);

  stage.orbit(instance, { position: [-5200, -8200, 4200], target: [0, 0, 700], spin: 0.4 });
  const redraw = (): void => instance.notifyChange(grid);
  stage.toggle('Labels', { checked: grid.showLabels, onChange: (v) => { grid.showLabels = v; redraw(); } });
  stage.toggle('Floor', { checked: grid.showFloorGrid, onChange: (v) => { grid.showFloorGrid = v; redraw(); } });
  stage.toggle('Ceiling', { checked: grid.showCeilingGrid, onChange: (v) => { grid.showCeilingGrid = v; redraw(); } });
  stage.toggle('Sides', { checked: grid.showSideGrids, onChange: (v) => { grid.showSideGrids = v; redraw(); } });
  stage.toggle('Adaptive labels', { checked: false, onChange: (v) => { grid.adaptiveLabels = v; redraw(); } });
  stage.say('AxisGrid: volume, ticks and style frame a region with labelled lines');
  return stage.dispose;
};

export default mount;
