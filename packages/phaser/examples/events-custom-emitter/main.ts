// Phaser.Events.EventEmitter: on, once, off, emit, listenerCount, eventNames, removeAllListeners
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Bus extends Phaser.Scene {
    private bus = new Phaser.Events.EventEmitter();
    private info!: Phaser.GameObjects.Text;
    create() {
      const names = ['on', 'once', 'on (off later)'];
      const lamps = names.map((n, i) => {
        const x = 170 + i * 230;
        this.add.text(x, 330, n, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' }).setOrigin(0.5);
        return this.add.circle(x, 230, 55, 0x2a3a52).setStrokeStyle(4, 0xffffff, 0.3);
      });
      const flash = (lamp: Phaser.GameObjects.Arc, color: number) => {
        lamp.setFillStyle(color);
        this.tweens.add({ targets: lamp, scale: { from: 1.3, to: 1 }, duration: 250 });
        this.time.delayedCall(250, () => lamp.setFillStyle(0x2a3a52));
      };
      const third = () => flash(lamps[2]!, 0x06d6a0);
      this.bus.on('ping', () => flash(lamps[0]!, 0xffd166));
      this.bus.once('ping', () => flash(lamps[1]!, 0xef476f));
      this.bus.on('ping', third);
      this.info = this.add.text(400, 450, '', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5);
      this.add.text(400, 60, 'bus.emit("ping")', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#ffd166' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ['emit("ping"): all three fire', () => this.bus.emit('ping')],
        ['emit("ping"): the once lamp is gone', () => this.bus.emit('ping')],
        ['off("ping", third)', () => this.bus.off('ping', third)],
        ['emit("ping"): one listener left', () => this.bus.emit('ping')],
        ['removeAllListeners("ping")', () => this.bus.removeAllListeners('ping')],
        ['emit("ping"): nobody listens', () => this.bus.emit('ping')],
        ['re-subscribe all three', () => {
          this.bus.on('ping', () => flash(lamps[0]!, 0xffd166));
          this.bus.once('ping', () => flash(lamps[1]!, 0xef476f));
          this.bus.on('ping', third);
        }],
      ];
      let i = 0;
      const show = (name: string) => this.info.setText(`${name}\nlistenerCount('ping') = ${this.bus.listenerCount('ping')}   eventNames() = [${this.bus.eventNames().join(', ')}]`);
      show('ready');
      this.time.addEvent({
        delay: 1500,
        loop: true,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          show(name);
        },
      });
      this.events.once('shutdown', () => this.bus.destroy());
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Bus }));
  stage.say('new Phaser.Events.EventEmitter(): on / once / off / emit / listenerCount');
  return stage.dispose;
};

export default mount;
