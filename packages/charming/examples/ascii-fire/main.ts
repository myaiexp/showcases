// ASCII fire: a heat grid on the terminal renderer, one coloured character per cell
import * as cm from 'charmingjs';
import { interpolateCool } from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, hint: 'Hold the pointer down over the fire to feed it.' });

  // The terminal sizes its grid from the pane: as many cells as fit.
  const renderer = stage.own(
    cm.terminal({ width: stage.width, height: stage.height, fontSize: stage.preview ? 10 : 14 }),
  );
  const root = cm.flow().renderer(renderer);
  const node = stage.show(renderer.node());
  const { width: cols, height: rows } = renderer._props;
  const pointer = stage.pointer(node);
  const cellWidth = node.width / stage.dpi / cols;

  const fire = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));

  function randomChar(): string {
    return String.fromCharCode(32 + Math.floor(Math.random() * 95));
  }

  // Each cell takes the heat of the cell below it, or of its neighbour, minus a random decay.
  function update(): void {
    const noise = cm.noise(0, rows);
    for (let y = 0; y < rows - 1; y++) {
      for (let x = 0; x < cols; x++) {
        const decay = Math.floor(Math.random() * 3);
        const spread = Math.floor(Math.random() * 2) - 1;
        const index = Math.min(Math.max(0, x - spread), cols - 1);
        fire[y]![x] = Math.max(0, fire[y + 1]![index]! - decay);
      }
    }
    for (let x = 0; x < cols; x++) fire[rows - 1]![x] = noise(x / 10) | 0;
    // Pressing feeds a column of fresh heat under the pointer.
    if (pointer.down) {
      const cx = Math.floor(pointer.x / cellWidth);
      for (let x = cx - 3; x <= cx + 3; x++) if (x >= 0 && x < cols) fire[rows - 1]![x] = rows;
    }
  }

  function draw(): void {
    root.append(cm.clear, { fill: 'black' });
    root
      .data(fire)
      .append(cm.group, { x: 0, y: (_, i) => i })
      .data((row) => row)
      .append(cm.point, {
        x: (_, i) => i,
        y: 0,
        stroke: (heat) => (heat === 0 ? null : { ch: randomChar(), bg: interpolateCool(heat / rows) }),
      });
    root.render();
  }

  stage.loop(() => {
    update();
    draw();
  }, 15);

  return stage.dispose;
};

export default mount;
