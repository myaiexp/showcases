// Path + PathFollower: this.add.path chains curves; this.add.follower(path, …).startFollow({ rotateToPath })
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Track extends Phaser.Scene {
    create() {
      const path = this.add.path(80, 450);
      path.lineTo(200, 250);
      path.splineTo([new Phaser.Math.Vector2(300, 120), new Phaser.Math.Vector2(420, 250), new Phaser.Math.Vector2(520, 130)]);
      path.cubicBezierTo(700, 300, 600, 50, 760, 100);
      path.quadraticBezierTo(520, 500, 760, 520);
      path.ellipseTo(60, 40, 90, 270, true, 0);
      const g = this.add.graphics();
      g.lineStyle(4, 0x3d5a80, 1);
      path.draw(g, 48);

      // An arrow pointing right, so rotateToPath has a visible effect.
      const a = this.add.graphics();
      a.fillStyle(0xffffff).fillTriangle(0, 0, 0, 32, 48, 16);
      a.generateTexture('arrow', 48, 32);
      a.destroy();

      const eases = ['Linear', 'Sine.easeInOut', 'Cubic.easeIn'];
      eases.forEach((ease, i) => {
        const f = this.add.follower(path, 80, 450, 'arrow').setTint(Phaser.Display.Color.HSVToRGB(i / 3, 0.7, 1).color);
        f.startFollow({ duration: 7000, positionOnPath: true, rotateToPath: true, repeat: -1, yoyo: true, ease, delay: i * 500 });
      });
      this.add.text(40, 40, 'rotateToPath: true; ease: Linear | Sine.easeInOut | Cubic.easeIn', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#9aa6bd' });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Track }));
  stage.say('add.path: lineTo, splineTo, cubicBezierTo, quadraticBezierTo, ellipseTo; add.follower().startFollow()');
  return stage.dispose;
};

export default mount;
