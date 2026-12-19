// A centred text panel with a pulsing pill button, laid out in CSS pixels
import * as Phaser from 'phaser';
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
  private readonly pill: Phaser.GameObjects.Graphics;
  private readonly pillText: Phaser.GameObjects.Text;
  private readonly button: Phaser.GameObjects.Container;
  private readonly accent: number;

  constructor(scene: Phaser.Scene, rows: Row[], button: string, accent: number) {
    this.accent = accent;
    // Backdrop first, then the text, so the card never covers its own copy.
    this.bg = scene.add.graphics();
    this.pill = scene.add.graphics();
    this.pillText = label(scene, 0, 0, button, { fontSize: '20px', fontStyle: '800', color: '#070614' }).setOrigin(0.5);
    this.button = scene.add.container(0, 0, [this.pill, this.pillText]);
    this.box = scene.add.container(0, 0, [this.bg]);
    for (const r of rows) {
      const t = label(scene, 0, 0, r.text, { align: 'center', ...r.style }).setOrigin(0.5, 0);
      this.rows.push(t);
      this.gaps.push(r.gap ?? 8);
      this.box.add(t);
    }
    this.box.add(this.button);
    scene.tweens.add({ targets: this.button, scale: 1.07, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  set(i: number, text: string): void {
    this.rows[i]!.setText(text);
  }

  show(on: boolean): void {
    this.box.setVisible(on);
  }

  layout(s: Screen): void {
    const w = Math.min(380, s.width - 24);
    let y = 20;
    this.rows.forEach((t, i) => {
      t.setWordWrapWidth(w - 36);
      const empty = t.text === '';
      t.setVisible(!empty).setPosition(0, y);
      if (!empty) y += t.height + this.gaps[i]!;
    });
    const bw = this.pillText.width + 48;
    const bh = 46;
    this.pill.clear().fillStyle(COLOR.ice, 1).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
    this.button.setPosition(0, y + bh / 2 + 2);
    const h = y + bh + 22;
    this.bg.clear();
    this.bg.fillStyle(COLOR.ink, 0.8).fillRoundedRect(-w / 2, 0, w, h, 20);
    this.bg.lineStyle(2, this.accent, 0.5).strokeRoundedRect(-w / 2, 0, w, h, 20);
    this.box.setPosition(s.width / 2, Math.max(8, (s.height - h) / 2));
  }
}
