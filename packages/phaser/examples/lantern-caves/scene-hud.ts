// The HUD scene: score, crystals, oil, toasts, the touch stick and jump button, the tap relay and the panels
import * as Phaser from 'phaser';
import { Stick } from '../../shared/game/stick.ts';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, pointerCss, type Screen } from '../../shared/game/view.ts';
import type { GameCtx } from './game.ts';
import { Panel } from './panel.ts';
import { PALETTE } from './textures.ts';

const BUTTON_R = 40;

export class Hud extends Phaser.Scene {
  private readonly ctx: GameCtx;
  private panel!: Panel;
  private caveText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private bars!: Phaser.GameObjects.Graphics;
  private toast!: Phaser.GameObjects.Text;
  private toastSub!: Phaser.GameObjects.Text;
  private button!: Phaser.GameObjects.Graphics;
  private stick: Stick | null = null;
  private size: Screen = { width: 0, height: 0, res: 1 };
  private shown = '';
  private overAt = 0;
  private buttonId = -1;
  private readonly swallowed = new Set<number>();

  constructor(ctx: GameCtx) {
    super('hud');
    this.ctx = ctx;
  }

  create(): void {
    const { flow, bus } = this.ctx;
    hudCamera(this);
    const card = flow.preview;
    this.panel = new Panel(this, this.ctx);
    this.bars = this.add.graphics().setDepth(4);
    this.caveText = label(this, 0, 0, '', { fontSize: '12px', fontStyle: '800', color: '#ffc457' }).setDepth(4).setVisible(!card);
    this.scoreText = label(this, 0, 0, '', { fontSize: card ? '18px' : '26px', fontStyle: '900', color: '#ffffff' }).setDepth(4);
    this.toast = label(this, 0, 0, '', { fontSize: card ? '22px' : '36px', fontStyle: '900', color: '#ffd37a', stroke: '#05060b', strokeThickness: 6 }).setOrigin(0.5).setDepth(6).setAlpha(0);
    this.toastSub = label(this, 0, 0, '', { fontSize: '16px', fontStyle: '800', color: '#e6edff', stroke: '#05060b', strokeThickness: 4 }).setOrigin(0.5).setDepth(6).setAlpha(0);
    this.button = this.add.graphics().setDepth(5).setVisible(false);
    if (!card && this.sys.game.device.input.touch) {
      this.stick = new Stick(this, (s) => ({ x: 0, y: s.height * 0.2, width: s.width * 0.55, height: s.height * 0.8 }), { radius: 50, tint: PALETTE.amber });
    }
    if (!card) {
      this.input.on(Phaser.Input.Events.POINTER_DOWN, this.press, this);
      this.input.on(Phaser.Input.Events.POINTER_UP, this.lift, this);
      this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, this.lift, this);
    }
    const onToast = (text: string, sub: string, colour: number): void => this.flash(text, sub, colour);
    bus.on('toast', onToast);
    const offFlow = flow.on((phase) => {
      this.stick?.release();
      this.releaseButton();
      if (phase === 'over') this.overAt = this.time.now;
      if (phase === 'play') {
        // The press that started the run is still down: ignore it until it lifts.
        this.swallowed.clear();
        for (const p of [this.input.pointer1, this.input.pointer2, this.input.pointer3]) if (p?.isDown) this.swallowed.add(p.id);
      }
      this.refresh();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offFlow();
      bus.off('toast', onToast);
    });
    onResize(this, (s) => {
      this.size = s;
      this.refresh();
    });
  }

  private buttonCentre(): { x: number; y: number } {
    return { x: this.size.width - 22 - BUTTON_R, y: this.size.height - 26 - BUTTON_R };
  }

  private press(p: Phaser.Input.Pointer): void {
    const { flow } = this.ctx;
    if (flow.phase === 'attract') flow.play();
    else if (flow.phase === 'over') {
      if (this.time.now - this.overAt > 600) flow.play();
    } else if (p.wasTouch && !this.swallowed.has(p.id) && this.buttonId < 0) {
      const c = this.buttonCentre();
      const at = pointerCss(this, p);
      if (Math.hypot(at.x - c.x, at.y - c.y) < BUTTON_R + 18) {
        this.buttonId = p.id;
        this.ctx.pad.jump = true;
      }
    }
  }

  private lift(p: Phaser.Input.Pointer): void {
    this.swallowed.delete(p.id);
    if (p.id === this.buttonId) this.releaseButton();
  }

  private releaseButton(): void {
    this.buttonId = -1;
    this.ctx.pad.jump = false;
  }

  private flash(text: string, sub: string, colour: number): void {
    const s = this.size;
    const y = s.height * (this.ctx.flow.preview ? 0.3 : 0.26);
    this.toast.setText(text).setColor(`#${colour.toString(16).padStart(6, '0')}`).setPosition(s.width / 2, y);
    this.toastSub.setText(sub).setPosition(s.width / 2, y + (this.ctx.flow.preview ? 0 : 30)).setVisible(!this.ctx.flow.preview);
    this.tweens.killTweensOf([this.toast, this.toastSub]);
    this.toast.setAlpha(1).setScale(1.4);
    this.toastSub.setAlpha(1);
    this.tweens.add({ targets: this.toast, scale: 1, duration: 240, ease: 'Back.easeOut' });
    this.tweens.add({ targets: [this.toast, this.toastSub], alpha: 0, delay: 1100, duration: 360 });
  }

  private refresh(): void {
    const s = this.size;
    if (!s.width) return;
    const card = this.ctx.flow.preview;
    const m = card ? 8 : 14;
    this.caveText.setPosition(m, 8);
    this.scoreText.setPosition(m, card ? 5 : 22);
    this.panel.layout(s);
    this.shown = '';
  }

  private draw(): void {
    const { status, flow } = this.ctx;
    const g = this.bars.clear();
    if (flow.preview) return;
    const s = this.size;
    const narrow = s.width < 420;
    const step = narrow ? 14 : 18;
    const gem = narrow ? 5 : 6.5;
    for (let i = 0; i < status.total; i++) {
      const on = i < status.crystals;
      const col = PALETTE.crystals[i % 4]!;
      const x = 14 + gem + i * step;
      const y = 62;
      const h = gem * 1.3;
      g.fillStyle(on ? col : 0x1b2136, 1);
      g.fillTriangle(x, y - h, x + gem, y, x - gem, y).fillTriangle(x - gem, y, x + gem, y, x, y + h);
      g.lineStyle(1.5, col, on ? 1 : 0.5);
      g.strokeTriangle(x, y - h, x + gem, y, x - gem, y).strokeTriangle(x - gem, y, x + gem, y, x, y + h);
    }
    const bw = Math.min(narrow ? 150 : 200, s.width * 0.45);
    g.fillStyle(0x0b0e18, 0.85).fillRoundedRect(14, 80, bw, 12, 6);
    const low = status.oil < 0.25;
    g.fillStyle(low ? PALETTE.red : PALETTE.oil, 1).fillRoundedRect(15, 81, Math.max(4, (bw - 2) * status.oil), 10, 5);
    g.lineStyle(1.5, PALETTE.line, 1).strokeRoundedRect(14, 80, bw, 12, 6);
    const c = this.buttonCentre();
    const play = flow.phase === 'play' && !!this.stick;
    this.button.setVisible(play);
    if (play) {
      const down = this.buttonId >= 0;
      const b = this.button.clear();
      b.fillStyle(PALETTE.amber, down ? 0.4 : 0.16).fillCircle(c.x, c.y, BUTTON_R);
      b.lineStyle(3, PALETTE.amber, down ? 0.95 : 0.6).strokeCircle(c.x, c.y, BUTTON_R);
      b.fillStyle(0xffffff, down ? 0.95 : 0.7).fillTriangle(c.x, c.y - 14, c.x - 13, c.y + 9, c.x + 13, c.y + 9);
    }
  }

  override update(): void {
    const { status, flow, pad } = this.ctx;
    this.draw();
    pad.dir = this.stick?.active ? this.stick.x : 0;
    const text = `${status.score}|${status.cave}|${flow.phase}|${this.size.width}`;
    if (text === this.shown) return;
    this.shown = text;
    this.caveText.setText(`CAVE ${status.cave + 1}`);
    this.scoreText.setText(status.score.toLocaleString('en'));
  }
}
