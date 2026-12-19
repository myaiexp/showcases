// Moth HUD: score and balls, multiplier chip, toasts, plunger button, panels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { REG, type GameCtx } from './ctx.ts';
import { PULL_ZONE } from './input.ts';
import { layoutFor, type Layout } from './layout.ts';

const INK = 0x0d1620;
const GOLD = 0xffd36b;
const GOLD_CSS = '#ffd36b';

interface Result {
  best: number | null;
  isNew: boolean;
}

export class Hud extends Phaser.Scene {
  private ctx: GameCtx;
  private screen: Screen = { width: 1, height: 1, res: 1 };
  private layout: Layout = { follow: false, zoom: 1, left: 0, right: 0 };
  private score!: Phaser.GameObjects.Text;
  private chip!: Phaser.GameObjects.Text;
  private best!: Phaser.GameObjects.Text;
  private toastText!: Phaser.GameObjects.Text;
  private pull!: Phaser.GameObjects.Graphics;
  private pullText!: Phaser.GameObjects.Text;
  private dots!: Phaser.GameObjects.Graphics;
  private panel!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private body!: Phaser.GameObjects.Text;
  private result!: Phaser.GameObjects.Text;
  private cta!: Phaser.GameObjects.Text;
  private shown = '';
  private lastScore = -1;
  private overAt = 0;
  private touch = false;

  constructor(ctx: GameCtx) {
    super('hud');
    this.ctx = ctx;
  }

