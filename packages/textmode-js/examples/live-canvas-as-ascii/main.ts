// Live canvas as ASCII: an ordinary 2D-canvas animation re-read every frame as coloured glyphs
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const RAMPS = [
  { label: 'Classic  .:-=+*#%@', value: ' .:-=+*#%@' },
  { label: 'Blocks  ░▒▓█', value: ' ░▒▓█' },
  { label: 'Binary  01', value: ' 01' },
  { label: 'Rings  .oO0', value: ' .oO0' },
];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    hint: 'Left: nothing but canvas 2D calls. textmode samples that canvas each frame and converts it to cells.',
  });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 6 : 10) }));

  // The source: a plain 2D canvas with glowing orbs, drawn by hand each frame. Any library that
  // renders to a canvas could stand in here.
  const source = document.createElement('canvas');
  source.width = 240;
  source.height = 150;
  const g = source.getContext('2d')!;
  if (!stage.preview) {
    source.style.cssText = 'width:240px;height:150px;border-radius:6px;border:1px solid var(--border)';
    stage.bar!.before(source);
  }

  function paintSource(s: number): void {
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#05060f';
    g.fillRect(0, 0, source.width, source.height);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x = source.width / 2 + Math.cos(s * (0.5 + i * 0.13) + i) * 90;
      const y = source.height / 2 + Math.sin(s * (0.7 + i * 0.11) + i * 2) * 50;
      const glow = g.createRadialGradient(x, y, 0, x, y, 46);
      glow.addColorStop(0, `hsla(${(i * 60 + s * 40) % 360}, 90%, 65%, 1)`);
      glow.addColorStop(1, 'hsla(0, 0%, 0%, 0)');
      g.fillStyle = glow;
      g.fillRect(x - 46, y - 46, 92, 92);
    }
  }

  // createTexture wraps the canvas; characters() is the brightness ramp, dark to bright, and
  // 'sampled' takes each cell's glyph colour from the canvas pixels under it.
  const texture = t.createTexture(source);
  texture.characters(RAMPS[0]!.value);
  texture.charColorMode('sampled');
  texture.cellColorMode('fixed');
  texture.cellColor(0, 0, 0);

  t.draw(() => {
    paintSource(t.secs);
    t.background(0);
    // width/height are the grid cells that fit the source with its aspect ratio kept.
    t.image(texture, texture.width, texture.height);
  });

  stage.select('Ramp', { options: RAMPS, onChange: (v) => texture.characters(v) });
  stage.toggle('Invert', { checked: false, onChange: (on) => texture.invert(on) });
  stage.toggle('Flip X', { checked: false, onChange: (on) => texture.flipX(on) });

  return stage.dispose;
};

export default mount;
