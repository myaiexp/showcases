// The HUD scene: lives, seeds, wave, speed and next-wave buttons in a top bar, plus the title and game-over panels
import * as Phaser from 'phaser';
import { label } from '../../shared/game/text.ts';
import { hudCamera, onResize, type Screen } from '../../shared/game/view.ts';
import { PAL, type GameCtx } from './consts.ts';
import { barHeight } from './layout.ts';
import { Panels } from './panels.ts';

class Button {
  readonly bg: Phaser.GameObjects.Graphics;
  readonly text: Phaser.GameObjects.Text;
  readonly zone: Phaser.GameObjects.Zone;
  private w = 0;
  private h = 44;

  constructor(scene: Phaser.Scene, size: string, onTap: () => void) {
    this.bg = scene.add.graphics();
    this.text = label(scene, 0, 0, '', { fontSize: size, fontStyle: '900', color: PAL.ink }).setOrigin(0.5);
    this.zone = scene.add.zone(0, 0, 10, 10).setInteractive();
    this.zone.on('pointerdown', onTap);
  }

  draw(cx: number, cy: number, w: number, fillCol: number, text: string, textCol: string): void {
    this.w = w;
    this.bg.clear().fillStyle(fillCol, 1).fillRoundedRect(cx - w / 2, cy - this.h / 2, w, this.h, 22);
    this.text.setText(text).setColor(textCol).setPosition(cx, cy);
    this.zone.setPosition(cx, cy).setSize(w, this.h);
    if (this.zone.input) this.zone.input.hitArea.setTo(0, 0, w, this.h);
  }

  show(on: boolean): void {
    for (const o of [this.bg, this.text, this.zone]) o.setVisible(on);
    if (this.zone.input) this.zone.input.enabled = on;
  }
}

export class Hud extends Phaser.Scene {
  private g: GameCtx;
  private s: Screen = { width: 0, height: 0, res: 1 };
  private bar!: Phaser.GameObjects.Graphics;
  private heart!: Phaser.GameObjects.Image;
  private coin!: Phaser.GameObjects.Image;
  private lives!: Phaser.GameObjects.Text;
  private seeds!: Phaser.GameObjects.Text;
  private wave!: Phaser.GameObjects.Text;
  private info!: Phaser.GameObjects.Text;
  private ff!: Button;
  private next!: Button;
  private panels!: Panels;
  private shown = '';
  private lastSeeds = -1;

  constructor(g: GameCtx) {
    super('hud');
    this.g = g;
  }

  create(): void {
    hudCamera(this);
    const pre = this.g.stage.preview;
    const big = pre ? '15px' : '24px';
    this.bar = this.add.graphics();
    this.heart = this.add.image(0, 0, 'hr-heart').setScale((pre ? 0.6 : 0.9) / 3);
    this.coin = this.add.image(0, 0, 'hr-seed').setScale((pre ? 0.6 : 0.85) / 3).setVisible(!pre);
    this.lives = label(this, 0, 0, '', { fontSize: big, fontStyle: '900', color: PAL.cream }).setOrigin(0, 0.5);
    this.seeds = label(this, 0, 0, '', { fontSize: big, fontStyle: '900', color: PAL.gold }).setOrigin(0, 0.5);
    this.wave = label(this, 0, 0, '', { fontSize: pre ? '13px' : '18px', fontStyle: '800', color: PAL.cream }).setOrigin(0, 0.5);
    this.info = label(this, 0, 0, '', { fontSize: '15px', fontStyle: '700', color: '#a9c79a' }).setOrigin(0, 0.5);
    this.ff = new Button(this, '17px', () => this.g.bus.emit('ff'));
    this.next = new Button(this, '17px', () => this.g.bus.emit('next'));
    this.panels = new Panels(this);
    const bus = this.g.bus;
    const onState = (): void => this.refresh();
    bus.on('state', onState);
    const off = this.g.flow.on(() => this.refresh());
    const stop = (): void => {
      bus.off('state', onState);
      off();
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stop);
    this.events.once(Phaser.Scenes.Events.DESTROY, stop);
    this.input.on('pointerdown', () => {
      const f = this.g.flow;
      if (f.preview || !this.panels.visible) return;
      if (f.phase === 'attract' || (f.phase === 'over' && this.time.now - this.panels.shownAt > 700)) f.play();
    });
    onResize(this, (s) => {
      this.s = s;
      this.shown = '';
      this.refresh();
    });
  }

  private refresh(): void {
    if (!this.s.width) return;
    const { hud: h, flow } = this.g;
    const pre = flow.preview;
    const w = this.s.width;
    const narrow = !pre && w < 560;
    const bh = barHeight(w, pre);
    const mid = pre ? bh / 2 : narrow ? 24 : bh / 2;
    this.bar.clear().fillStyle(PAL.bar, 1).fillRect(0, 0, w, bh).fillStyle(PAL.barEdge, 1).fillRect(0, bh - 3, w, 3);
    this.heart.setPosition(16, mid);
    this.lives.setText(String(h.lives)).setPosition(32, mid).setColor(h.lives <= 2 ? '#ff7a8a' : PAL.cream);
    const sx = pre ? w / 2 - 20 : 32 + this.lives.width + 22;
    this.coin.setPosition(sx, mid);
    this.seeds.setText(pre ? `Score ${h.score}` : String(h.seeds)).setPosition(pre ? w - 12 - 78 : sx + 16, mid);
    if (pre) this.seeds.setX(w - 12 - this.seeds.width);
    this.wave.setText(pre ? `Wave ${Math.max(1, h.wave)}` : h.wave ? `Wave ${h.wave}` : 'Get ready');
    this.wave.setPosition(pre ? 62 : narrow ? w - 14 - this.wave.width : Math.max(this.seeds.x + this.seeds.width + 28, w / 2 - 150), mid);
    const showButtons = !pre && flow.phase === 'play';
    this.ff.show(showButtons);
    this.next.show(showButtons && h.phase !== 'wave');
    const row2 = narrow ? 70 : mid;
    const right = w - 12;
    const waving = h.phase === 'wave';
    this.info.setVisible(showButtons && waving);
    if (showButtons) {
      this.ff.draw(right - 36, row2, 72, h.ff > 1 ? 0xffd166 : 0xcfe0c0, `${h.ff}\u00d7`, PAL.ink);
      const text = h.phase === 'prep' ? `Start wave 1  ${h.countdown}` : `Next wave  ${h.countdown}`;
      const nw = narrow ? w - 24 - 72 - 10 : 164;
      this.next.draw(narrow ? 12 + nw / 2 : right - 82 - nw / 2, row2, nw, 0x8fd16a, text, PAL.ink);
      this.info.setText(`${h.left} beetles left`).setPosition(narrow ? 14 : this.wave.x + this.wave.width + 22, row2);
    }
    if (h.seeds !== this.lastSeeds && !pre) {
      this.lastSeeds = h.seeds;
      this.tweens.add({ targets: this.seeds, scale: { from: 1.15, to: 1 }, duration: 160 });
    }
    this.panelsFor(pre, bh);
  }

  private panelsFor(pre: boolean, bh: number): void {
    const f = this.g.flow;
    const key = pre ? '' : f.phase === 'over' ? 'over' : f.phase === 'attract' ? 'attract' : '';
    if (key === this.shown || (key === 'over' && !this.g.hud.result)) return;
    this.shown = key;
    if (key === 'attract') this.panels.attract(this.s, bh, f.best);
    else if (key === 'over' && this.g.hud.result) this.panels.over(this.s, bh, this.g.hud.result);
    else this.panels.hide();
  }
}