  create(): void {
    hudCamera(this);
    const preview = this.ctx.stage.preview;
    this.touch = this.sys.game.device.input.touch;
    const stroke = { stroke: '#0d1620', strokeThickness: 5 };
    this.score = label(this, 0, 0, '0', { fontSize: preview ? '28px' : '40px', fontStyle: '900', ...stroke });
    this.chip = label(this, 0, 0, '', { fontSize: '15px', fontStyle: '900', color: GOLD_CSS, ...stroke });
    this.best = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '700', color: '#cdd8e4', ...stroke });
    this.toastText = label(this, 0, 0, '', { fontSize: '20px', fontStyle: '900', color: '#fff4cf', ...stroke }).setOrigin(0.5, 0).setAlpha(0);
    this.dots = this.add.graphics();
    this.pull = this.add.graphics();
    this.pullText = label(this, 0, 0, 'PULL', { fontSize: '13px', fontStyle: '900', color: '#0d1620' }).setOrigin(0.5);
    this.panel = this.add.graphics();
    const t = { align: 'center', color: '#e8eef6' };
    this.title = label(this, 0, 0, '', { ...t, fontSize: '36px', fontStyle: '900', color: '#ffffff' }).setOrigin(0.5, 0);
    this.body = label(this, 0, 0, '', { ...t, fontSize: '15px', fontStyle: '500', lineSpacing: 4 }).setOrigin(0.5, 0);
    this.result = label(this, 0, 0, '', { ...t, fontSize: '15px', fontStyle: '800', color: GOLD_CSS }).setOrigin(0.5, 0);
    this.cta = label(this, 0, 0, '', { ...t, fontSize: '19px', fontStyle: '900', color: '#0d1620' }).setOrigin(0.5, 0);
    this.tweens.add({ targets: this.cta, scale: 1.07, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    // Down or up starts play, so a click whose press and release land in one frame still counts.
    const start = (): void => {
      const f = this.ctx.flow;
      if (f.phase === 'attract' || (f.phase === 'over' && this.time.now - this.overAt > 700)) f.play();
    };
    this.input.on(Phaser.Input.Events.POINTER_DOWN, start);
    this.input.on(Phaser.Input.Events.POINTER_UP, start);
    // A first set emits `setdata`, later ones `changedata`.
    this.registry.events.on('setdata', this.onToast, this);
    this.registry.events.on('changedata', this.onToast, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.registry.events.off('setdata', this.onToast, this);
      this.registry.events.off('changedata', this.onToast, this);
    });
    onResize(this, (s) => {
      this.screen = s;
      this.layout = layoutFor(s.width, s.height);
      this.shown = '';
      this.place();
    });
  }

  private onToast(_parent: unknown, key: string, value: { text: string } | undefined): void {
    if (key !== REG.toast || !value || this.ctx.stage.preview) return;
    this.tweens.killTweensOf(this.toastText);
    this.toastText.setText(value.text.toUpperCase()).setAlpha(1).setScale(1.25);
    this.tweens.add({ targets: this.toastText, scale: 1, duration: 200, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this.toastText, alpha: 0, delay: 1300, duration: 400 });
  }

  /** Where the HUD column starts: in the margin beside the table on a wide screen, else the corner. */
  private columnX(): number {
    return this.layout.left > 190 ? this.layout.left - 190 : 14;
  }

  private place(): void {
    const { width: w, height: h } = this.screen;
    const preview = this.ctx.stage.preview;
    const x = this.columnX();
    this.score.setPosition(x, preview ? 8 : 12);
    this.chip.setPosition(x, preview ? 40 : 62);
    this.best.setPosition(x, 112).setVisible(!preview);
    this.toastText.setPosition(w / 2, preview ? 8 : 150);
    this.pullText.setPosition(w - PULL_ZONE.w / 2, h - 52);
  }

  private showPanel(kind: 'attract' | 'over'): void {
    const { width: w, height: h } = this.screen;
    const f = this.ctx.flow;
    const r = this.registry.get(REG.result) as Result | null;
    const go = this.touch ? 'Tap' : 'Click';
    const pw = Math.min(380, w - 24);
    const wrap = pw - 40;
    if (kind === 'attract') {
      this.title.setText('Moth');
      this.body.setText(
        this.touch
          ? 'Keep the silver ball alive in the night garden.\nTouch the left or right half to flip.\nHold the corner button, let go to plunge.'
          : 'Keep the silver ball alive in the night garden.\nZ and / (or the arrows) flip. Hold space, let go to plunge.\nMouse: left and right halves flip, bottom-right pulls.',
      );
      this.result.setText(f.best != null ? `Best ${f.best.toLocaleString('en-US')}` : 'Four targets light the lantern. Two moths make a swarm.');
      this.cta.setText(`${go} to play`);
    } else {
      this.title.setText('Night is over');
      this.body.setText(`${((this.registry.get(REG.score) as number | undefined) ?? 0).toLocaleString('en-US')} points`);
      this.result.setText(r?.isNew ? 'New best' : r?.best != null ? `Best ${r.best.toLocaleString('en-US')}` : '');
      this.cta.setText(`${go} to play again`);
    }
    this.title.setWordWrapWidth(wrap).setFontSize(pw < 300 ? 28 : 36);
    this.body.setWordWrapWidth(wrap);
    this.result.setWordWrapWidth(wrap);
    const parts = [this.title, this.body, this.result, this.cta];
    const gaps = [8, 10, 18];
    const total = parts.reduce((s, p, i) => s + p.height + (gaps[i] ?? 0), 0) + 44;
    const top = Math.max(8, (h - total) / 2);
    let y = top + 18;
    parts.forEach((p, i) => {
      p.setPosition(w / 2, y).setVisible(true);
      y += p.height + (gaps[i] ?? 0);
    });
    this.panel.clear().fillStyle(INK, 0.84).fillRoundedRect((w - pw) / 2, top, pw, total, 16);
    this.panel.lineStyle(2, GOLD, 0.5).strokeRoundedRect((w - pw) / 2, top, pw, total, 16);
    const bw = this.cta.width + 44;
    this.panel.fillStyle(GOLD, 1).fillRoundedRect((w - bw) / 2, this.cta.y - 8, bw, this.cta.height + 16, 12);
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
        this.score.setScale(1.18);
        this.tweens.add({ targets: this.score, scale: 1, duration: 220, ease: 'Back.easeOut' });
      }
      this.lastScore = sc;
      this.score.setText(sc.toLocaleString('en-US'));
    }
    const mult = (this.registry.get(REG.mult) as number | undefined) ?? 1;
    const swarm = this.registry.get(REG.multiball) === true;
    this.chip.setText(preview ? '' : `BONUS x${mult}${swarm ? '  SWARM' : ''}`);
    this.best.setText(f.best != null ? `Best ${f.best.toLocaleString('en-US')}` : '');
    this.drawDots((this.registry.get(REG.ball) as number | undefined) ?? 1, preview);
    this.drawPull(!preview && f.phase === 'play' && this.registry.get(REG.lane) === true);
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

  /** Three dots for the three balls: gold for the one in play and the ones to come, grey for the spent. */
  private drawDots(ball: number, preview: boolean): void {
    this.dots.clear();
    if (preview) return;
    const x = this.columnX();
    for (let i = 1; i <= 3; i++) {
      this.dots.fillStyle(i >= ball ? GOLD : 0x44505c, i === ball ? 1 : 0.6);
      this.dots.fillCircle(x + 6 + (i - 1) * 20, 100, 6);
    }
  }

  private drawPull(show: boolean): void {
    this.pull.clear();
    this.pullText.setVisible(show);
    if (!show) return;
    const { width: w, height: h } = this.screen;
    this.pull.fillStyle(GOLD, 0.92).fillCircle(w - PULL_ZONE.w / 2, h - 52, 34);
    this.pull.lineStyle(3, 0xffffff, 0.6).strokeCircle(w - PULL_ZONE.w / 2, h - 52, 38);
  }
}
