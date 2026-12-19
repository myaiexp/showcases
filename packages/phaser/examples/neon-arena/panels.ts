// A centred panel of stacked text rows over a rounded backdrop, laid out in CSS pixels
import type * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import type { Screen } from '../../shared/game/view.ts';
import { COLOR } from './types.ts';

export interface Row {
  text: string;
  style: Phaser.Types.GameObjects.Text.TextStyle;
  /** Space after this row, px. */
  gap?: number;
}

export class Panel {
  readonly box: Phaser.GameObjects.Container;
  readonly rows: Phaser.GameObjects.Text[] = [];
  private readonly gaps: number[] = [];
  private readonly bg: Phaser.GameObjects.Graphics;
  private readonly accent: number;

  constructor(scene: Phaser.Scene, rows: Row[], accent: number) {
    this.accent = accent;
    this.bg = scene.add.graphics();
    this.box = scene.add.container(0, 0, [this.bg]);
    for (const r of rows) {
      const t = label(scene, 0, 0, r.text, { align: 'center', ...r.style }).setOrigin(0.5, 0);
      this.rows.push(t);
      this.gaps.push(r.gap ?? 8);
      this.box.add(t);
    }
  }

  set(i: number, text: string): void {
    this.rows[i]!.setText(text);
  }

  show(on: boolean): void {
    this.box.setVisible(on);
  }

  layout(s: Screen): void {
    const w = Math.min(380, s.width - 28);
    let y = 20;
    this.rows.forEach((t, i) => {
      t.setWordWrapWidth(w - 40);
      const empty = t.text === '';
      t.setVisible(!empty).setPosition(0, y);
      if (!empty) y += t.height + this.gaps[i]!;
    });
    const h = y + 12;
    this.bg.clear();
    this.bg.fillStyle(COLOR.ink, 0.78).fillRoundedRect(-w / 2, 0, w, h, 18);
    this.bg.lineStyle(2, this.accent, 0.55).strokeRoundedRect(-w / 2, 0, w, h, 18);
    this.box.setPosition(s.width / 2, Math.max(8, (s.height - h) / 2));
  }
}
