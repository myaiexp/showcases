// Pause, sleep and wake: a paused scene still renders, a sleeping scene does not
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Worker extends Phaser.Scene {
    constructor() {
      super('Worker');
    }
    create() {
      const arm = this.add.rectangle(400, 250, 300, 30, 0x7dd3fc);
      this.add.circle(400, 250, 28, 0xffffff);
      const count = this.add.text(400, 440, '0', { fontFamily: 'ui-monospace, monospace', fontSize: '56px', color: '#7dffb0' }).setOrigin(0.5);
      let n = 0;
      this.events.on('update', (_t: number, dt: number) => {
        arm.angle += dt * 0.2;
        count.setText(`updates ${++n}`);
      });
    }
  }

  class Control extends Phaser.Scene {
    private flags!: Phaser.GameObjects.Text;
    constructor() {
      super('Control');
    }
    create() {
      this.flags = this.add.text(400, 500, '', { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5);
      this.scene.launch('Worker');
      const steps: [string, () => void][] = [
        ['pause("Worker"): frozen but still drawn', () => this.scene.pause('Worker')],
        ['resume("Worker")', () => this.scene.resume('Worker')],
        ['sleep("Worker"): not updated, not drawn', () => this.scene.sleep('Worker')],
        ['wake("Worker"): back with its state', () => this.scene.wake('Worker')],
      ];
      let i = 0;
      this.time.addEvent({
        delay: 1700,
        loop: true,
        startAt: 900,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          stage.say(name);
        },
      });
    }
    override update() {
      const s = this.scene;
      this.flags.setText(`isActive ${s.isActive('Worker')}   isPaused ${s.isPaused('Worker')}\nisSleeping ${s.isSleeping('Worker')}   isVisible ${s.isVisible('Worker')}`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: [Control, Worker] }));
  stage.say('a controller scene steps another through pause, resume, sleep and wake');
  return stage.dispose;
};

export default mount;
