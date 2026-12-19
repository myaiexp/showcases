// Hedgerow's upgrade popover: a Container with the defender's name, an upgrade button and a sell button, sized in CSS px
import * as Phaser from 'phaser';
import { DEFS, MAX_LEVEL } from './defenders.ts';
import { sellValue, upgradeCost } from './economy.ts';
import { label } from '../../shared/game/text.ts';
import { screenOf, type Rect } from '../../shared/game/view.ts';
import type { Slot } from './defender.ts';

const W = 200;
const H = 156;
const BTN_H = 48;

export class Popover {
  slot: Slot | null = null;
  private box: Phaser.GameObjects.Container;
  private title: Phaser.GameObjects.Text;
  private sub: Phaser.GameObjects.Text;
  private upBg: Phaser.GameObjects.Rectangle;
  private upText: Phaser.GameObjects.Text;
  private sellBg: Phaser.GameObjects.Rectangle;
  private sellText: Phaser.GameObjects.Text;
  private seeds = 0;

  constructor(scene: Phaser.Scene, onUpgrade: (plot: number) => void, onSell: (plot: number) => void) {
    const { res } = screenOf(scene);
    const bg = scene.add.graphics();
    bg.fillStyle(0x1a2616, 0.96).fillRoundedRect(0, 0, W, H, 14).lineStyle(2, 0x6f9a52, 1).strokeRoundedRect(0, 0, W, H, 14);
    this.title = label(scene, 14, 10, '', { fontSize: '17px', fontStyle: '900', color: '#f6efd8', resolution: res });
    this.sub = label(scene, 14, 32, '', { fontSize: '13px', fontStyle: '700', color: '#a9c79a', resolution: res });
    this.upBg = scene.add.rectangle(W / 2, 74, W - 20, BTN_H, 0x5aa04a).setStrokeStyle(2, 0xb5e49a).setInteractive();
    this.upText = label(scene, W / 2, 74, '', { fontSize: '17px', fontStyle: '900', color: '#10200c', resolution: res }).setOrigin(0.5);
    this.sellBg = scene.add.rectangle(W / 2, 74 + BTN_H + 6, W - 20, BTN_H, 0xd9a441).setStrokeStyle(2, 0xffe19a).setInteractive();
    this.sellText = label(scene, W / 2, 74 + BTN_H + 6, '', { fontSize: '17px', fontStyle: '900', color: '#2a1a00', resolution: res }).setOrigin(0.5);
    this.box = scene.add.container(0, 0, [bg, this.title, this.sub, this.upBg, this.upText, this.sellBg, this.sellText]).setDepth(60).setVisible(false);
    this.enable(false);
    this.upBg.on('pointerup', () => this.slot && this.canUp() && onUpgrade(this.slot.index));
    this.sellBg.on('pointerup', () => this.slot && onSell(this.slot.index));
  }

  get open(): boolean {
    return this.box.visible;
  }

  /** True when a pointer-down landed on the popover's buttons or body. */
  owns(objects: Phaser.GameObjects.GameObject[]): boolean {
    return objects.includes(this.upBg) || objects.includes(this.sellBg);
  }

  private canUp(): boolean {
    const s = this.slot;
    if (!s?.kind) return false;
    const price = upgradeCost(s.kind, s.level);
    return price !== null && this.seeds >= price;
  }

  /** Hidden buttons must not take input: an invisible button over a plot would swallow its drops. */
  private enable(on: boolean): void {
    for (const b of [this.upBg, this.sellBg]) if (b.input) b.input.enabled = on;
  }

  show(slot: Slot, seeds: number, zoom: number, rect: Rect): void {
    this.slot = slot;
    this.enable(true);
    this.box.setVisible(true);
    this.place(zoom, rect);
    this.refresh(seeds);
  }

  hide(): void {
    this.slot = null;
    this.enable(false);
    this.box.setVisible(false);
  }

  /** Keeps the popover the same size on screen, above its plot or below when the garden's top is near. */
  place(zoom: number, rect: Rect): void {
    const s = this.slot;
    if (!s) return;
    const k = 1 / zoom;
    const w = W * k;
    const h = H * k;
    const x = Phaser.Math.Clamp(s.pos.x - w / 2, rect.x, rect.x + rect.width - w);
    const above = s.pos.y - 46 * k - h;
    const y = above >= rect.y - 10 * k ? above : s.pos.y + 46 * k;
    this.box.setScale(k).setPosition(x, Math.min(y, rect.y + rect.height - h));
  }

  refresh(seeds: number): void {
    this.seeds = seeds;
    const s = this.slot;
    if (!s?.kind) return;
    const price = upgradeCost(s.kind, s.level);
    this.title.setText(DEFS[s.kind].name);
    this.sub.setText(`Level ${s.level + 1} of ${MAX_LEVEL + 1}`);
    const ok = this.canUp();
    this.upText.setText(price === null ? 'Fully grown' : `Upgrade  ${price}`);
    this.upBg.setFillStyle(price === null ? 0x3b4a33 : ok ? 0x5aa04a : 0x4a5a42, 1).setAlpha(ok ? 1 : 0.6);
    this.upText.setColor(ok ? '#10200c' : '#b6c4ac');
    this.sellText.setText(`Sell  +${sellValue(s.kind, s.level)}`);
  }
}
