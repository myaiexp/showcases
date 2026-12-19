// Trolley, cable (a chain of Matter constraint links) and the sensor hook
import type * as Phaser from 'phaser';
import type { Box } from './boxes.ts';
import { BOX_H } from './textures.ts';

export const CABLE_LEN = 110;
const LINKS = 7;
const SEG = CABLE_LEN / LINKS;

export class Crane {
  /** Where the trolley sits (tweened by the scene, applied to the static body each physics step). */
  x = 0;
  y = -190;
  readonly hook: MatterJS.BodyType;
  held: Box | null = null;
  private scene: Phaser.Scene;
  private trolley: MatterJS.BodyType;
  private links: MatterJS.BodyType[] = [];
  private hold: MatterJS.ConstraintType | null = null;
  private line: Phaser.GameObjects.Graphics;
  private trolleyImg: Phaser.GameObjects.Image;
  private hookImg: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    const m = scene.matter;
    // Nothing on the cable collides with anything: category 4, mask 0.
    const ghost = { category: 4, mask: 0 };
    this.trolley = m.add.rectangle(0, this.y, 20, 10, { isStatic: true, collisionFilter: ghost, label: 'trolley' });
    let prev = this.trolley;
    for (let i = 1; i <= LINKS; i++) {
      const last = i === LINKS;
      // Dense links keep the heavy container from stretching the chain.
      const link = m.add.circle(0, this.y + SEG * i, last ? 4 : 3, {
        density: 0.02,
        frictionAir: 0.0005,
        sleepThreshold: 0,
        collisionFilter: ghost,
        isSensor: last,
        label: last ? 'hook' : 'link',
      });
      m.add.constraint(prev, link, SEG, 1, { damping: 0 });
      this.links.push(link);
      prev = link;
    }
    this.hook = prev;
    this.line = scene.add.graphics().setDepth(9);
    this.trolleyImg = scene.add.image(0, 0, 'hc-trolley').setDepth(10);
    this.hookImg = scene.add.image(0, 0, 'hc-hook').setDepth(9);
  }

  /** Applies the trolley's position to its body, as the physics world's step begins. */
  apply(): void {
    this.scene.matter.body.setPosition(this.trolley, { x: this.x, y: this.y }, true);
  }

  /**
   * Hangs `box` from the hook with the cable swung out `angle` radians (sign picks the side),
   * at rest, and holds the container level until release().
   */
  arm(box: Box, angle: number): void {
    const b = this.scene.matter.body;
    this.links.forEach((l, i) => {
      const r = SEG * (i + 1);
      b.setPosition(l, { x: this.x + r * Math.sin(angle), y: this.y + r * Math.cos(angle) });
      b.setVelocity(l, { x: 0, y: 0 });
      b.setAngularVelocity(l, 0);
    });
    box.img.setPosition(this.hook.position.x, this.hook.position.y + BOX_H / 2).setAngle(0);
    box.img.setVelocity(0, 0).setAngularVelocity(0);
    b.setInertia(box.body, Infinity);
    this.hold = this.scene.matter.add.constraint(this.hook, box.body, 0, 1, { pointB: { x: 0, y: -BOX_H / 2 } });
    this.held = box;
  }

  /** Lets the container go: it keeps the swing's velocity and its normal inertia. */
  release(): Box | null {
    const box = this.held;
    if (!box) return null;
    if (this.hold) this.scene.matter.world.removeConstraint(this.hold);
    this.hold = null;
    this.held = null;
    this.scene.matter.body.setInertia(box.body, box.inertia);
    box.state = 'fall';
    return box;
  }

  /** Forgets the held container without releasing it (a round reset). */
  drop(): void {
    if (this.hold) this.scene.matter.world.removeConstraint(this.hold);
    this.hold = null;
    this.held = null;
  }

  /** Redraws the cable and moves the trolley and hook sprites. */
  draw(alpha: number): void {
    const g = this.line.clear().setAlpha(alpha);
    g.lineStyle(2, 0x1c232d, 1).beginPath().moveTo(this.x, this.y);
    for (const l of this.links) g.lineTo(l.position.x, l.position.y);
    g.strokePath();
    g.lineStyle(1, 0xf2c230, 0.8).beginPath().moveTo(this.x + 1, this.y);
    for (const l of this.links) g.lineTo(l.position.x + 1, l.position.y);
    g.strokePath();
    this.trolleyImg.setPosition(this.x, this.y - 4).setAlpha(alpha);
    this.hookImg.setPosition(this.hook.position.x, this.hook.position.y + 3).setAlpha(alpha);
    if (this.held) this.hookImg.setPosition(this.hook.position.x, this.hook.position.y + 2);
  }
}
