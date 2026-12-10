// Scene instances: this.scene.add(key, new Tile(key), true, data) spawns copies, scene.remove deletes them
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const HUES = [0xd1495b, 0xedae49, 0x3bb273, 0x2e86ab];

  class Tile extends Phaser.Scene {
    init(data: { index: number }) {
      this.registerIndex(data.index);
    }
    private index = 0;
    private registerIndex(i: number) {
      this.index = i;
    }
    create() {
      // Each instance shows the same 400 x 300 world through its own quarter of the canvas.
      const cam = this.cameras.main;
      cam.setViewport((this.index % 2) * 400, Math.floor(this.index / 2) * 300, 400, 300);
      cam.setBackgroundColor(0x151b26);
      const ring = this.add.rectangle(200, 150, 140, 140, HUES[this.index]!).setStrokeStyle(5, 0xffffff);
      this.add.text(200, 150, this.scene.key, { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#ffffff' }).setOrigin(0.5);
      this.add.text(200, 270, `data.index ${this.index}`, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' }).setOrigin(0.5);
      this.tweens.add({ targets: ring, angle: 360 * (this.index % 2 ? -1 : 1), duration: 2500 + this.index * 400, repeat: -1 });
    }
  }

  class Spawner extends Phaser.Scene {
    private round = 0;
    constructor() {
      super('Spawner');
    }
    create() {
      this.spawn();
    }
    private spawn() {
      this.round++;
      const keys = [0, 1, 2, 3].map((i) => `tile-${this.round}-${i}`);
      // add(key, scene, autoStart, data)
      keys.forEach((key, i) => this.scene.add(key, new Tile(key), true, { index: i }));
      stage.say(`scene.add x4 (round ${this.round}): ${keys[0]} ... ${keys[3]}`);
      this.time.delayedCall(3000, () => {
        keys.forEach((key) => this.scene.remove(key));
        stage.say('scene.remove x4');
        this.time.delayedCall(600, () => this.spawn());
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Spawner }));
  stage.say('one Tile class, four scene instances');
  return stage.dispose;
};

export default mount;
