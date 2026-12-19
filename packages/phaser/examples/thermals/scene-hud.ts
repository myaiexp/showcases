// Thermals HUD: score, lanterns, speed gauge, title and landing panels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { REG, type GameCtx } from './ctx.ts';
import { gaugeAt, V_STALL } from './flight.ts';

const INK = 0x1c1233;
const GOLD = '#ffd27a';
const CORAL = 0xff9a6b;
const STALL_AT = gaugeAt(V_STALL);
const GAUGE_W = 112;

export class Hud extends Phaser.Scene {
  private ctx: GameCtx;
  private score!: Phaser.GameObjects.Text;
  private best!: Phaser.GameObjects.Text;
  private chip!: Phaser.GameObjects.Graphics;
  private count!: Phaser.GameObjects.Text;
  private gauge!: Phaser.GameObjects.Graphics;
  private tag!: Phaser.GameObjects.Text;
  private hint!: Phaser.GameObjects.Text;
  private panel!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private body!: Phaser.GameObjects.Text;
  private result!: Phaser.GameObjects.Text;
  private cta!: Phaser.GameObjects.Text;
  private screen: Screen = { width: 0, height: 0, res: 1 };
  private shown = '';
  private overAt = 0;
  private playAt = 0;
  private lastScore = -1;
  private lastLanterns = -1;
  private lastSpeed = -1;
  private touch = false;

  constructor(ctx: GameCtx) {
    super('hud');
    this.ctx = ctx;
  }

