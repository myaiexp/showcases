// load.json(key, object, dataKey) -> this.cache.json.get(key): level data driving what the scene builds
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const LEVELS = {
  title: 'Meadow',
  enemies: [
    { x: 160, y: 200, color: 0xef476f, size: 34 },
    { x: 330, y: 330, color: 0xffd166, size: 26 },
    { x: 500, y: 190, color: 0x06d6a0, size: 40 },
    { x: 650, y: 340, color: 0x118ab2, size: 30 },
  ],
  settings: { gravity: 0.6, music: 'meadow' },
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Level extends Phaser.Scene {
    preload() {
      // An object stands in for the URL; dataKey stores only one branch under its own key.
      this.load.json('level', LEVELS);
      this.load.json('enemies', LEVELS, 'enemies');
    }
    create() {
      const level = this.cache.json.get('level') as typeof LEVELS;
      const enemies = this.cache.json.get('enemies') as typeof LEVELS.enemies;
      this.add.text(400, 50, `level.title = ${level.title}`, { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#ffd166' }).setOrigin(0.5);
      enemies.forEach((e, i) => {
        const c = this.add.circle(e.x, e.y, e.size, e.color);
        this.tweens.add({ targets: c, y: e.y + 30, duration: 900 + i * 150, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      });
      const keys = this.cache.json.getKeys();
      this.add.text(400, 430, `cache.json.getKeys() = [${keys.join(', ')}]\ncache.json.exists('enemies') = ${this.cache.json.exists('enemies')}\nenemies.length = ${enemies.length}`, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5, 0);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Level }));
  stage.say('this.load.json(key, object, dataKey); this.cache.json.get(key)');
  return stage.dispose;
};

export default mount;
