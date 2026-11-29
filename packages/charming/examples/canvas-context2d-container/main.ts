// context2d({ container }): the canvas is appended for you, here a new one every moment
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const tile = stage.preview ? 58 : 96;
  const cols = Math.floor(stage.width / (tile + 6));
  const rows = Math.floor(stage.height / (tile + 6));
  const wall = document.createElement('div');
  wall.style.cssText = `width:${stage.width}px;height:${stage.height}px;display:flex;flex-wrap:wrap;gap:6px;align-content:center;justify-content:center`;
  stage.show(wall);

  let count = 0;
  const stamp = (): void => {
    if (count >= cols * rows) {
      wall.replaceChildren();
      count = 0;
    }
    // The canvas lands in `wall` without an explicit append.
    const context = cm.context2d({ width: tile, height: tile, container: wall, dpr: stage.dpi });
    const hue = Math.floor(Math.random() * 360);
    context.fillStyle = `hsl(${hue}, 40%, 14%)`;
    context.fillRect(0, 0, tile, tile);
    context.strokeStyle = `hsl(${hue}, 85%, 65%)`;
    context.lineWidth = 2;
    for (let k = 1; k <= 4; k++) cm.strokeCircle(context, tile / 2, tile / 2, (k * tile) / 10 + Math.random() * 3);
    count++;
    stage.say(`${count} canvas${count > 1 ? 'es' : ''} in the container`);
  };
  stamp();
  stage.every(stage.preview ? 450 : 600, stamp);

  return stage.dispose;
};

export default mount;
