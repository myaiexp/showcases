// Pointer lock: requestPointerLock() gives unbounded relative movement through movedX and movedY
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the canvas to lock the pointer, move freely, press Esc to release.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  // The scripted card mouse never locks, but movedX/movedY still report its motion.
  stage.ghost(t);
  let x = 0;
  let y = 0;

  // The lock must be requested from a user gesture, so a click is the trigger.
  t.mouseClicked(() => {
    if (!t.requestPointerLock()) stage.say('pointer lock was refused');
  });
  // The lock belongs to the document, not the sketch: let go of it on cleanup.
  stage.onDispose(() => t.exitPointerLock());
  stage.button('exitPointerLock()', { onClick: () => t.exitPointerLock() });

  t.draw(() => {
    t.background(6, 6, 14);
    const { cols, rows } = t.grid!;
    // movedX and movedY are the change since the last frame, in CSS pixels, and a cell is measured in
    // device pixels: scale by the density, then divide by the cell size.
    const density = stage.size.pixelDensity;
    x = Math.max(-cols / 2, Math.min(cols / 2 - 1, x + (Number.isFinite(t.movedX) ? (t.movedX * density) / t.grid!.cellWidth : 0)));
    y = Math.max(-rows / 2, Math.min(rows / 2 - 1, y + (Number.isFinite(t.movedY) ? (t.movedY * density) / t.grid!.cellHeight : 0)));
    t.char('+');
    t.charColor(120, 255, 190);
    t.push();
    t.translate(Math.round(x), Math.round(y));
    t.point();
    t.pop();
    stage.say(`moved ${t.movedX}, ${t.movedY}   reticle ${Math.round(x)}, ${Math.round(y)}`);
  });

  return stage.dispose;
};

export default mount;
