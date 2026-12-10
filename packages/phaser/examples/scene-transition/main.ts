// Scene transition: this.scene.transition({ target, duration, onUpdate }) with transitionstart / transitioncomplete
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Page extends Phaser.Scene {
    private readonly color: number;
    private readonly next: string;
    constructor(key: string, color: number, next: string) {
      super(key);
      this.color = color;
      this.next = next;
    }
    create() {
      const cam = this.cameras.main;
      this.add.rectangle(400, 300, 800, 600, this.color);
      this.add.text(400, 280, this.scene.key, { fontFamily: 'ui-monospace, monospace', fontSize: '110px', color: '#ffffff' }).setOrigin(0.5);
      const status = this.add.text(400, 400, 'running', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#ffffffcc' }).setOrigin(0.5);

      // Fires on the target as the transition begins: start off to the right and slide in.
      this.events.on('transitionstart', (_from: Phaser.Scene, duration: number) => {
        status.setText('transitionstart');
        cam.setPosition(800, 0);
        this.tweens.add({ targets: cam, x: 0, duration, ease: 'sine.inOut' });
      });
      this.events.on('transitioncomplete', () => status.setText('transitioncomplete'));

      this.time.delayedCall(1800, () => {
        status.setText('transition()');
        this.scene.transition({
          target: this.next,
          duration: 900,
          moveAbove: true,
          // progress runs 0 -> 1 over the duration; the source is pushed off to the left.
          onUpdate: (progress: number) => cam.setPosition(-800 * progress * progress, 0),
        });
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: [new Page('One', 0x2e5eaa, 'Two'), new Page('Two', 0xaa4a6a, 'One')] }));
  stage.say('scene.transition({ target, duration, moveAbove, onUpdate })');
  return stage.dispose;
};

export default mount;
