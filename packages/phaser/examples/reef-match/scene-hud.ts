// The HUD scene: goals and score panel (a score strip in a card), banners, title and over panels, in CSS pixels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Rect, type Screen } from '../../shared/game/view.ts';
import { CREATURE, type GameCtx, INK, layoutOf } from './consts.ts';
import { type Goal, goalValue } from './levels.ts';
import { Overlay, num, overLines } from './overlays.ts';

interface GoalRow {
  icon: Phaser.GameObjects.Image;
  text: Phaser.GameObjects.Text;
  bar: Phaser.GameObjects.Graphics;
}

export class Hud extends Phaser.Scene {
  private g: GameCtx;
  private panel!: Phaser.GameObjects.Graphics;
  private small!: Phaser.GameObjects.Text;
  private name!: Phaser.GameObjects.Text;
  private moves!: Phaser.GameObjects.Text;
  private score!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private rows: GoalRow[] = [];
  private overlay!: Overlay;
  private screen!: Screen;
  private shown: 'title' | 'over' | null = null;
  private unsub: (() => void)[] = [];

  constructor(g: GameCtx) {
    super('hud');
    this.g = g;
  }

  create(): void {
    hudCamera(this);
    const pre = this.g.flow.preview;
    this.panel = this.add.graphics();
    this.small = label(this, 0, 0, '', { fontSize: '13px', fontStyle: '800', color: '#7fb6c8' });
    this.name = label(this, 0, 0, '', { fontSize: '20px', fontStyle: '800' });
    this.moves = label(this, 0, 0, '', { fontSize: '34px', fontStyle: '900', color: '#ffe27a' });
    this.score = label(this, 0, 0, '', { fontSize: pre ? '16px' : '26px', fontStyle: '900' });
    this.banner = label(this, 0, 0, '', { fontSize: '30px', fontStyle: '900', stroke: '#06222f', strokeThickness: 7, align: 'center' }).setOrigin(0.5).setAlpha(0);
    for (let n = 0; n < 3; n++) {
      this.rows.push({
        icon: this.add.image(0, 0, 'reef-c0').setVisible(false),
        text: label(this, 0, 0, '', { fontSize: '17px', fontStyle: '800' }),
        bar: this.add.graphics(),
      });
    }
    this.overlay = new Overlay(this);
    this.banner.setDepth(10);

    const bus = this.g.bus;
    const onState = (): void => this.refresh();
    const onBanner = (t: string): void => this.say(t);
    const onOver = (): void => this.showOver();
    bus.on('state', onState).on('banner', onBanner).on('over', onOver);
    this.unsub.push(this.g.flow.on(() => this.phase()));
    const stop = (): void => {
      bus.off('state', onState).off('banner', onBanner).off('over', onOver);
      for (const f of this.unsub.splice(0)) f();
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
    this.events.once(Phaser.Scenes.Events.DESTROY, stop);
    this.input.on('pointerdown', () => {
      const f = this.g.flow;
      if (!this.overlay.visible || f.preview) return;
      if (f.phase === 'over' && this.time.now - this.overlay.shownAt < 600) return;
      f.play();
    });
    onResize(this, (s) => {
      this.screen = s;
      this.refresh();
      this.phase();
    });
  }

  private phase(): void {
    const f = this.g.flow;
    if (f.preview) return;
    if (f.phase === 'attract') {
      if (this.shown !== 'title') this.showTitle();
    } else if (f.phase === 'play') {
      this.shown = null;
      this.overlay.hide();
    }
  }

  private area(): Rect {
    return layoutOf(this.screen, this.g.flow.preview).board;
  }

  private showTitle(): void {
    const touch = this.sys.game.device.input.touch;
    const best = this.g.flow.best;
    this.shown = 'title';
    this.overlay.show(
      this.screen,
      this.area(),
      'Reef',
      [
        'Line up three or more creatures before the moves run out.',
        touch ? 'Drag a creature toward its neighbour.' : 'Drag a creature toward a neighbour, or press arrows to move, space to pick, arrows to swap.',
        'Four make a current, five a whirlpool, an L or T a bubble bomb.',
        ...(best != null ? [`Best ${num(best)}`] : []),
      ],
      touch ? 'Tap to play' : 'Click to play',
    );
  }

  private showOver(): void {
    const r = this.g.hud.result;
    if (!r) return;
    const { lines, big } = overLines(r);
    this.shown = 'over';
    this.overlay.show(this.screen, this.area(), 'Tide is out', lines, this.sys.game.device.input.touch ? 'Tap to play again' : 'Click to play again', big);
  }

  private say(text: string): void {
    if (this.g.flow.preview) return;
    this.tweens.killTweensOf(this.banner);
    this.banner.setText(text).setAlpha(1).setScale(0.8);
    this.tweens.add({ targets: this.banner, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 1200, duration: 500 });
  }

  private refresh(): void {
    const { level, progress } = this.g.hud;
    this.name.setText(level.name);
    this.small.setText(`LEVEL ${level.n}`);
    this.moves.setText(String(progress.movesLeft)).setColor(progress.movesLeft <= 3 ? '#ff7a6a' : '#ffe27a');
    this.score.setText(this.g.flow.preview ? num(progress.score) : `Score ${num(progress.score)}`);
    this.layout();
  }

  /** Lays the panel out from the screen edges: beside the pool in landscape, above it in portrait. */
  private layout(): void {
    const { level, progress } = this.g.hud;
    const pre = this.g.flow.preview;
    const l = layoutOf(this.screen, pre);
    const p = l.panel;
    this.panel.clear();
    for (const r of this.rows) {
      r.bar.clear();
      r.icon.setVisible(false);
      r.text.setVisible(false);
    }
    for (const t of [this.small, this.name, this.moves]) t.setVisible(!pre);
    if (pre) {
      this.score.setOrigin(0.5).setPosition(p.width / 2, p.height / 2);
      return;
    }
    this.banner.setPosition(l.board.x + l.board.width / 2, l.board.y + 56).setWordWrapWidth(l.board.width - 20);
    this.panel.fillStyle(INK, 0.86).fillRoundedRect(p.x + 6, p.y + 6, p.width - 12, p.height - 12, 18);
    this.panel.lineStyle(2, 0xd1ad72, 0.9).strokeRoundedRect(p.x + 6, p.y + 6, p.width - 12, p.height - 12, 18);
    const pad = 20;
    this.score.setOrigin(0, 0);
    const goals = level.goals;
    if (l.landscape) {
      this.small.setText(`LEVEL ${level.n}`).setPosition(pad, 22);
      this.name.setPosition(pad, 40);
      this.moves.setOrigin(0, 0).setPosition(pad, 76);
      this.score.setPosition(pad, 126);
      goals.forEach((gl, i) => this.placeGoal(i, gl, pad, 184 + i * 56, p.width - pad * 2));
    } else {
      this.small.setPosition(pad, 14);
      this.name.setPosition(pad, 30);
      this.moves.setOrigin(1, 0).setPosition(p.width - pad, 12);
      this.score.setPosition(pad, 58);
      const gw = (p.width - pad * 2) / Math.max(1, goals.length);
      goals.forEach((gl, i) => this.placeGoal(i, gl, pad + i * gw, 86, gw - 8));
    }
    void progress;
  }

  private placeGoal(i: number, gl: Goal, x: number, y: number, w: number): void {
    const row = this.rows[i]!;
    const done = goalValue(gl, this.g.hud.progress);
    const v = done / gl.n;
    row.icon.setTexture(gl.type === 'collect' ? `reef-c${gl.kind}` : 'reef-sand').setPosition(x + 14, y + 14).setScale(gl.type === 'collect' ? 0.3 : 0.38).setVisible(true);
    row.text.setText(`${done}/${gl.n}`).setColor(v >= 1 ? '#7dffc0' : '#ffffff').setPosition(x + 36, y + 1).setVisible(true);
    row.bar.fillStyle(0x0d5870, 1).fillRoundedRect(x + 36, y + 25, w - 36, 6, 3);
    if (v > 0) row.bar.fillStyle(v >= 1 ? 0x7dffc0 : CREATURE[gl.type === 'collect' ? gl.kind : 1]!, 1).fillRoundedRect(x + 36, y + 25, Math.max(6, (w - 36) * v), 6, 3);
  }
}
