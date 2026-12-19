// The title and game-over panels: a lantern-lit card with copy, the best, and a pulsing call-to-action pill
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import type { Screen } from '../../shared/game/view.ts';
import type { GameCtx } from './game.ts';
import { PALETTE } from './textures.ts';

const H = 300;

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
    // Back to front: scrim, card, copy, then the pill and its label.
    this.scrim = scene.add.graphics().setDepth(10);
    this.card = scene.add.graphics().setDepth(11);
    this.title = label(scene, 0, 0, '', { fontSize: '34px', fontStyle: '900', color: '#ffd37a' }).setOrigin(0.5, 0).setDepth(12);
    this.score = label(scene, 0, 0, '', { fontSize: '44px', fontStyle: '900', color: '#ffffff' }).setOrigin(0.5, 0).setDepth(12);
    this.lines = label(scene, 0, 0, '', { fontSize: '15px', fontStyle: '600', color: '#cfd8f2', align: 'center', lineSpacing: 5 }).setOrigin(0.5, 0).setDepth(12);
    this.pill = scene.add.graphics().setDepth(12);
    this.pill.fillStyle(PALETTE.amber, 1).fillRoundedRect(-104, -25, 208, 50, 25);
    this.pill.lineStyle(3, 0xffffff, 0.85).strokeRoundedRect(-104, -25, 208, 50, 25);
    this.cta = label(scene, 0, 0, '', { fontSize: '19px', fontStyle: '900', color: '#10131f' }).setOrigin(0.5).setDepth(13);
    this.parts = [this.scrim, this.card, this.title, this.score, this.lines, this.pill, this.cta];
    scene.tweens.add({ targets: [this.pill, this.cta], scale: 1.07, duration: 640, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** Lays the panel out for the current phase ('play' hides it, and a card never shows one). */
  layout(s: Screen): void {
    const { flow, status } = this.ctx;
    const on = !flow.preview && flow.phase !== 'play';
    for (const p of this.parts) (p as Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Visible).setVisible(on);
    this.scrim.clear();
    this.card.clear();
    if (!on) return;
    const over = flow.phase === 'over';
    const w = Math.min(s.width - 24, 440);
    const x = (s.width - w) / 2;
    const y = Math.max(8, (s.height - H) / 2);
    const cx = s.width / 2;
    this.scrim.fillStyle(0x03040a, 0.5).fillRect(0, 0, s.width, s.height);
    this.card.fillStyle(PALETTE.panel, 0.96).fillRoundedRect(x, y, w, H, 18);
    this.card.lineStyle(2, PALETTE.line, 1).strokeRoundedRect(x, y, w, H, 18);
    this.card.fillStyle(PALETTE.amber, 1).fillRoundedRect(x + 18, y + 14, 44, 4, 2);
    const touch = this.scene.sys.game.device.input.touch;
    const bestLine = flow.best != null ? `Best ${flow.best.toLocaleString('en')}` : '';
    this.title.setText(over ? status.ending : 'Lantern Caves').setPosition(cx, y + 26);
    this.score.setVisible(over).setText(status.score.toLocaleString('en')).setPosition(cx, y + 74);
    const copy = over
      ? [`${status.crystals} of ${status.total} crystals in cave ${status.cave + 1}`, status.isNew ? 'A new best!' : bestLine]
      : [
          'Gather twelve crystals, then ride the lift down. Your oil is your light: refill it at the lamps, and mind the bats.',
          touch ? 'Left thumb walks, the button on the right jumps.' : 'Arrows or WASD to walk, Space to jump.',
          bestLine,
        ];
    this.lines.setWordWrapWidth(w - 40).setText(copy.filter(Boolean).join('\n')).setPosition(cx, y + (over ? 134 : 80));
    this.cta.setText(over ? (touch ? 'Tap to play again' : 'Click to play again') : touch ? 'Tap to play' : 'Click to play');
    this.cta.setPosition(cx, y + H - 42);
    this.pill.setPosition(cx, y + H - 42);
  }
}
