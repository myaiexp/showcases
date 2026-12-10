// Scene render order: bringToTop, sendToBack, moveAbove, swapPosition (later scenes draw on top)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Card extends Phaser.Scene {
    private readonly color: number;
    private readonly x: number;
    private readonly y: number;
    constructor(key: string, color: number, x: number, y: number) {
      super({ key, active: true });
      this.color = color;
      this.x = x;
      this.y = y;
    }
    create() {
      this.add.rectangle(this.x, this.y, 300, 250, this.color).setStrokeStyle(6, 0xffffff, 0.8);
      this.add.text(this.x, this.y, this.scene.key, { fontFamily: 'ui-monospace, monospace', fontSize: '120px', color: '#ffffff' }).setOrigin(0.5);
    }
  }

  class Director extends Card {
    constructor() {
      super('A', 0xd1495b, 260, 230);
    }
    override create() {
      super.create();
      const steps: [string, () => void][] = [
        ['bringToTop("A")', () => this.scene.bringToTop('A')],
        ['sendToBack("C")', () => this.scene.sendToBack('C')],
        ['moveAbove("B", "C")', () => this.scene.moveAbove('B', 'C')],
        ['swapPosition("A", "B")', () => this.scene.swapPosition('A', 'B')],
      ];
      let i = 0;
      const order = () =>
        this.game.scene
          .getScenes(false)
          .map((s) => s.scene.key)
          .join(' < ');
      this.time.addEvent({
        delay: 1800,
        loop: true,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          // Scene operations are queued, so read the order a moment later.
          this.time.delayedCall(100, () => stage.say(`${name}  ->  back to front: ${order()}`));
        },
      });
    }
  }

  stage.own(
    new Phaser.Game({
      ...stage.config,
      scene: [new Director(), new Card('B', 0x2e86ab, 400, 300), new Card('C', 0x3bb273, 540, 370)],
    }),
  );
  stage.say('scenes draw in array order: later ones on top');
  return stage.dispose;
};

export default mount;
