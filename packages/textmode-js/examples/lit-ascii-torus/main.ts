// Lit ASCII torus: a torus and a sphere in 3D, shaded by two coloured point lights, in character cells
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Every cell is one glyph: the lights only change its colours.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 10) }));

  t.draw(() => {
    t.background(6, 8, 18);
    // Sizes are in cells, so the scene is scaled from the grid: the same code fills a card or a page.
    const r = t.grid!.rows * 0.27;

    // Lighting resets every frame, so it is set inside draw(). Two orbiting point lights,
    // one warm and one cold, plus a little ambient so the dark side stays readable.
    const a = t.secs * 0.8;
    t.ambientLight(30, 30, 45);
    t.pointLight(255, 170, 80, Math.cos(a) * 40, -20, Math.sin(a) * 40 + 20);
    t.pointLight(80, 170, 255, -Math.cos(a) * 40, 20, -Math.sin(a) * 40 + 20);
    t.lightFalloff(1, 0.01, 0);

    // The torus: '#' glyphs, white glyph colour, a dim blue cell colour. Light tints both.
    t.push();
    t.rotateX(t.frameCount * 0.9);
    t.rotateY(t.frameCount * 0.6);
    t.char('#');
    t.charColor(255);
    t.cellColor(20, 30, 60);
    t.torus(r, r * 0.38);
    t.pop();

    // A small sphere through the hole, in a different glyph, orbiting the other way.
    t.push();
    t.rotateY(-t.frameCount * 1.5);
    t.translate(r * 1.6, 0, 0);
    t.char('@');
    t.charColor(255, 240, 220);
    t.cellColor(40, 10, 30);
    t.sphere(r * 0.3);
    t.pop();
  });

  return stage.dispose;
};

export default mount;
