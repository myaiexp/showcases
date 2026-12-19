// Pool of containers: Matter bodies made once, swapped in and out of the world
import type * as Phaser from 'phaser';
import { BOX_COLORS, boxKey } from './textures.ts';

export type BoxState = 'pool' | 'hang' | 'fall' | 'rest';

export interface Box {
  img: Phaser.Physics.Matter.Image;
  body: MatterJS.BodyType;
  /** The inertia the body was made with: it hangs level on infinite inertia and gets this back on release. */
  inertia: number;
  state: BoxState;
  /** x of the container this one is meant to land on (the barge's centre for the first). */
  supportX: number;
  /** Drop number, 0 for the first container. */
  index: number;
}

/** Most containers a round can hold: the harbour is full after this many. */
export const MAX_BOXES = 60;

export class BoxPool {
  readonly all: Box[] = [];
  private byId = new Map<number, Box>();
  private scene: Phaser.Scene;
  private taken = 0;

  constructor(scene: Phaser.Scene, count = MAX_BOXES) {
    this.scene = scene;
    for (let i = 0; i < count; i++) {
      const img = scene.matter.add.image(-4000, 0, boxKey(i), undefined, {
        label: 'box',
        density: 0.002,
        friction: 0.8,
        frictionStatic: 1,
        frictionAir: 0.0005,
        restitution: 0,
      });
      const body = img.body as MatterJS.BodyType;
      const box: Box = { img, body, inertia: body.inertia, state: 'pool', supportX: 0, index: 0 };
      this.park(box);
      this.all.push(box);
      this.byId.set(body.id, box);
    }
  }

  of(body: MatterJS.BodyType): Box | undefined {
    return this.byId.get(body.id);
  }

  /** The containers on the barge or in flight. */
  live(): Box[] {
    return this.all.filter((b) => b.state !== 'pool');
  }

  /** Takes the next free container, paints it and puts its body into the world at (x, y). */
  take(x: number, y: number, index: number): Box | null {
    const box = this.all[this.taken];
    if (!box) return null;
    this.taken++;
    const m = this.scene.matter;
    box.index = index;
    box.state = 'hang';
    box.img.setTexture(boxKey(Math.floor(index * 1.7) % BOX_COLORS.length)).setActive(true).setVisible(true);
    m.world.add(box.body);
    box.img.setPosition(x, y).setAngle(0).setVelocity(0, 0).setAngularVelocity(0).setAwake();
    return box;
  }

  /** Back to the start of a round: every container leaves the world. */
  reset(): void {
    this.taken = 0;
    for (const b of this.all) if (b.state !== 'pool') this.park(b);
  }

  private park(box: Box): void {
    const m = this.scene.matter;
    if (m.world.has(box.body)) m.world.remove(box.body);
    m.body.setInertia(box.body, box.inertia);
    box.state = 'pool';
    box.img.setActive(false).setVisible(false);
  }
}