  create(): void {
    hudCamera(this);
    const preview = this.ctx.stage.preview;
    this.touch = this.sys.game.device.input.touch;
    const stroke = { stroke: '#1c1233', strokeThickness: 5 };
    this.score = label(this, 0, 0, '0', { fontSize: preview ? '30px' : '42px', fontStyle: '900', ...stroke });
    this.best = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '700', color: '#f1e6ff', stroke: '#1c1233', strokeThickness: 4 });
    this.chip = this.add.graphics();
    this.count = label(this, 0, 0, '', { fontSize: '18px', fontStyle: '900', color: GOLD, stroke: '#1c1233', strokeThickness: 4 }).setOrigin(1, 0.5);
    this.gauge = this.add.graphics();
    this.tag = label(this, 0, 0, '', { fontSize: '12px', fontStyle: '900', stroke: '#1c1233', strokeThickness: 4 }).setOrigin(0, 1);
    this.hint = label(this, 0, 0, '', { fontSize: '14px', fontStyle: '700', color: '#f1e6ff', stroke: '#1c1233', strokeThickness: 4, align: 'center' }).setOrigin(0.5, 1);
    this.panel = this.add.graphics();
    const t = { align: 'center', color: '#f6eefc' };
    this.title = label(this, 0, 0, '', { ...t, fontSize: '36px', fontStyle: '900', color: '#ffffff' }).setOrigin(0.5, 0);
    this.body = label(this, 0, 0, '', { ...t, fontSize: '15px', fontStyle: '500', lineSpacing: 4 }).setOrigin(0.5, 0);
    this.result = label(this, 0, 0, '', { ...t, fontSize: '16px', fontStyle: '800', color: GOLD }).setOrigin(0.5, 0);
    this.cta = label(this, 0, 0, '', { ...t, fontSize: '19px', fontStyle: '900', color: '#1c1233' }).setOrigin(0.5, 0);
    this.tweens.add({ targets: this.cta, scale: 1.07, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.tap());
    const off = this.ctx.flow.on((p) => {
      if (p === 'play') this.playAt = this.time.now;
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, off);
    onResize(this, (s) => {
      this.screen = s;
      this.shown = '';
      this.lastLanterns = -1;
      this.lastSpeed = -1;
      this.layout();
    });
  }

  private tap(): void {
    const f = this.ctx.flow;
    if (f.phase === 'attract' || (f.phase === 'over' && this.time.now - this.overAt > 700)) f.play();
  }

  private layout(): void {
    const { width: w, height: h } = this.screen;
    const preview = this.ctx.stage.preview;
    this.score.setPosition(14, preview ? 6 : 10);
    this.best.setPosition(16, 58).setVisible(!preview);
    this.count.setPosition(w - 14, preview ? 22 : 28);
    this.hint.setPosition(w / 2, h - 52).setWordWrapWidth(w - 40);
  }

  private drawChip(): void {
    const { width: w } = this.screen;
    const preview = this.ctx.stage.preview;
    const cy = preview ? 22 : 28;
    this.chip.clear();
    const tw = this.count.width;
    const cw = tw + 40;
    this.chip.fillStyle(INK, 0.62).fillRoundedRect(w - 14 - cw + 6, cy - 16, cw, 32, 16);
    this.chip.fillStyle(0xffb347, 1).fillEllipse(w - 14 - tw - 14, cy, 12, 15);
    this.chip.fillStyle(0xfff2b0, 0.9).fillEllipse(w - 14 - tw - 14, cy - 1, 5, 7);
  }

  private drawGauge(speed: number, stalled: boolean, lifted: boolean): void {
    const { height: h } = this.screen;
    const x = 16;
    const y = h - 26;
    this.gauge.clear();
    this.gauge.fillStyle(INK, 0.62).fillRoundedRect(x - 6, y - 8, GAUGE_W + 12, 22, 11);
    this.gauge.fillStyle(0xe8553f, 0.55).fillRoundedRect(x, y, GAUGE_W * STALL_AT, 8, 4);
    this.gauge.fillStyle(0xfff2dc, 1).fillRoundedRect(x - 1 + Math.max(0, speed * GAUGE_W - 2), y - 3, 5, 14, 2);
    this.tag.setPosition(x, y - 10);
    if (stalled) this.tag.setText('STALL').setColor('#ff7a63').setVisible(true);
    else if (lifted) this.tag.setText('RISING AIR').setColor(GOLD).setVisible(true);
    else this.tag.setVisible(false);
  }

  private showPanel(kind: 'attract' | 'over'): void {
    const { width: w, height: h } = this.screen;
    const f = this.ctx.flow;
    const r = this.registry.get(REG.result) as { best: number | null; isNew: boolean } | null;
    const score = (this.registry.get(REG.score) as number | undefined) ?? 0;
    const metres = (this.registry.get(REG.metres) as number | undefined) ?? 0;
    const n = (this.registry.get(REG.lanterns) as number | undefined) ?? 0;
    const go = this.touch ? 'Tap' : 'Click';
    const pw = Math.min(400, w - 24);
    const wrap = pw - 40;
    if (kind === 'attract') {
      this.title.setText('Thermals');
      this.body.setText(
        `Glide over the hills into the night. Ride the rising air, gather lanterns, stay off the ground.\n${
          this.touch ? 'Hold anywhere to dive, let go to climb.' : 'Hold the mouse button or space to dive, let go to climb.'
        }`,
      );
      this.result.setText(f.best != null ? `Best ${f.best}` : '');
      this.cta.setText(`${go} to play`);
    } else {
      this.title.setText('Touched down');
      this.body.setText(`${metres} m flown · ${n} lantern${n === 1 ? '' : 's'}\n${score} points`);
      this.result.setText(r?.isNew ? 'New best' : r?.best != null ? `Best ${r.best}` : '');
      this.cta.setText(`${go} to play again`);
    }
    this.title.setWordWrapWidth(wrap).setFontSize(pw < 300 ? 28 : 36);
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
    this.panel.clear().fillStyle(INK, 0.8).fillRoundedRect((w - pw) / 2, top, pw, total, 16);
    this.panel.lineStyle(2, CORAL, 0.6).strokeRoundedRect((w - pw) / 2, top, pw, total, 16);
    // The call to action is a solid coral button with dark type.
    const bw = this.cta.width + 44;
    this.panel.fillStyle(CORAL, 1).fillRoundedRect((w - bw) / 2, this.cta.y - 8, bw, this.cta.height + 16, 12);
  }

  private hidePanel(): void {
    this.panel.clear();
    for (const t of [this.title, this.body, this.result, this.cta]) t.setVisible(false);
  }

  override update(): void {
    const f = this.ctx.flow;
    const preview = this.ctx.stage.preview;
    const reg = this.registry;
    const sc = reg.get(REG.score) as number | undefined;
    if (sc !== undefined && sc !== this.lastScore) {
      if (this.lastScore >= 0 && sc > this.lastScore + 5) {
        this.tweens.killTweensOf(this.score);
        this.score.setScale(1.18);
        this.tweens.add({ targets: this.score, scale: 1, duration: 240, ease: 'Back.easeOut' });
      }
      this.lastScore = sc;
      this.score.setText(String(sc));
    }
    this.best.setText(f.best != null ? `Best ${f.best}` : '');
    const n = (reg.get(REG.lanterns) as number | undefined) ?? 0;
    const showChip = n > 0 || !preview;
    if (n !== this.lastLanterns) {
      this.lastLanterns = n;
      this.count.setText(String(n));
      this.drawChip();
      this.tweens.killTweensOf(this.count);
      this.count.setScale(1.3);
      this.tweens.add({ targets: this.count, scale: 1, duration: 240, ease: 'Back.easeOut' });
    }
    this.count.setVisible(showChip);
    this.chip.setVisible(showChip);
    const speed = (reg.get(REG.speed) as number | undefined) ?? 0;
    const stalled = (reg.get(REG.stalled) as boolean | undefined) ?? false;
    const lifted = (reg.get(REG.lifted) as boolean | undefined) ?? false;
    this.gauge.setVisible(!preview);
    this.tag.setVisible(!preview && (stalled || lifted));
    if (!preview) this.drawGauge(speed, stalled, lifted);
    // A line of advice for the first seconds of a human flight.
    const early = f.phase === 'play' && this.time.now - this.playAt < 5200;
    this.hint.setVisible(early).setText(this.touch ? 'Hold to dive · let go to climb' : 'Hold to dive · release to climb');
    let kind = '';
    if (!preview && f.phase === 'attract') kind = 'attract';
    else if (!preview && f.phase === 'over' && reg.get(REG.result)) kind = 'over';
    if (f.phase === 'over' && this.overAt === 0) this.overAt = this.time.now;
    if (f.phase !== 'over') this.overAt = 0;
    if (kind !== this.shown) {
      this.shown = kind;
      if (kind) this.showPanel(kind as 'attract' | 'over');
      else this.hidePanel();
    }
  }
}
