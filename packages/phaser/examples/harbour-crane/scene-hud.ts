// Harbour Crane HUD: score, combo, wind gauge, title and round-over panels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { REG, type GameCtx } from './ctx.ts';

const INK = 0x0f1722;
const GOLD = '#ffd86b';

export class Hud extends Phaser.Scene {
  private ctx: GameCtx;
  private score!: Phaser.GameObjects.Text;
  private combo!: Phaser.GameObjects.Text;
  private best!: Phaser.GameObjects.Text;
  private windTag!: Phaser.GameObjects.Text;
  private gauge!: Phaser.GameObjects.Graphics;
  private panel!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private body!: Phaser.GameObjects.Text;
  private result!: Phaser.GameObjects.Text;
  private cta!: Phaser.GameObjects.Text;
  private screen: Screen = { width: 0, height: 0, res: 1 };
  private shown = '';
  private overAt = 0;
  private lastScore = -1;
  private touch = false;

  constructor(ctx: GameCtx) {
    super('hud');
    this.ctx = ctx;
  }

  create(): void {
    hudCamera(this);
    const big = this.ctx.stage.preview ? 30 : 44;
    this.touch = this.sys.game.device.input.touch;
    this.score = label(this, 0, 0, '0', { fontSize: `${big}px`, fontStyle: '900', stroke: '#0f1722', strokeThickness: 5 }).setOrigin(0, 0);
    this.combo = label(this, 0, 0, '', { fontSize: '15px', fontStyle: '800', color: GOLD, stroke: '#0f1722', strokeThickness: 4 }).setOrigin(0, 0);
    this.best = label(this, 0, 0, '', { fontSize: '14px', fontStyle: '700', color: '#e8eef6', stroke: '#0f1722', strokeThickness: 4 });
    this.windTag = label(this, 0, 0, 'WIND', { fontSize: '12px', fontStyle: '800', color: '#e8eef6', stroke: '#0f1722', strokeThickness: 4 }).setOrigin(1, 0);
    this.gauge = this.add.graphics();
    this.panel = this.add.graphics();
    const t = { align: 'center', color: '#e8eef6' };
    this.title = label(this, 0, 0, '', { ...t, fontSize: '34px', fontStyle: '900', color: '#ffffff' }).setOrigin(0.5, 0);
    this.body = label(this, 0, 0, '', { ...t, fontSize: '15px', fontStyle: '500', lineSpacing: 4 }).setOrigin(0.5, 0);
    this.result = label(this, 0, 0, '', { ...t, fontSize: '16px', fontStyle: '800', color: GOLD }).setOrigin(0.5, 0);
    this.cta = label(this, 0, 0, '', { ...t, fontSize: '19px', fontStyle: '900', color: '#0f1722' }).setOrigin(0.5, 0);
    this.tweens.add({ targets: this.cta, scale: 1.07, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.tap());
    onResize(this, (s) => {
      this.screen = s;
      this.shown = '';
      this.layout();
    });
  }

  private tap(): void {
    const f = this.ctx.flow;
    if (f.phase === 'attract' || (f.phase === 'over' && this.time.now - this.overAt > 700)) f.play();
  }

  private layout(): void {
    const { width: w } = this.screen;
    const preview = this.ctx.stage.preview;
    // Top left: the crane works along the top centre and never reaches this corner.
    this.score.setPosition(14, preview ? 8 : 12);
    this.combo.setPosition(14, preview ? 42 : 62);
    this.best.setPosition(14, 86).setVisible(!preview);
    this.windTag.setPosition(w - 14, 14);
  }

  /** Lays the centred panel out around its texts; the panel is as tall as they need. */
  private showPanel(kind: 'attract' | 'over'): void {
    const { width: w, height: h } = this.screen;
    const f = this.ctx.flow;
    const r = this.registry.get(REG.result) as { best: number | null; isNew: boolean } | null;
    const reason = (this.registry.get(REG.reason) as string) || 'Overboard';
    const score = this.registry.get(REG.score) as number;
    const count = this.registry.get(REG.count) as number;
    const go = this.touch ? 'Tap' : 'Click';
    const pw = Math.min(380, w - 24);
    const wrap = pw - 40;
    if (kind === 'attract') {
      this.title.setText('Harbour Crane');
      this.body.setText(
        `Stack containers on the barge and keep them out of the sea.\n${this.touch ? 'Tap anywhere' : 'Click or press space'} to let the container go.`,
      );
      this.result.setText(f.best != null ? `Best ${f.best}` : '');
      this.cta.setText(`${go} to play`);
    } else {
      this.title.setText(reason === 'Harbour full' ? 'Harbour full' : reason === 'Toppled' ? 'Stack toppled' : 'Overboard');
      this.body.setText(`${score} points · ${count} container${count === 1 ? '' : 's'}`);
      this.result.setText(r?.isNew ? 'New best' : r?.best != null ? `Best ${r.best}` : '');
      this.cta.setText(`${go} to play again`);
    }
    this.title.setWordWrapWidth(wrap).setFontSize(pw < 300 ? 26 : 34);
    this.body.setWordWrapWidth(wrap);
    const parts = [this.title, this.body, this.result, this.cta];
    const gaps = [8, 10, 18];
    const total = parts.reduce((s, p, i) => s + p.height + (gaps[i] ?? 0), 0) + 36 + 8;
    const top = Math.max(8, (h - total) / 2);
    let y = top + 18;
    parts.forEach((p, i) => {
      p.setPosition(w / 2, y).setVisible(true);
      y += p.height + (gaps[i] ?? 0);
    });
    this.panel.clear().fillStyle(INK, 0.78).fillRoundedRect((w - pw) / 2, top, pw, total, 16);
    this.panel.lineStyle(2, 0xffd86b, 0.5).strokeRoundedRect((w - pw) / 2, top, pw, total, 16);
    // The call to action is a solid gold button with dark type.
    const bw = this.cta.width + 44;
    this.panel.fillStyle(0xffd86b, 1).fillRoundedRect((w - bw) / 2, this.cta.y - 8, bw, this.cta.height + 16, 12);
  }

  private hidePanel(): void {
    this.panel.clear();
    for (const t of [this.title, this.body, this.result, this.cta]) t.setVisible(false);
  }

  override update(): void {
    const f = this.ctx.flow;
    const preview = this.ctx.stage.preview;
    const sc = this.registry.get(REG.score) as number | undefined;
    if (sc !== undefined && sc !== this.lastScore) {
      if (this.lastScore >= 0 && sc > this.lastScore) {
        this.tweens.killTweensOf(this.score);
        this.score.setScale(1.3);
        this.tweens.add({ targets: this.score, scale: 1, duration: 260, ease: 'Back.easeOut' });
      }
      this.lastScore = sc;
      this.score.setText(String(sc));
    }
    const combo = (this.registry.get(REG.combo) as number | undefined) ?? 0;
    this.combo.setText(combo > 1 ? `CLEAN x${combo}` : '');
    this.best.setText(f.best != null ? `Best ${f.best}` : '');
    const wind = (this.registry.get(REG.wind) as number | undefined) ?? 0;
    const gust = (this.registry.get(REG.gust) as number | undefined) ?? 0;
    const showWind = wind > 0 && !preview;
    this.windTag.setVisible(showWind);
    this.gauge.clear();
    if (showWind) {
      const x = this.screen.width - 14 - 90;
      this.gauge.fillStyle(INK, 0.7).fillRoundedRect(x, 32, 90, 8, 4);
      this.gauge.fillStyle(0xf4fffb, 1).fillRoundedRect(x + 45 + Phaser.Math.Clamp(gust * wind, -1, 1) * 40 - 4, 30, 8, 12, 3);
    }
    let kind = '';
    if (!preview && f.phase === 'attract') kind = 'attract';
    else if (!preview && f.phase === 'over' && this.registry.get(REG.result)) kind = 'over';
    if (f.phase === 'over' && this.overAt === 0) this.overAt = this.time.now;
    if (f.phase !== 'over') this.overAt = 0;
    if (kind !== this.shown) {
      this.shown = kind;
      if (kind) this.showPanel(kind as 'attract' | 'over');
      else this.hidePanel();
    }
  }
}
