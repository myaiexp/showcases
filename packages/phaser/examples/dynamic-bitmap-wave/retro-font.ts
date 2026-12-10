// Draws a 16 x 16 character grid onto a canvas texture and registers it as a bitmap font
import * as Phaser from 'phaser';

export function makeRetroFont(scene: Phaser.Scene, key: string): void {
  const chars = Phaser.GameObjects.RetroFont.TEXT_SET1;
  const cell = 16;
  const perRow = 16;
  const rows = Math.ceil(chars.length / perRow);
  const tex = scene.textures.createCanvas(`${key}-image`, cell * perRow, cell * rows)!;
  const c = tex.getContext();
  c.fillStyle = '#ffffff';
  c.font = 'bold 14px monospace';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  [...chars].forEach((ch, i) => c.fillText(ch, (i % perRow) * cell + cell / 2, Math.floor(i / perRow) * cell + cell / 2 + 1));
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);

  // Parse reads the grid layout and returns the whole cache entry: { data, texture, frame }.
  const entry = Phaser.GameObjects.RetroFont.Parse(scene, {
    image: `${key}-image`,
    width: cell,
    height: cell,
    chars,
    charsPerRow: perRow,
    'offset.x': 0,
    'offset.y': 0,
    'spacing.x': 0,
    'spacing.y': 0,
    lineSpacing: 0,
  });
  scene.cache.bitmapFont.add(key, entry);
}
