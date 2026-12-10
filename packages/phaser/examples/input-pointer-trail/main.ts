// Pointer fields: position, velocity, isDown and the distance dragged since the press
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the pointer fast and slow, and hold the button down.' });

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1).fillCircle(16, 16, 16);
      g.generateTexture('dot', 32, 32);
      g.destroy();

      const info = this.add.text(12, 12, '', { fontFamily: 'monospace', fontSize: '20px', color: '#e6e9ef', lineSpacing: 6 }).setDepth(2);
      const trail: Phaser.GameObjects.Image[] = [];
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        const speed = Phaser.Math.Clamp(p.velocity.length() / 400, 0.3, 1.6);
        const dot = this.add.image(p.x, p.y, 'dot').setScale(speed).setTint(p.isDown ? 0xff6b6b : 0x6fd3ff).setAlpha(0.8);
        trail.push(dot);
        this.tweens.add({ targets: dot, alpha: 0, scale: 0, duration: 900, onComplete: () => (trail.splice(trail.indexOf(dot), 1), dot.destroy()) });
      });
      this.events.on('update', () => {
        const p = this.input.activePointer;
        info.setText([
          `x ${Math.round(p.x)}  y ${Math.round(p.y)}`,
          `velocity ${p.velocity.length().toFixed(0)} px/s`,
          `isDown ${p.isDown}`,
          `from press ${p.isDown ? p.getDistance().toFixed(0) : '-'} px`,
        ]);
      });

      if (stage.preview) {
        const ghost = stage.ghost(this.game);
        let t = 0;
        stage.every(33, () => {
          t += 0.05 + (Math.sin(t * 0.5) + 1) * 0.04;
          ghost.move(400 + Math.cos(t) * 300, 330 + Math.sin(t * 1.7) * 200);
        });
        stage.after(1500, () => ghost.down(400, 330));
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('pointer.x, pointer.y, pointer.velocity, pointer.isDown, pointer.getDistance()');
  return stage.dispose;
};

export default mount;
