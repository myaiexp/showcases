// The level select sheet: ten tiles with solved marks and best moves
import * as Phaser from 'phaser';
import type { Screen } from '../../shared/game/view.ts';
import { label } from '../../shared/game/text.ts';
import type { GameCtx } from './game.ts';
import { LEVELS } from './levels.ts';
import { PALETTE } from './textures.ts';
import { pixel } from './ui.ts';

interface Tile {
  zone: Phaser.GameObjects.Zone;
  num: Phaser.GameObjects.BitmapText;
  note: Phaser.GameObjects.Text;
}

export class LevelSelect {
  private readonly dim: Phaser.GameObjects.Rectangle;
  private readonly sheet: Phaser.GameObjects.Graphics;
  private readonly title: Phaser.GameObjects.BitmapText;
  private readonly tiles: Tile[] = [];
  private readonly ctx: GameCtx;
  private open = false;
  private size: Screen = { width: 0, height: 0, res: 1 };

  constructor(scene: Phaser.Scene, ctx: GameCtx, onPick: (level: number) => void, onClose: () => void) {
    this.ctx = ctx;
    this.dim = scene.add.rectangle(0, 0, 10, 10, 0x050d0b, 0.72).setOrigin(0).setInteractive();
    this.dim.on('pointerup', onClose);
    this.sheet = scene.add.graphics();
    this.title = pixel(scene, 'LEVELS', 3, PALETTE.gold).setOrigin(0.5, 0);
    LEVELS.forEach((_l, i) => {
      const zone = scene.add.zone(0, 0, 64, 64).setOrigin(0).setInteractive();
      zone.on('pointerup', () => onPick(i));
      const num = pixel(scene, String(i + 1), 3, 0xeaf4e6).setOrigin(0.5, 0);
      const note = label(scene, 0, 0, '', { fontSize: '12px', fontStyle: '700', color: '#9fc9b8' }).setOrigin(0.5, 0);
      this.tiles.push({ zone, num, note });
    });
    this.show(false);
  }

  get isOpen(): boolean {
    return this.open;
  }

  show(on: boolean): void {
    this.open = on;
    this.dim.setVisible(on);
    this.sheet.setVisible(on);
    this.title.setVisible(on);
    if (this.dim.input) this.dim.input.enabled = on;
    for (const t of this.tiles) {
      t.zone.setVisible(on);
      if (t.zone.input) t.zone.input.enabled = on;
      t.num.setVisible(on);
      t.note.setVisible(on);
    }
    if (on) this.layout(this.size);
  }

  /** Re-reads the round's results and places the tiles: 5 across when wide, 2 across when narrow. */
  layout(s: Screen): void {
    this.size = s;
    if (!this.open) return;
    const cols = s.width >= 460 ? 5 : 2;
    const rows = Math.ceil(LEVELS.length / cols);
    const cell = 64;
    const gap = 12;
    const w = cols * cell + (cols - 1) * gap;
    const h = rows * (cell + gap) - gap;
    const x0 = Math.round((s.width - w) / 2);
    const y0 = Math.round((s.height - h) / 2 + 10);
    this.dim.setSize(s.width, s.height);
    this.title.setPosition(s.width / 2, y0 - 46);
    this.sheet.clear();
    this.sheet.fillStyle(PALETTE.panel, 0.96).fillRoundedRect(x0 - 18, y0 - 62, w + 36, h + 80, 16);
    this.sheet.lineStyle(2, PALETTE.line, 1).strokeRoundedRect(x0 - 18, y0 - 62, w + 36, h + 80, 16);
    const { best, level } = this.ctx.status;
    this.tiles.forEach((t, i) => {
      const x = x0 + (i % cols) * (cell + gap);
      const y = y0 + Math.floor(i / cols) * (cell + gap);
      const done = best[i] != null;
      this.sheet.fillStyle(done ? 0x24533f : 0x193029, 1).fillRoundedRect(x, y, cell, cell, 10);
      this.sheet.lineStyle(i === level ? 3 : 1.5, i === level ? PALETTE.gold : 0x3f7a66, 1).strokeRoundedRect(x, y, cell, cell, 10);
      t.zone.setPosition(x, y).setSize(cell, cell);
      t.num.setPosition(x + cell / 2, y + 12).setTint(done ? PALETTE.leaf : 0xeaf4e6);
      t.note.setPosition(x + cell / 2, y + 42).setText(done ? `${best[i]} moves` : `par ${LEVELS[i]!.par}`);
    });
  }
}
