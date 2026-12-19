// Hedgerow's plots: one slot per plot holding a defender sprite, its honey puddle and the zone that takes drops and taps
import * as Phaser from 'phaser';
import type { Pt } from './garden.ts';
import { statOf, type Kind } from './defenders.ts';
import { defKey, K } from './textures.ts';

export const ZONE_R = 48;
const SPRITE = 0.8;

export class Slot {
  readonly index: number;
  readonly pos: Pt;
  readonly zone: Phaser.GameObjects.Zone;
  readonly ring: Phaser.GameObjects.Image;
  readonly img: Phaser.GameObjects.Image;
  readonly puddle: Phaser.GameObjects.Arc;
  kind: Kind | null = null;
  level = 0;
  cd = 0;

  constructor(scene: Phaser.Scene, index: number, pos: Pt, interactive: boolean) {
    this.index = index;
    this.pos = pos;
    this.ring = scene.add.image(pos.x, pos.y, 'hr-plot').setScale(1 / 3).setDepth(2);
    this.puddle = scene.add.circle(pos.x, pos.y, 60, 0xf2b632, 0.16).setStrokeStyle(2, 0xffc94a, 0.35).setDepth(3).setVisible(false);
    this.img = scene.add.image(pos.x, pos.y - 6, defKey('thorn', 0)).setScale(SPRITE / K).setDepth(10 + pos.y / 1000).setVisible(false);
    this.zone = scene.add.zone(pos.x, pos.y, ZONE_R * 2, ZONE_R * 2).setData('plot', index);
    // Not setCircleDropZone: it centres the circle on the zone's top-left corner, which a zone's
    // centred origin then shifts a whole radius up and left. Centre it in the 2r box instead.
    if (interactive) this.zone.setDropZone(new Phaser.Geom.Circle(ZONE_R, ZONE_R, ZONE_R), Phaser.Geom.Circle.Contains);
  }

  get free(): boolean {
    return this.kind === null;
  }

  set(kind: Kind, level: number): void {
    this.kind = kind;
    this.level = level;
    this.img.setTexture(defKey(kind, level)).setVisible(true);
    this.puddle.setVisible(kind === 'honey').setRadius(statOf(kind, level).range);
  }

  clear(): void {
    this.kind = null;
    this.level = 0;
    this.cd = 0;
    this.img.setVisible(false);
    this.puddle.setVisible(false);
  }
}

/** Gold pips under each defender, one per level reached. */
export function drawPips(g: Phaser.GameObjects.Graphics, slots: Slot[]): void {
  g.clear();
  for (const s of slots) {
    if (!s.kind) continue;
    for (let i = 0; i <= s.level; i++) g.fillStyle(0xffd166, 1).fillCircle(s.pos.x - s.level * 5 + i * 10, s.pos.y + 30, 3.2);
  }
}
