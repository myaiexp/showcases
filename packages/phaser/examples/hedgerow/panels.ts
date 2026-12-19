// Hedgerow's title and game-over panels, drawn over the garden in CSS px
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import type { Screen } from '../../shared/game/view.ts';
import { PAL, type HudState } from './consts.ts';

export class Panels {
  shownAt = 0;
  visible = false;
  private scene: Phaser.Scene;
  private bg: Phaser.GameObjects.Graphics;
  private title: Phaser.GameObjects.Text;
  private body: Phaser.GameObjects.Text;
  private stat: Phaser.GameObjects.Text;
  private cta: Phaser.GameObjects.Container;
  private ctaBg: Phaser.GameObjects.Graphics;
  private ctaText: Phaser.GameObjects.Text;
  private touch: boolean;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.touch = scene.sys.game.device.input.touch;
    // The backdrop first, so every text made after it draws on top.
    this.bg = scene.add.graphics().setDepth(10);
    const c = { align: 'center', color: PAL.cream };
    this.title = label(scene, 0, 0, '', { ...c, fontSize: '36px', fontStyle: '900' }).setOrigin(0.5, 0).setDepth(11);
    this.body = label(scene, 0, 0, '', { ...c, fontSize: '15px', fontStyle: '600', lineSpacing: 5 }).setOrigin(0.5, 0).setDepth(11);
    this.stat = label(scene, 0, 0, '', { ...c, fontSize: '18px', fontStyle: '900', color: PAL.gold }).setOrigin(0.5, 0).setDepth(11);
    this.ctaBg = scene.add.graphics();
    this.ctaText = label(scene, 0, 0, '', { fontSize: '20px', fontStyle: '900', color: PAL.ink }).setOrigin(0.5);
    this.cta = scene.add.container(0, 0, [this.ctaBg, this.ctaText]).setDepth(12);
    scene.tweens.add({ targets: this.cta, scale: 1.07, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.hide();
  }

  hide(): void {
    this.visible = false;
    this.bg.clear();
    for (const t of [this.title, this.body, this.stat, this.cta]) t.setVisible(false);
  }

  private lay(s: Screen, top: number, area: number, lines: [Phaser.GameObjects.Text, number][], go: string): void {
    const pw = Math.min(420, s.width - 20);
    for (const [t] of lines) t.setWordWrapWidth(pw - 36);
    this.ctaText.setText(go);
    const bw = this.ctaText.width + 48;
    const h = lines.reduce((n, [t, gap]) => n + t.height + gap, 0) + 52 + 32;
    const y0 = top + Math.max(6, (area - h) / 2);
    this.bg.clear().fillStyle(PAL.panel, 0.9).fillRoundedRect((s.width - pw) / 2, y0, pw, h, 18);
    this.bg.lineStyle(2, 0x6f9a52, 1).strokeRoundedRect((s.width - pw) / 2, y0, pw, h, 18);
    let y = y0 + 16;
    for (const [t, gap] of lines) {
      t.setPosition(s.width / 2, y).setVisible(true);
      y += t.height + gap;
    }
    this.ctaBg.clear().fillStyle(0xffd166, 1).fillRoundedRect(-bw / 2, -24, bw, 48, 24);
    this.cta.setPosition(s.width / 2, y + 26).setVisible(true);
    this.visible = true;
    this.shownAt = this.scene.time.now;
  }

  attract(s: Screen, top: number, best: number | null): void {
    const go = this.touch ? 'Tap' : 'Click';
    this.title.setText('Hedgerow').setFontSize(s.width < 360 ? 30 : 38);
    this.body.setText(
      `Beetles are marching on the vegetable patch. Plant defenders beside their path and hold the line.\n${
        this.touch ? 'Drag a plant from the tray onto a plot. Tap a plant to upgrade or sell.' : 'Drag a plant from the tray onto a plot. Click a plant to upgrade or sell.'
      }`,
    );
    this.stat.setText(best != null ? `Best ${best}` : '');
    this.hide();
    this.lay(s, top, s.height - top, [[this.title, 8], [this.body, best != null ? 12 : 0], [this.stat, best != null ? 14 : 0]], `${go} to play`);
    this.stat.setVisible(best != null);
  }

  over(s: Screen, top: number, r: NonNullable<HudState['result']>): void {
    const go = this.touch ? 'Tap' : 'Click';
    this.title.setText('The patch is eaten').setFontSize(s.width < 360 ? 24 : 30);
    this.body.setText(`${r.waves} ${r.waves === 1 ? 'wave' : 'waves'} cleared\nScore ${r.score}`);
    this.stat.setText(r.isNew ? 'New best!' : r.best != null ? `Best ${r.best}` : '');
    this.hide();
    this.lay(s, top, s.height - top, [[this.title, 10], [this.body, 10], [this.stat, 14]], `${go} to play again`);
  }
}
