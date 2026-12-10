// Overlap callbacks: the collector chases the closest coin, the coin disables its body on pickup
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private hero!: Phaser.Physics.Arcade.Image;
    private coins!: Phaser.Physics.Arcade.Group;
    private score = 0;
    private text!: Phaser.GameObjects.Text;

    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillCircle(20, 20, 20);
      g.fillStyle(0x000000, 0.18).fillCircle(26, 26, 10);
      g.generateTexture('ball', 40, 40);
      g.destroy();
      this.hero = this.physics.add.image(400, 300, 'ball').setTint(0xffd166).setScale(1.3);
      this.hero.setCollideWorldBounds(true);
      this.coins = this.physics.add.group({ allowGravity: false });
      for (let i = 0; i < 12; i++) {
        this.coins.create(Phaser.Math.Between(60, 740), Phaser.Math.Between(60, 540), 'ball').setTint(0x6fd3ff).setScale(0.5);
      }
      this.text = this.add.text(16, 12, 'coins 0', { fontFamily: 'monospace', fontSize: '26px', color: '#e6e9ef' });

      this.physics.add.overlap(this.hero, this.coins, (_h, coin) => {
        const c = coin as Phaser.Physics.Arcade.Image;
        c.disableBody(true, true); // no body, hidden
        this.text.setText('coins ' + ++this.score);
        // Bring it back somewhere else a moment later.
        this.time.delayedCall(1500, () => c.enableBody(true, Phaser.Math.Between(60, 740), Phaser.Math.Between(60, 540), true, true));
      });
    }

    override update() {
      const alive = this.coins.getChildren().filter((c) => c.active) as Phaser.Physics.Arcade.Image[];
      // closest() returns the same kind of thing it was given: game objects in, a game object out.
      const target = this.physics.closest(this.hero, alive) as Phaser.Physics.Arcade.Image | null;
      if (target) this.physics.moveToObject(this.hero, target, 260);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, physics: { default: 'arcade', arcade: { debug: false } }, scene: Demo }));
  stage.say('physics.add.overlap(hero, coins, cb); coin.disableBody(true, true); physics.moveToObject()');
  return stage.dispose;
};

export default mount;
