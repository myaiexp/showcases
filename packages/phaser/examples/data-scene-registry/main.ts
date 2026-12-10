// this.data (per scene) versus this.registry (per game): values proxy and registry.events changedata-<key>
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Play extends Phaser.Scene {
    constructor() {
      super('Play');
    }
    create() {
      this.data.set('private', 0);
      this.registry.set({ score: 0, combo: 1 });
      const orb = this.add.circle(200, 280, 40, 0x7dd3fc);
      this.tweens.add({ targets: orb, x: 600, duration: 1500, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.add.text(400, 60, 'Play scene writes data', { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#e6e9ef' }).setOrigin(0.5);
      const mine = this.add.text(400, 440, '', { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' }).setOrigin(0.5);
      this.time.addEvent({
        delay: 500,
        loop: true,
        callback: () => {
          // values is a proxy: += emits changedata and changedata-score.
          this.registry.values.score += 10 * this.registry.values.combo;
          this.data.values.private += 1;
          if (this.registry.values.score % 100 === 0) this.registry.inc('combo', 1);
          mine.setText(`this.data.private = ${this.data.get('private')}\nthis.registry.score = ${this.registry.get('score')}`);
        },
      });
      this.scene.launch('Panel');
    }
  }

  class Panel extends Phaser.Scene {
    constructor() {
      super('Panel');
    }
    create() {
      this.add.rectangle(400, 530, 760, 90, 0x16202e).setStrokeStyle(2, 0x3d5a80);
      const score = this.add.text(40, 505, 'score 0', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#ffd166' });
      const combo = this.add.text(300, 505, 'combo x1', { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#06d6a0' });
      this.add.text(520, 510, `own data: ${this.data.get('private')}`, { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#ef476f' });
      // Registry events fire on registry.events, not on this scene's events.
      const onScore = (_p: unknown, v: number) => score.setText(`score ${v}`);
      const onCombo = (_p: unknown, v: number) => combo.setText(`combo x${v}`);
      this.registry.events.on('changedata-score', onScore);
      this.registry.events.on('changedata-combo', onCombo);
      this.events.once('shutdown', () => {
        this.registry.events.off('changedata-score', onScore);
        this.registry.events.off('changedata-combo', onCombo);
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: [Play, Panel] }));
  stage.say('registry.events.on("changedata-score"); this.data stays private to its scene');
  return stage.dispose;
};

export default mount;
