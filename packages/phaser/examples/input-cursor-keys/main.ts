// Polling cursor keys each frame; the card feeds real key events to the game's keyboard target
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the game, then use the arrow keys to fly and Space to fire.' });

  /** Sends a key down then up to the keyboard target, as a reader would. */
  const tap = (code: string, keyCode: number, ms: number): void => {
    const init = { code, keyCode, which: keyCode, bubbles: true, cancelable: true };
    stage.root.dispatchEvent(new KeyboardEvent('keydown', init));
    stage.after(ms, () => stage.root.dispatchEvent(new KeyboardEvent('keyup', init)));
  };

  class Demo extends Phaser.Scene {
    private ship!: Phaser.GameObjects.Triangle;
    private keys!: Phaser.Types.Input.Keyboard.CursorKeys;
    private bolts: Phaser.GameObjects.Rectangle[] = [];

    create() {
      this.ship = this.add.triangle(400, 450, 0, 40, 20, 0, 40, 40, 0xffd166);
      this.keys = this.input.keyboard!.createCursorKeys();
      this.add.text(400, 30, 'keys: ', { fontFamily: 'monospace', fontSize: '22px', color: '#9aa4b2' }).setOrigin(0.5).setName('keys');

      if (stage.preview) {
        // The card plays itself: sweep left and right, firing now and then.
        const dirs: [string, number][] = [['ArrowLeft', 37], ['ArrowRight', 39], ['ArrowUp', 38], ['ArrowDown', 40]];
        let n = 0;
        stage.every(700, () => {
          const [code, kc] = dirs[n++ % 4]!;
          tap(code, kc, 550);
          if (n % 2 === 0) tap('Space', 32, 80);
        });
      }
    }

    override update(_time: number, delta: number) {
      const speed = 0.35 * delta;
      if (this.keys.left.isDown) this.ship.x -= speed;
      if (this.keys.right.isDown) this.ship.x += speed;
      if (this.keys.up.isDown) this.ship.y -= speed;
      if (this.keys.down.isDown) this.ship.y += speed;
      this.ship.setPosition(Phaser.Math.Clamp(this.ship.x, 30, 770), Phaser.Math.Clamp(this.ship.y, 80, 570));
      // JustDown is true once per press, however long the key is held.
      if (Phaser.Input.Keyboard.JustDown(this.keys.space)) {
        this.bolts.push(this.add.rectangle(this.ship.x, this.ship.y - 30, 6, 24, 0x6fd3ff));
      }
      this.bolts = this.bolts.filter((b) => {
        b.y -= 0.8 * delta;
        if (b.y < -20) b.destroy();
        return b.active;
      });
      const down = (['left', 'right', 'up', 'down', 'space'] as const).filter((k) => this.keys[k].isDown);
      (this.children.getByName('keys') as Phaser.GameObjects.Text).setText('keys: ' + (down.join(' + ') || 'none'));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('createCursorKeys(): keys.left.isDown, Phaser.Input.Keyboard.JustDown(keys.space)');
  return stage.dispose;
};

export default mount;
