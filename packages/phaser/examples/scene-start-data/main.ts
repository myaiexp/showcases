// Passing data between scenes: this.scene.start(key, data) arrives in init(data)
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const FONT = { fontFamily: 'ui-monospace, monospace', color: '#e6e9ef' };

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Level extends Phaser.Scene {
    private level = 1;
    private score = 0;
    constructor() {
      super('Level');
    }
    init(data: { level?: number; score?: number }) {
      this.level = data.level ?? 1;
      this.score = data.score ?? 0;
    }
    create() {
      this.cameras.main.setBackgroundColor(0x14304a);
      this.add.text(400, 110, `LEVEL ${this.level}`, { ...FONT, fontSize: '80px' }).setOrigin(0.5);
      this.add.text(400, 190, `init(data) got { level: ${this.level}, score: ${this.score} }`, { ...FONT, fontSize: '28px', color: '#9be7ff' }).setOrigin(0.5);
      const scoreText = this.add.text(400, 400, `score ${this.score}`, { ...FONT, fontSize: '64px', color: '#ffd166' }).setOrigin(0.5);
      this.time.addEvent({
        delay: 350,
        repeat: 4,
        callback: () => {
          this.score += 10 * this.level;
          scoreText.setText(`score ${this.score}`);
          this.tweens.add({ targets: scoreText, scale: { from: 1.3, to: 1 }, duration: 200 });
        },
      });
      this.time.delayedCall(2300, () => this.scene.start('Summary', { level: this.level, score: this.score }));
    }
  }

  class Summary extends Phaser.Scene {
    constructor() {
      super('Summary');
    }
    create(data: { level: number; score: number }) {
      this.cameras.main.setBackgroundColor(0x3a1d4f);
      this.add.text(400, 200, `Level ${data.level} cleared`, { ...FONT, fontSize: '60px' }).setOrigin(0.5);
      this.add.text(400, 310, `create(data) got score ${data.score}`, { ...FONT, fontSize: '32px', color: '#ffb3e6' }).setOrigin(0.5);
      this.add.text(400, 400, 'starting the next level with the total', { ...FONT, fontSize: '26px', color: '#8892a6' }).setOrigin(0.5);
      this.time.delayedCall(1500, () => this.scene.start('Level', { level: data.level + 1, score: data.score }));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: [Level, Summary] }));
  stage.say('scene.start("Summary", { level, score }) -> init(data) / create(data)');
  return stage.dispose;
};

export default mount;
