// Gravel Rally HUD digits: one glyph per cell so figures never jitter
import type * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';

export class Digits {
  private cells: Phaser.GameObjects.Text[] = [];
  private shown = '';
  private w: number;
  private x = 0;
  private y = 0;
  private align = 0;

  constructor(scene: Phaser.Scene, size: number, style: Phaser.Types.GameObjects.Text.TextStyle) {
    const full = { fontSize: `${size}px`, fontStyle: '900', ...style };
    const probe = label(scene, 0, 0, '8', full);
    this.w = probe.width;
    probe.destroy();
    for (let i = 0; i < 7; i++) this.cells.push(label(scene, 0, 0, '', full).setOrigin(0.5, 0));
  }

  /** Cells of "m:ss.cc": digits take a full cell, the colon and the point half of one. */
  private widths(text: string): number[] {
    return [...text].map((ch) => (ch === ':' || ch === '.' ? this.w * 0.5 : this.w));
  }

  set(text: string): void {
    if (text === this.shown) return;
    this.shown = text;
    this.place();
  }

  /** Top left (align 0) or top right (align 1) of the figures at (x, y). */
  move(x: number, y: number, align = 0): void {
    this.x = x;
    this.y = y;
    this.align = align;
    this.place();
  }

  get width(): number {
    return this.widths(this.shown).reduce((a, b) => a + b, 0);
  }

  get height(): number {
    return this.cells[0]!.height;
  }

  setVisible(v: boolean): void {
    for (const c of this.cells) c.setVisible(v);
  }

  setColor(color: string): void {
    for (const c of this.cells) c.setColor(color);
  }

  private place(): void {
    const ws = this.widths(this.shown);
    let x = this.x - this.align * ws.reduce((a, b) => a + b, 0);
    this.cells.forEach((cell, i) => {
      const ch = this.shown[i];
      cell.setText(ch ?? '');
      if (ch !== undefined) {
        cell.setPosition(x + ws[i]! / 2, this.y);
        x += ws[i]!;
      }
    });
  }
}
