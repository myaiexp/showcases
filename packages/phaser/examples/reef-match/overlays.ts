// The title panel (attract) and the over panel, drawn in the HUD in CSS pixels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import type { Rect, Screen } from '../../shared/game/view.ts';
import { INK, type RunResult } from './consts.ts';

const card = (scene: Phaser.Scene, x: number, y: number, w: number, h: number): Phaser.GameObjects.Graphics => {
  const g = scene.add.graphics().setDepth(21);
  g.fillStyle(0x000000, 0.28).fillRoundedRect(x + 4, y + 8, w, h, 22);
  g.fillStyle(INK, 0.94).fillRoundedRect(x, y, w, h, 22);
  g.lineStyle(3, 0xd1ad72, 1).strokeRoundedRect(x, y, w, h, 22);
  return g;
};

/** One panel at a time: a card with a title, lines of copy and a pulsing call to action. */
export class Overlay {
  private scene: Phaser.Scene;
  private dim: Phaser.GameObjects.Rectangle;
  private frame: Phaser.GameObjects.Graphics | null = null;
  private texts: Phaser.GameObjects.GameObject[] = [];
  private cta: Phaser.GameObjects.Container | null = null;
  visible = false;
  shownAt = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.dim = scene.add.rectangle(0, 0, 10, 10, 0x031a24, 0.62).setOrigin(0).setDepth(20).setVisible(false);
  }

  hide(): void {
    this.visible = false;
    this.dim.setVisible(false);
    this.frame?.destroy();
    this.frame = null;
    if (this.cta) this.scene.tweens.killTweensOf(this.cta);
    for (const t of this.texts.splice(0)) t.destroy();
    this.cta = null;
  }

  show(_s: Screen, area: Rect, title: string, lines: string[], cta: string, big?: string): void {
    this.hide();
    this.visible = true;
    this.shownAt = this.scene.time.now;
    this.dim.setPosition(area.x, area.y).setSize(area.width, area.height).setVisible(true);
    const w = Math.min(area.width - 24, 420);
    const x = area.x + (area.width - w) / 2;
    const bodySize = w < 330 ? 14 : 16;
    const body = lines.map((l) =>
      label(this.scene, 0, 0, l, { fontSize: `${bodySize}px`, fontStyle: '500', color: '#bfe3ee', align: 'center', wordWrap: { width: w - 40 } }).setOrigin(0.5, 0).setDepth(22),
    );
    const bigText = big ? label(this.scene, 0, 0, big, { fontSize: '40px', fontStyle: '900', color: '#ffe27a' }).setOrigin(0.5, 0).setDepth(22) : null;
    const titleText = label(this.scene, 0, 0, title, { fontSize: w < 330 ? '40px' : '52px', fontStyle: '900', color: '#ffffff' }).setOrigin(0.5, 0).setDepth(22);
    const ctaText = label(this.scene, 0, 0, cta, { fontSize: '20px', fontStyle: '900', color: '#06222f' }).setOrigin(0.5);
    const bw = ctaText.width + 56;
    const bh = ctaText.height + 18;
    const btn = this.scene.add.container(0, 0, [
      this.scene.add.graphics().fillStyle(0x8a6a35, 1).fillRoundedRect(-bw / 2, -bh / 2 + 3, bw, bh, bh / 2).fillStyle(0xf0d08a, 1).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2),
      ctaText,
    ]).setDepth(22);
    let h = 22 + titleText.height + 10 + (bigText ? bigText.height + 8 : 0) + body.reduce((a, t) => a + t.height + 8, 0) + 8 + bh + 22;
    h = Math.min(h, area.height - 12);
    const y = area.y + (area.height - h) / 2;
    this.frame = card(this.scene, x, y, w, h);
    const cx = x + w / 2;
    let cy = y + 20;
    titleText.setPosition(cx, cy);
    cy += titleText.height + 10;
    if (bigText) {
      bigText.setPosition(cx, cy);
      cy += bigText.height + 8;
    }
    for (const t of body) {
      t.setPosition(cx, cy);
      cy += t.height + 8;
    }
    btn.setPosition(cx, y + h - 22 - bh / 2);
    this.texts = [titleText, ...(bigText ? [bigText] : []), ...body, btn];
    this.cta = btn;
    this.scene.tweens.add({ targets: btn, scale: 1.07, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}

export const num = (n: number): string => n.toLocaleString('en-US');

export function overLines(r: RunResult): { lines: string[]; big: string } {
  const best = r.isNew ? 'New best!' : r.best != null ? `Best ${num(r.best)}` : '';
  return { big: num(r.score), lines: [`You reached level ${r.level}.`, ...(best ? [best] : [])] };
}
