// Key events: keyPressed, keyTyped and keyReleased payloads, plus lastKey and modifierState
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Type something, with or without Shift, Ctrl and Alt (the page must be focused).' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14) }));
  const log: string[] = [];
  const add = (line: string): void => {
    log.unshift(line);
    log.length = Math.min(log.length, 8);
  };

  // keyPressed fires once per key going down, keyTyped only for printable characters.
  t.keyPressed((d) => add(`pressed  ${JSON.stringify(d.key)} shift=${d.shiftKey}${stage.preview ? '' : ` keyCode=${d.keyCode}`}`));
  t.keyTyped((d) => add(`typed    ${JSON.stringify(d.key)}`));
  t.keyReleased((d) => add(`released ${JSON.stringify(d.key)}`));

  // Cards: dispatch real keyboard events on window, which is where textmode listens.
  if (stage.preview) {
    const seq = [['a', false], ['B', true], ['c', false], ['Enter', false]] as const;
    let i = 0;
    stage.every(800, () => {
      const [key, shiftKey] = seq[i++ % seq.length]!;
      const init = { key, shiftKey, bubbles: true };
      window.dispatchEvent(new KeyboardEvent('keydown', init));
      stage.after(250, () => window.dispatchEvent(new KeyboardEvent('keyup', init)));
    });
  }

  t.draw(() => {
    t.background(6, 10, 16);
    const { cols, rows } = t.grid!;
    t.printAlign('left', 'top');
    t.charColor(130, 230, 180);
    log.forEach((line, i) => t.print(line, Math.round(-cols * 0.45), Math.round(-rows * 0.45) + i * 2));

    const m = t.modifierState;
    t.printAlign('left', 'bottom');
    t.charColor(255, 200, 120);
    t.print(`last ${t.lastKeyPressed ?? '-'} / ${t.lastKeyReleased ?? '-'}`, Math.round(-cols * 0.45), Math.round(rows * 0.45) - 1);
    t.print(`ctrl ${+m.ctrl} shift ${+m.shift} alt ${+m.alt} meta ${+m.meta}`, Math.round(-cols * 0.45), Math.round(rows * 0.45));
  });

  return stage.dispose;
};

export default mount;
