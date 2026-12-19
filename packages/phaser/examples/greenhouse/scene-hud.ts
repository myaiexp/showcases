// The HUD scene: pixel readout, buttons, swipe, title and over panels
import * as Phaser from 'phaser';
import { hudCamera, onResize, pointerCss, type Screen } from '../../shared/game/view.ts';
import { label } from '../../shared/game/text.ts';
import type { Dir } from './sokoban.ts';
import type { GameCtx } from './game.ts';
import { LEVELS } from './levels.ts';
import { registerPixelFont } from './pixelfont.ts';
import { LevelSelect } from './select.ts';
import { PALETTE } from './textures.ts';
import { Button, pixel } from './ui.ts';

const SWIPE = 28;
const PANEL_H = 196;
const BAR_H = 74;
const TOP_H = 60;
const CARD_TOP = 28;

export class Hud extends Phaser.Scene {
  private readonly ctx: GameCtx;
  private levelText!: Phaser.GameObjects.BitmapText;
  private movesText!: Phaser.GameObjects.BitmapText;
  private nameText!: Phaser.GameObjects.Text;
  private parText!: Phaser.GameObjects.Text;
  private buttons: Button[] = [];
  private select!: LevelSelect;
  private panel!: Phaser.GameObjects.Graphics;
  private panelTitle!: Phaser.GameObjects.BitmapText;
  private panelScore!: Phaser.GameObjects.BitmapText;
  private panelLines!: Phaser.GameObjects.Text;
  private panelTap!: Phaser.GameObjects.Text;
  private tapPill!: Phaser.GameObjects.Graphics;
  private toast!: Phaser.GameObjects.BitmapText;
  private toastSub!: Phaser.GameObjects.BitmapText;
  private anchor: { id: number; x: number; y: number } | null = null;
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
    registerPixelFont(this);
    const small = flow.preview;
    this.levelText = pixel(this, '', small ? 2 : 3, PALETTE.gold);
    this.movesText = pixel(this, '', small ? 2 : 3, 0xeaf4e6).setOrigin(1, 0);
    this.nameText = label(this, 0, 0, '', { fontSize: '15px', fontStyle: '700', color: '#9fc9b8' });
    this.parText = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '700', color: '#7fa898' }).setOrigin(1, 0);
    this.panel = this.add.graphics();
    this.panelTitle = pixel(this, 'GREENHOUSE', 4, PALETTE.gold).setOrigin(0.5, 0);
    this.panelScore = pixel(this, '', 3, 0xeaf4e6).setOrigin(0.5, 0);
    this.panelLines = label(this, 0, 0, '', { fontSize: '15px', fontStyle: '600', color: '#d9e8d3', align: 'center' }).setOrigin(0.5, 0);
    this.tapPill = this.add.graphics();
    this.tapPill.fillStyle(PALETTE.gold, 1).fillRoundedRect(-92, -22, 184, 44, 22);
    this.tapPill.lineStyle(3, 0xffffff, 0.9).strokeRoundedRect(-92, -22, 184, 44, 22);
    this.panelTap = label(this, 0, 0, '', { fontSize: '18px', fontStyle: '800', color: '#0d1a17' }).setOrigin(0.5);
    this.toast = pixel(this, 'CLEAR!', small ? 3 : 5, PALETTE.leaf).setOrigin(0.5, 0.5).setAlpha(0);
    this.toastSub = pixel(this, '', 2, 0xeaf4e6).setOrigin(0.5, 0).setAlpha(0);
    if (!small) {
      this.tweens.add({ targets: [this.panelTap, this.tapPill], scale: 1.08, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const press = (e: string) => () => bus.emit(e);
      this.buttons = [
        new Button(this, 'Undo', press('undo')),
        new Button(this, 'Restart', press('restart')),
        new Button(this, 'Levels', () => this.openSelect(true)),
      ];
      this.select = new LevelSelect(this, this.ctx, (i) => {
        this.openSelect(false);
        bus.emit('goto', i);
      }, () => this.openSelect(false));
      this.wireInput();
    }
    const offFlow = flow.on((phase) => {
      if (phase === 'over') {
        this.overAt = this.time.now;
        this.overDirty = true;
      }
      this.openSelect(false);
      this.refresh();
    });
    const onCleared = (level: number, moves: number): void => this.flash(level, moves);
    bus.on('cleared', onCleared);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      offFlow();
      bus.off('cleared', onCleared);
    });
    onResize(this, (s) => {
      this.size = s;
      this.refresh();
    });
  }

  private wireInput(): void {
    const { flow, pad } = this.ctx;
    this.input.keyboard?.on('keydown-L', () => flow.phase === 'play' && this.openSelect(!this.select.isOpen));
    this.input.keyboard?.on('keydown-ESC', () => this.openSelect(false));
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => {
      if (flow.phase !== 'play') {
        if (flow.phase === 'attract' || this.time.now - this.overAt > 600) flow.play();
        return;
      }
      if (over.length > 0 || this.select.isOpen) return;
      const c = pointerCss(this, p);
      this.anchor = { id: p.id, x: c.x, y: c.y };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.swipe(p));
    const end = (p: Phaser.Input.Pointer): void => {
      if (this.anchor?.id === p.id) {
        this.anchor = null;
        pad.held = null;
      }
    };
    this.input.on('pointerup', end);
    this.input.on('pointerupoutside', end);
  }

  /** A drag past the threshold holds a direction; the anchor trails the finger so turns are easy. */
  private swipe(p: Phaser.Input.Pointer): void {
    const a = this.anchor;
    if (!a || a.id !== p.id) return;
    const c = pointerCss(this, p);
    const dx = c.x - a.x;
    const dy = c.y - a.y;
    const reach = Math.max(Math.abs(dx), Math.abs(dy));
    if (reach < SWIPE) {
      this.ctx.pad.held = null;
      return;
    }
    const dir: Dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : 'U';
    this.ctx.pad.held = dir;
    const trail = SWIPE * 1.2;
    if (Math.abs(dx) > trail) a.x = c.x - Math.sign(dx) * trail;
    if (Math.abs(dy) > trail) a.y = c.y - Math.sign(dy) * trail;
  }

  private openSelect(on: boolean): void {
    if (!this.select) return;
    this.select.show(on);
    this.ctx.pad.held = null;
    this.anchor = null;
  }

  /** The "level cleared" flash: a pixel word and how the moves compare with par. */
  private flash(level: number, moves: number): void {
    const par = LEVELS[level]!.par;
    this.toast.setText(moves <= par ? 'PERFECT!' : 'CLEAR!');
    this.toastSub.setText(`${moves} MOVES  PAR ${par}`).setVisible(!this.ctx.flow.preview);
    const y = this.ctx.insets.top + Math.max(80, this.size.height - this.ctx.insets.top - this.ctx.insets.bottom) / 2;
    this.toast.setPosition(this.size.width / 2, y).setScale(this.ctx.flow.preview ? 3 : 5);
    this.toastSub.setPosition(this.size.width / 2, y + (this.ctx.flow.preview ? 14 : 32));
    this.tweens.killTweensOf([this.toast, this.toastSub]);
    this.toast.setAlpha(1).setY(y + 10);
    this.toastSub.setAlpha(1);
    this.tweens.add({ targets: this.toast, y, duration: 260, ease: 'Back.easeOut' });
    this.tweens.add({ targets: [this.toast, this.toastSub], alpha: 0, delay: 950, duration: 300 });
  }

  /** Lays out for the current phase and size, and tells the world how much room is left. */
  private refresh(): void {
    const { flow, insets, bus } = this.ctx;
    const s = this.size;
    if (!s.width) return;
    const card = flow.preview;
    const phase = flow.phase;
    const panelOn = !card && phase !== 'play';
    const top = card ? CARD_TOP : TOP_H;
    const bottom = card ? 0 : phase === 'play' ? BAR_H : PANEL_H + 12;
    const m = card ? 8 : 14;
    const px = card || s.width < 460 ? 2 : 3;
    this.levelText.setScale(px).setPosition(m, card ? 6 : 10);
    this.movesText.setScale(px).setPosition(s.width - m, card ? 6 : 10);
    this.nameText.setPosition(m, 40).setVisible(!card && phase === 'play');
    this.parText.setPosition(s.width - m, 40).setVisible(!card && phase === 'play');
    const barOn = !card && phase === 'play';
    const bw = Math.min(104, (s.width - 2 * m - 20) / 3);
    const total = bw * 3 + 20;
    this.buttons.forEach((b, i) => {
      b.setVisible(barOn);
      b.place((s.width - total) / 2 + i * (bw + 10), s.height - BAR_H + 12, bw, 50);
    });
    this.drawPanel(panelOn);
    this.select?.layout(s);
    if (insets.top !== top || insets.bottom !== bottom) {
      insets.top = top;
      insets.bottom = bottom;
      bus.emit('layout');
    }
  }

  private drawPanel(on: boolean): void {
    const s = this.size;
    const { flow, status } = this.ctx;
    this.panel.clear().setVisible(on);
    for (const o of [this.panelTitle, this.panelScore, this.panelLines, this.panelTap, this.tapPill]) o.setVisible(on);
    if (!on) return;
    const w = Math.min(s.width - 24, 420);
    const x = (s.width - w) / 2;
    const y = s.height - PANEL_H - 12;
    this.panel.fillStyle(PALETTE.panel, 0.93).fillRoundedRect(x, y, w, PANEL_H, 16);
    this.panel.lineStyle(2, PALETTE.line, 1).strokeRoundedRect(x, y, w, PANEL_H, 16);
    const touch = this.sys.game.device.input.touch;
    const over = flow.phase === 'over';
    this.panelTitle.setText(over ? 'IN BLOOM' : 'GREENHOUSE').setPosition(s.width / 2, y + 16);
    this.panelScore.setVisible(over).setText(`SCORE ${status.score}`).setPosition(s.width / 2, y + 60);
    const best = flow.best;
    const lines = over
      ? [status.isNew ? 'A new best!' : best != null ? `Best ${best}` : '', 'Every pot is on its sunny tile.']
      : [
          'Push every pot onto a sunlit tile.',
          touch ? 'Swipe to move. Hold a swipe to keep going.' : 'Arrows or WASD to move, Z to undo, R to restart.',
          best != null ? `Best ${best}` : '',
        ];
    this.panelLines.setWordWrapWidth(w - 32).setText(lines.filter(Boolean).join('\n')).setPosition(s.width / 2, y + (over ? 96 : 66));
    this.panelTap.setText(over ? (touch ? 'Tap to play again' : 'Click to play again') : touch ? 'Tap to play' : 'Click to play');
    this.panelTap.setPosition(s.width / 2, y + PANEL_H - 32);
    this.tapPill.setPosition(s.width / 2, y + PANEL_H - 32);
  }

  override update(): void {
    const { status, flow } = this.ctx;
    const text = `${status.level}|${status.moves}|${status.par}|${status.home}|${status.pots}|${flow.phase}`;
    if (this.overDirty) {
      this.overDirty = false;
      this.refresh();
    }
    if (text === this.shown) return;
    this.shown = text;
    const n = String(status.level + 1).padStart(2, '0');
    this.levelText.setText(flow.preview ? `LEVEL ${n}` : `LV ${n}/${LEVELS.length}`);
    this.movesText.setText(`MOVES ${status.moves}`);
    this.nameText.setText(`${status.name}  ${status.home}/${status.pots} potted`);
    this.parText.setText(`par ${status.par}`);
  }
}
