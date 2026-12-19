// Gravel Rally HUD: lap, time, ghost split, speed, minimap frame, panels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import type { GameCtx } from './ctx.ts';
import { Digits } from './digits.ts';
import { clock, LAPS } from './laps.ts';
import { Panels, type PanelKind } from './panels.ts';

const INK = 0x14170f;
const GOLD = '#ffcf4a';
const STROKE = { stroke: '#10130b', strokeThickness: 5 };
const SPLIT_SHOWN = 2600;
const TOAST_SHOWN = 1500;

export class Hud extends Phaser.Scene {
  private ctx: GameCtx;
  private screen: Screen = { width: 0, height: 0, res: 1 };
  private panels!: Panels;
  private lap!: Phaser.GameObjects.Text;
  private clockText!: Digits;
  private best!: Phaser.GameObjects.Text;
  private chip!: Phaser.GameObjects.Graphics;
  private split!: Phaser.GameObjects.Text;
  private toast!: Phaser.GameObjects.Text;
  private speed!: Phaser.GameObjects.Text;
  private gauge!: Phaser.GameObjects.Graphics;
  private frame!: Phaser.GameObjects.Graphics;
  private hint!: Phaser.GameObjects.Text;
  private touch = false;
  private playAt = 0;
  private overAt = 0;
  private lastToast = 0;
  private lastSplit = 0;

  constructor(ctx: GameCtx) {
    super('hud');
    this.ctx = ctx;
  }

  create(): void {
    hudCamera(this);
    const preview = this.ctx.stage.preview;
    this.touch = this.sys.game.device.input.touch;
    this.panels = new Panels(this, this.ctx, this.touch);
    this.chip = this.add.graphics().setDepth(5);
    this.frame = this.add.graphics().setDepth(5);
    this.gauge = this.add.graphics().setDepth(5);
    this.lap = label(this, 0, 0, '', { fontSize: preview ? '12px' : '14px', fontStyle: '900', color: GOLD, ...STROKE }).setDepth(6);
    this.clockText = new Digits(this, preview ? 24 : 36, { color: '#ffffff', ...STROKE });
    this.best = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '800', color: '#e8e1cc', ...STROKE }).setDepth(6);
    this.split = label(this, 0, 0, '', { fontSize: preview ? '20px' : '26px', fontStyle: '900', ...STROKE }).setOrigin(0.5).setDepth(7);
    this.toast = label(this, 0, 0, '', { fontSize: '44px', fontStyle: '900', color: '#ffffff', ...STROKE }).setOrigin(0.5).setDepth(7);
    this.speed = label(this, 0, 0, '', { fontSize: '22px', fontStyle: '900', ...STROKE }).setOrigin(0, 1).setDepth(6);
    this.hint = label(this, 0, 0, '', { fontSize: '14px', fontStyle: '700', color: '#f4efe2', align: 'center', ...STROKE })
      .setOrigin(0.5, 1)
      .setDepth(6);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.tap());
    const off = this.ctx.flow.on((p) => {
      if (p === 'play') this.playAt = this.game.loop.now;
      if (p === 'over') this.overAt = this.game.loop.now;
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    onResize(this, (s) => {
      this.screen = s;
      this.layout();
    });
  }

  private tap(): void {
    const f = this.ctx.flow;
    if (f.phase === 'attract' || (f.phase === 'over' && this.game.loop.now - this.overAt > 700)) f.play();
  }

  private layout(): void {
    const { width: w, height: h } = this.screen;
    const preview = this.ctx.stage.preview;
    const x = preview ? 10 : 16;
    this.lap.setPosition(x, preview ? 8 : 14);
    this.clockText.move(x, preview ? 22 : 32);
    this.best.setPosition(x, 32 + 36 + 8).setVisible(!preview);
    this.split.setPosition(w / 2, h * 0.2);
    this.toast.setPosition(w / 2, h * 0.3);
    this.speed.setPosition(x, h - 14).setVisible(!preview);
    this.hint.setPosition(w / 2, h - (preview ? 18 : 84)).setWordWrapWidth(w - 40);
    this.panels.layout(this.screen);
    this.drawFrame();
  }

  private drawFrame(): void {
    const m = this.ctx.hud.mini;
    this.frame.clear();
    if (m) this.frame.lineStyle(2, 0xf4efe2, 0.5).strokeRoundedRect(m.x - 1, m.y - 1, m.width + 2, m.height + 2, 4);
  }

  private drawGauge(pace: number): void {
    const x = 16;
    const y = this.screen.height - 52;
    this.gauge.clear();
    this.gauge.fillStyle(INK, 0.6).fillRoundedRect(x, y, 120, 8, 4);
    this.gauge.fillStyle(pace > 0.85 ? 0xffcf4a : 0xf4efe2, 1).fillRoundedRect(x, y, Math.max(8, 120 * pace), 8, 4);
  }

  override update(): void {
    const { flow, hud } = this.ctx;
    const preview = this.ctx.stage.preview;
    const now = this.game.loop.now;
    this.lap.setText(hud.started ? `LAP ${Math.min(hud.lap, LAPS)}/${LAPS}` : 'READY');
    this.clockText.set(clock(Math.min(hud.lapTime, 599.99)));
    this.best.setText(hud.bestLap != null ? `BEST LAP  ${clock(hud.bestLap)}` : '');
    if (!preview) {
      this.speed.setText(`${Math.round(hud.speed * 0.45)} km/h`);
      this.drawGauge(hud.pace);
    }

    // The split against the ghost fades out; a toast for each lap scales in.
    const sp = hud.split;
    const live = sp !== null && now - sp.at < SPLIT_SHOWN;
    this.split.setVisible(live);
    if (live && sp) {
      this.split.setText(sp.text).setColor(sp.ahead === null ? '#ffffff' : sp.ahead ? '#6cf08f' : '#ff7a6b');
      this.split.setAlpha(Math.min(1, (SPLIT_SHOWN - (now - sp.at)) / 500));
      if (sp.at !== this.lastSplit) {
        this.lastSplit = sp.at;
        this.tweens.killTweensOf(this.split);
        this.split.setScale(1.4);
        this.tweens.add({ targets: this.split, scale: 1, duration: 220, ease: 'Back.easeOut' });
      }
    }
    const to = hud.toast;
    const toastLive = to !== null && now - to.at < TOAST_SHOWN;
    this.toast.setVisible(toastLive && !preview);
    if (toastLive && to) {
      this.toast.setText(to.text).setAlpha(Math.min(1, (TOAST_SHOWN - (now - to.at)) / 500));
      if (to.at !== this.lastToast) {
        this.lastToast = to.at;
        this.tweens.killTweensOf(this.toast);
        this.toast.setScale(0.6);
        this.tweens.add({ targets: this.toast, scale: 1, duration: 260, ease: 'Back.easeOut' });
      }
    }

    // A line of advice in the first seconds of a human race.
    const early = flow.phase === 'play' && now - this.playAt < 6000;
    this.hint
      .setVisible(early)
      .setText(this.touch ? 'Hold the left or right half to steer · both to brake' : 'Up to go · left and right to steer · space slides');

    let kind: PanelKind = '';
    if (!preview && flow.phase === 'attract') kind = 'attract';
    else if (!preview && flow.phase === 'over' && hud.result) kind = 'over';
    if (kind !== this.panels.kind) {
      if (kind) this.panels.show(kind, this.screen);
      else this.panels.hide();
    }
  }
}
