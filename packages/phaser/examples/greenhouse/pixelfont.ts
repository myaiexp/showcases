// A 5x7 pixel font drawn into a canvas texture and parsed with RetroFont
import * as Phaser from 'phaser';
import { CHARS, rowsOf } from './glyphs.ts';

export const FONT_KEY = 'gh-pixel';
const CELL_W = 6;
const CELL_H = 8;
const PER_ROW = 16;

/** Draws the glyph sheet and registers it as a bitmap font; safe to call again. */
export function registerPixelFont(scene: Phaser.Scene): void {
  if (scene.cache.bitmapFont.exists(FONT_KEY)) return;
  const rows = Math.ceil(CHARS.length / PER_ROW);
  const canvas = document.createElement('canvas');
  canvas.width = PER_ROW * CELL_W;
  canvas.height = rows * CELL_H;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#ffffff';
  [...CHARS].forEach((ch, i) => {
    const ox = (i % PER_ROW) * CELL_W;
    const oy = Math.floor(i / PER_ROW) * CELL_H;
    rowsOf(ch).forEach((bits, r) => {
      for (let b = 0; b < 5; b++) if (bits & (1 << (4 - b))) c.fillRect(ox + b, oy + r, 1, 1);
    });
  });
  const tex = scene.textures.addCanvas(`${FONT_KEY}-sheet`, canvas);
  tex?.setFilter(Phaser.Textures.FilterMode.NEAREST);
  const entry = Phaser.GameObjects.RetroFont.Parse(scene, {
    image: `${FONT_KEY}-sheet`,
    width: CELL_W,
    height: CELL_H,
    chars: CHARS,
    charsPerRow: PER_ROW,
    'offset.x': 0,
    'offset.y': 0,
    'spacing.x': 0,
    'spacing.y': 0,
    lineSpacing: 0,
  });
  scene.cache.bitmapFont.add(FONT_KEY, entry);
}
