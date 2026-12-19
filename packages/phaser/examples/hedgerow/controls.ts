// Hedgerow's pointer wiring: drag a tray icon onto a plot, tap a defender for its popover, hover for its range
import * as Phaser from 'phaser';
import type { Slot } from './defender.ts';
import { statOf, type Kind } from './defenders.ts';
import type { Human } from './input.ts';
import type { Layout } from './layout.ts';
import { Popover } from './popover.ts';
import { K } from './textures.ts';
import { screenOf } from '../../shared/game/view.ts';
import type { Tray } from './tray.ts';

/** What the controls need to ask the world. */
export interface Host {
  playing(): boolean;
  seeds(): number;
  layout(): Layout;
}

export class Controls {
  readonly pop: Popover;
  readonly range: Phaser.GameObjects.Arc;
  private scene: Phaser.Scene;
  private slots: Slot[];
  private tray: Tray;
  private human: Human;
  private host: Host;

  constructor(scene: Phaser.Scene, slots: Slot[], tray: Tray, human: Human, host: Host, interactive: boolean) {
    this.scene = scene;
    this.slots = slots;
    this.tray = tray;
    this.human = human;
    this.host = host;
    this.pop = new Popover(scene, (i) => human.push({ upgrade: i }), (i) => human.push({ sell: i }));
    this.range = scene.add.circle(0, 0, 100, 0xfff2a8, 0.12).setStrokeStyle(2, 0xfff2a8, 0.7).setDepth(30).setVisible(false);
    if (interactive) this.wire();
  }

  closePop(): void {
    this.pop.hide();
    this.range.setVisible(false);
  }

  showRange(x: number, y: number, r: number): void {
    this.range.setPosition(x, y).setRadius(r).setVisible(true);
  }

  private tap(slot: Slot, p: Phaser.Input.Pointer): void {
    if (!this.host.playing() || this.human.blocked(p) || p.getDistance() / screenOf(this.scene).res > 22) return;
    if (slot.free || this.pop.slot === slot) return this.closePop();
    const lay = this.host.layout();
    this.pop.show(slot, this.host.seeds(), lay.zoom, lay.rect);
    this.showRange(slot.pos.x, slot.pos.y, statOf(slot.kind!, slot.level).range);
  }

  private wire(): void {
    const inp = this.scene.input;
    for (const slot of this.slots) {
      slot.zone.on('pointerup', (p: Phaser.Input.Pointer) => this.tap(slot, p));
      slot.zone.on('pointerover', () => {
        if (this.host.playing() && !slot.free && !this.pop.open) this.showRange(slot.pos.x, slot.pos.y, statOf(slot.kind!, slot.level).range);
      });
      slot.zone.on('pointerout', () => !this.pop.open && this.range.setVisible(false));
    }
    inp.on('pointerdown', (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      const keep = this.pop.slot !== null && over.includes(this.pop.slot.zone);
      if (this.pop.open && !keep && !this.pop.owns(over)) this.closePop();
    });
    inp.on('dragstart', (p: Phaser.Input.Pointer, o: Phaser.GameObjects.Image) => {
      if (this.human.blocked(p)) return;
      o.setScale(1.12 / K);
      for (const s of this.slots) s.ring.setTint(s.free ? 0xfff2a8 : 0x8a8a8a);
    });
    inp.on('drag', (p: Phaser.Input.Pointer, o: Phaser.GameObjects.Image, x: number, y: number) => {
      if (!this.human.blocked(p)) o.setPosition(x, y);
    });
    inp.on('dragenter', (p: Phaser.Input.Pointer, o: Phaser.GameObjects.Image, z: Phaser.GameObjects.Zone) => {
      const s = this.slots[z.getData('plot') as number]!;
      if (s.free && !this.human.blocked(p)) this.showRange(s.pos.x, s.pos.y, statOf(o.getData('kind') as Kind, 0).range);
    });
    inp.on('dragleave', () => this.range.setVisible(false));
    inp.on('drop', (p: Phaser.Input.Pointer, o: Phaser.GameObjects.Image, z: Phaser.GameObjects.Zone) => {
      if (this.human.blocked(p)) return;
      this.human.push({ place: { kind: o.getData('kind') as Kind, plot: z.getData('plot') as number } });
    });
    inp.on('dragend', (_p: unknown, o: Phaser.GameObjects.Image) => {
      const h = this.tray.home[this.tray.icons.indexOf(o)]!;
      this.range.setVisible(false);
      for (const s of this.slots) s.ring.clearTint();
      this.scene.tweens.add({ targets: o, x: h.x, y: h.y, scale: 1 / K, duration: 170, ease: 'Back.easeOut' });
    });
  }
}
