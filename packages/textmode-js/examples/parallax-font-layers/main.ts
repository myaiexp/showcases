// Parallax font layers: three layers at three font sizes scroll at three speeds and blend into one night scene
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Far hills use big cells, the city medium cells, the rain tiny cells: each layer has its own grid.',
  });
  const small = stage.preview ? 0.5 : 1;
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(24 * small) }));

  // The base layer: big cells, a sky gradient and slow far hills.
  t.draw(() => {
    t.background(6, 8, 24);
    const { cols, rows } = t.grid!;
    for (let x = -Math.ceil(cols / 2); x <= cols / 2; x++) {
      const h = Math.floor((Math.sin((x + t.secs * 0.6) * 0.35) * 0.5 + 0.5) * rows * 0.3);
      for (let y = 0; y <= h; y++) {
        // A space with a cell colour fills the whole cell; the ridge gets a '^' glyph.
        t.char(y === h ? '^' : ' ');
        t.charColor(90, 100, 160);
        t.cellColor(24, 28, 64);
        t.push();
        t.translate(x, Math.floor(rows / 2) - y);
        t.point();
        t.pop();
      }
    }
  });

  // A middle layer with half-size cells: a city skyline moving faster, with lit windows.
  const city = t.layers.add({ fontSize: stage.fontSize(12 * small) });
  city.draw(() => {
    t.clear();
    const { cols, rows } = t.grid!;
    const shift = Math.floor(t.secs * 4);
    for (let x = -Math.ceil(cols / 2); x <= cols / 2; x++) {
      const column = x + shift;
      // A building is 5 columns wide; its height comes from a hash of its index.
      const building = Math.floor(column / 5);
      // Every fifth column is a gap between buildings.
      if (((column % 5) + 5) % 5 === 4) continue;
      const h = 3 + (((building * 7919) % 11) + 11) % 11 + ((building % 3) + 3) % 3 * 2;
      for (let y = 0; y < h; y++) {
        // A scrambled hash of (column, floor) decides which windows are lit.
        const lit = ((Math.imul(column, 73856093) ^ Math.imul(y, 19349663)) >>> 0) % 5 === 0;
        t.char(' ');
        t.cellColor(lit ? '#ffd56b' : '#1c2340');
        t.push();
        t.translate(x, Math.floor(rows / 2) - y);
        t.point();
        t.pop();
      }
    }
  });

  // The top layer: tiny cells of slanted rain, blended additively so it brightens what it crosses.
  const rain = t.layers.add({ fontSize: stage.fontSize(8 * small), blendMode: t.BLEND_ADDITIVE, opacity: 0.8 });
  rain.draw(() => {
    t.clear();
    const { cols, rows } = t.grid!;
    t.char('/');
    t.charColor(70, 110, 170);
    for (let i = 0; i < cols * 1.5; i++) {
      const x = ((i * 37) % cols) - cols / 2;
      const y = (((i * 53 + t.frameCount * (1 + (i % 3))) % rows) + rows) % rows - rows / 2;
      t.push();
      t.translate(Math.floor(x - y * 0.3), Math.floor(y));
      t.point();
      t.pop();
    }
  });

  stage.toggle('Rain layer', { checked: true, onChange: (on) => (on ? rain.show() : rain.hide()) });
  stage.toggle('City layer', { checked: true, onChange: (on) => (on ? city.show() : city.hide()) });
  stage.slider('Rain opacity', { min: 0, max: 1, step: 0.05, value: 0.8, onInput: (v) => rain.opacity(v) });

  return stage.dispose;
};

export default mount;
