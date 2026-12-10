// Parallel scenes: a HUD scene launched beside the world, fed by the world scene's events
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class World extends Phaser.Scene {
    constructor() {
      super('World');
    }
    create() {
      this.cameras.main.setBounds(0, 0, 1600, 600);
      const coins: Phaser.GameObjects.Arc[] = [];
      for (let i = 0; i < 16; i++) {
        this.add.rectangle(i * 100 + 50, 560, 80, 20, 0x2a3a52);
        coins.push(this.add.circle(80 + i * 100, 200 + Math.sin(i * 1.3) * 120, 22, 0xffd166));
      }
      this.tweens.add({ targets: this.cameras.main, scrollX: 800, duration: 5000, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      let total = 0;
      this.time.addEvent({
        delay: 450,
        loop: true,
        callback: () => {
          const coin = coins.find((c) => c.active);
          if (!coin) return;
          // Cheap deterministic pick of a coin near the camera, so the pop is on screen.
          const near = coins.filter((c) => c.active && Math.abs(c.x - (this.cameras.main.scrollX + 400)) < 400);
          const pick = near[0] ?? coin;
          this.tweens.add({ targets: pick, scale: 2, alpha: 0, duration: 250, onComplete: () => pick.destroy() });
          total += 10;
          // The HUD never reaches into this scene: it only listens to this event.
          this.events.emit('score', total);
        },
      });
      this.scene.launch('Hud');
    }
  }

  class Hud extends Phaser.Scene {
    constructor() {
      super('Hud');
    }
    create() {
      this.add.rectangle(400, 44, 800, 88, 0x000000, 0.55);
      const label = this.add.text(30, 22, 'score 0', { fontFamily: 'ui-monospace, monospace', fontSize: '44px', color: '#ffd166' });
      this.add.text(770, 30, 'HUD scene (fixed)', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#9be7ff' }).setOrigin(1, 0);
      const world = this.scene.get('World');
      const onScore = (n: number) => label.setText(`score ${n}`);
      world.events.on('score', onScore);
      this.events.once('shutdown', () => world.events.off('score', onScore));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: [World, Hud] }));
  stage.say('scene.launch("Hud"); the HUD listens to World.events "score"');
  return stage.dispose;
};

export default mount;
