// The title and game-over panels: a card with copy, the best, and a pulsing call-to-action pill
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import type { Screen } from '../../shared/game/view.ts';
import type { GameCtx } from './game.ts';
import { LEVELS } from './levels.ts';
import { PALETTE } from './textures.ts';

const H = 292;

export class Panel {
  private readonly scene: Phaser.Scene;
  private readonly ctx: GameCtx;
  private readonly scrim: Phaser.GameObjects.Graphics;
  private readonly card: Phaser.GameObjects.Graphics;
  private readonly title: Phaser.GameObjects.Text;
  private readonly score: Phaser.GameObjects.Text;
  private readonly lines: Phaser.GameObjects.Text;
  private readonly pill: Phaser.GameObjects.Graphics;
  private readonly cta: Phaser.GameObjects.Text;
  private readonly parts: Phaser.GameObjects.GameObject[];

  constructor(scene: Phaser.Scene, ctx: GameCtx) {
    this.scene = scene;
    this.ctx = ctx;
    // Created back to front: scrim, card, copy, then the pill and its label.
    this.scrim = scene.add.graphics().setDepth(0);
    this.card = scene.add.graphics().setDepth(1);
    this.title = label(scene, 0, 0, '', { fontSize: '34px', fontStyle: '900', color: '#ffe9a8' }).setOrigin(0.5, 0).setDepth(2);
    this.score = label(scene, 0, 0, '', { fontSize: '40px', fontStyle: '900', color: '#ffffff' }).setOrigin(0.5, 0).setDepth(2);
    this.lines = label(scene, 0, 0, '', { fontSize: '15px', fontStyle: '600', color: '#d9d3f0', align: 'center', lineSpacing: 5 }).setOrigin(0.5, 0).setDepth(2);
    this.pill = scene.add.graphics().setDepth(2);
    this.pill.fillStyle(PALETTE.brass, 1).fillRoundedRect(-100, -24, 200, 48, 24);
    this.pill.lineStyle(3, 0xffffff, 0.85).strokeRoundedRect(-100, -24, 200, 48, 24);
    this.cta = label(scene, 0, 0, '', { fontSize: '18px', fontStyle: '900', color: '#16101f' }).setOrigin(0.5).setDepth(3);
    this.parts = [this.scrim, this.card, this.title, this.score, this.lines, this.pill, this.cta];
    scene.tweens.add({ targets: [this.pill, this.cta], scale: 1.07, duration: 640, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** Lays the panel out for the current phase ('play' hides it). */
  layout(s: Screen): void {
    const { flow, status } = this.ctx;
    const on = !flow.preview && flow.phase !== 'play';
    for (const p of this.parts) (p as Phaser.GameObjects.Components.Visible & Phaser.GameObjects.GameObject).setVisible(on);
    this.scrim.clear();
    this.card.clear();
    if (!on) return;
    const over = flow.phase === 'over';
    const w = Math.min(s.width - 24, 440);
    const x = (s.width - w) / 2;
    const y = Math.max(8, (s.height - H) / 2);
    const cx = s.width / 2;
    this.scrim.fillStyle(0x0b0916, 0.42).fillRect(0, 0, s.width, s.height);
    this.card.fillStyle(PALETTE.panel, 0.95).fillRoundedRect(x, y, w, H, 18);
    this.card.lineStyle(2, PALETTE.line, 1).strokeRoundedRect(x, y, w, H, 18);
    this.card.fillStyle(PALETTE.brass, 1).fillRoundedRect(x + 18, y + 14, 44, 4, 2);
    const touch = this.scene.sys.game.device.input.touch;
    const best = flow.best;
    const bestLine = best != null ? `Best ${best.toLocaleString('en')}` : '';
    this.title.setText(over ? (status.escaped ? 'Clean getaway' : 'Caught out') : 'After Hours').setPosition(cx, y + 26);
    this.score.setVisible(over).setText(status.score.toLocaleString('en')).setPosition(cx, y + 72);
    const copy = over
      ? [`${status.cleared} of ${LEVELS.length} galleries cleared`, status.isNew ? 'A new best!' : bestLine]
      : [
          'Lift the three marked artworks, then slip out through the skylight.',
          touch ? 'Tap a floor tile to walk there. Stay out of every light.' : 'Click a tile to walk there, or use the arrows or WASD.',
          bestLine,
        ];
    this.lines.setWordWrapWidth(w - 40).setText(copy.filter(Boolean).join('\n')).setPosition(cx, y + (over ? 128 : 78));
    this.cta.setText(over ? (touch ? 'Tap to play again' : 'Click to play again') : touch ? 'Tap to play' : 'Click to play');
    this.cta.setPosition(cx, y + H - 40);
    this.pill.setPosition(cx, y + H - 40);
  }
}
