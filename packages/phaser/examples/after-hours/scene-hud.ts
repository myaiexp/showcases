// The HUD scene: level, artworks, lives, score and clock, the toasts, the tap relay and the panels
import * as Phaser from 'phaser';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { label } from '../../shared/game/text.ts';
import type { GameCtx } from './game.ts';
import { LEVELS, LIVES } from './levels.ts';
import { Panel } from './panel.ts';
import { PALETTE } from './textures.ts';

const TOP = 56;
const CARD_TOP = 30;
const HINT = 34;

const clock = (ms: number): string => {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export class Hud extends Phaser.Scene {
  private readonly ctx: GameCtx;
  private panel!: Panel;
  private levelText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;
  private pips!: Phaser.GameObjects.Graphics;
  private toast!: Phaser.GameObjects.Text;
  private toastSub!: Phaser.GameObjects.Text;
  private size: Screen = { width: 0, height: 0, res: 1 };
  private shown = '';
  private overAt = 0;
  private overDirty = false;

  constructor(ctx: GameCtx) {
    super('hud');
    this.ctx = ctx;
  }

  create(): void {
    const { flow, bus } = this.ctx;
    hudCamera(this);
    const card = flow.preview;
    this.panel = new Panel(this, this.ctx);
    this.pips = this.add.graphics().setDepth(4);
    this.levelText = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '800', color: '#e0b45a' }).setDepth(4);
    this.scoreText = label(this, 0, 0, '', { fontSize: card ? '18px' : '24px', fontStyle: '900', color: '#ffffff' }).setOrigin(card ? 0 : 1, 0).setDepth(4);
    this.timeText = label(this, 0, 0, '', { fontSize: '14px', fontStyle: '700', color: '#b9b2d6' }).setOrigin(1, 0).setDepth(4);
    this.hint = label(this, 0, 0, '', { fontSize: '12px', fontStyle: '600', color: '#8f87b3' }).setOrigin(0.5, 1).setDepth(4);
    this.toast = label(this, 0, 0, '', { fontSize: card ? '30px' : '48px', fontStyle: '900', color: '#ff5d6c', stroke: '#150a1a', strokeThickness: 6 }).setOrigin(0.5).setDepth(6).setAlpha(0);
    this.toastSub = label(this, 0, 0, '', { fontSize: '17px', fontStyle: '800', color: '#ffe9a8', stroke: '#150a1a', strokeThickness: 4 }).setOrigin(0.5).setDepth(6).setAlpha(0);
    if (!card) this.input.on(Phaser.Input.Events.POINTER_DOWN, this.press, this);
    const onSeen = (): void => this.flash('SEEN!', this.ctx.status.lives > 0 ? 'Back to the start' : 'No tries left', 0xff5d6c);
    const onCleared = (points: number, ms: number): void => this.flash('GOT OUT', `+${points}  in ${clock(ms)}`, 0x7ff0c2);
    bus.on('seen', onSeen);
    bus.on('cleared', onCleared);
    const offFlow = flow.on((phase) => {
      if (phase === 'over') {
        this.overAt = this.time.now;
        this.overDirty = true;
      }
      this.refresh();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offFlow();
      bus.off('seen', onSeen);
      bus.off('cleared', onCleared);
    });
    onResize(this, (s) => {
      this.size = s;
      this.refresh();
    });
  }

  private press(p: Phaser.Input.Pointer): void {
    const { flow, bus } = this.ctx;
    if (flow.phase === 'attract') flow.play();
    else if (flow.phase === 'over') {
      if (this.time.now - this.overAt > 600) flow.play();
    } else bus.emit('tap', p.x, p.y);
  }

  private flash(text: string, sub: string, colour: number): void {
    const card = this.ctx.flow.preview;
    const s = this.size;
    const { top, bottom } = this.ctx.insets;
    const y = top + Math.max(80, s.height - top - bottom) / 2;
    this.toast.setText(text).setColor(`#${colour.toString(16).padStart(6, '0')}`).setPosition(s.width / 2, y);
    this.toastSub.setText(sub).setPosition(s.width / 2, y + (card ? 24 : 38)).setVisible(!card);
    this.tweens.killTweensOf([this.toast, this.toastSub]);
    this.toast.setAlpha(1).setScale(1.5);
    this.toastSub.setAlpha(1);
    this.tweens.add({ targets: this.toast, scale: 1, duration: 240, ease: 'Back.easeOut' });
    this.tweens.add({ targets: [this.toast, this.toastSub], alpha: 0, delay: 900, duration: 320 });
  }

  /** Positions everything for the current phase and size, and tells the world how much room is left. */
  private refresh(): void {
    const { flow, insets, bus } = this.ctx;
    const s = this.size;
    if (!s.width) return;
    const card = flow.preview;
    const playing = flow.phase === 'play';
    const top = card ? CARD_TOP : TOP;
    const bottom = !card && playing ? HINT : 0;
    const m = card ? 8 : 14;
    this.levelText.setPosition(m, 10).setVisible(!card);
    if (card) this.scoreText.setPosition(m, 5);
    else this.scoreText.setPosition(s.width - m, 6);
    this.timeText.setPosition(s.width - m - (LIVES * 16 + 8), 33).setVisible(!card);
    this.hint.setPosition(s.width / 2, s.height - 10).setVisible(!card && playing);
    this.hint.setText(this.sys.game.device.input.touch ? 'Tap a floor tile to walk there' : 'Click a tile, or use the arrows or WASD');
    this.panel.layout(s);
    this.shown = '';
    if (insets.top !== top || insets.bottom !== bottom) {
      insets.top = top;
      insets.bottom = bottom;
      bus.emit('layout');
    }
  }

  private drawPips(): void {
    const { status, flow } = this.ctx;
    const g = this.pips.clear();
    if (flow.preview) return;
    const s = this.size;
    for (let i = 0; i < status.total; i++) {
      const on = i < status.taken;
      g.fillStyle(on ? PALETTE.brass : 0x2a2543, 1).fillCircle(20 + i * 20, 40, 7);
      g.lineStyle(2, PALETTE.brass, on ? 1 : 0.55).strokeCircle(20 + i * 20, 40, 7);
    }
    for (let i = 0; i < LIVES; i++) {
      const on = i < status.lives;
      const x = s.width - 14 - 6 - (LIVES - 1 - i) * 16;
      g.fillStyle(on ? PALETTE.red : 0x2a2543, 1).fillCircle(x, 41, 5);
      g.lineStyle(1.5, PALETTE.red, on ? 1 : 0.5).strokeCircle(x, 41, 5);
    }
  }

  override update(): void {
    const { status, flow } = this.ctx;
    if (this.overDirty) {
      this.overDirty = false;
      this.refresh();
    }
    const text = `${status.level}|${status.score}|${status.taken}|${status.lives}|${Math.floor(status.time / 1000)}|${flow.phase}|${this.size.width}`;
    if (text === this.shown) return;
    this.shown = text;
    this.levelText.setText(`LEVEL ${status.level + 1}/${LEVELS.length}${this.size.width >= 520 ? `  ${status.name}` : ''}`);
    this.scoreText.setText(status.score.toLocaleString('en'));
    this.timeText.setText(clock(status.time));
    this.drawPips();
  }
}
