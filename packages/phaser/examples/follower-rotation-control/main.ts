// PathFollower control: pauseFollow / resumeFollow / stopFollow / setPath(path, config) and rotationOffset
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Control extends Phaser.Scene {
    create() {
      const loop = this.add.path(400, 150);
      loop.splineTo([new Phaser.Math.Vector2(650, 250), new Phaser.Math.Vector2(400, 400), new Phaser.Math.Vector2(150, 250), new Phaser.Math.Vector2(400, 150)]);
      const zig = this.add.path(100, 450);
      zig.lineTo(250, 150).lineTo(400, 450).lineTo(550, 150).lineTo(700, 450);
      const g = this.add.graphics();
      g.lineStyle(3, 0x3d5a80);
      loop.draw(g, 48);
      g.lineStyle(3, 0x6b4e71);
      zig.draw(g, 8);

      const t = this.add.graphics();
      t.fillStyle(0xffd166).fillTriangle(0, 0, 0, 40, 60, 20);
      t.fillStyle(0xef476f).fillRect(-12, 12, 12, 16);
      t.generateTexture('ship', 60, 40);
      t.destroy();

      const ship = this.add.follower(loop, 400, 150, 'ship');
      const cfg = { duration: 4500, rotateToPath: true, repeat: -1 };
      ship.startFollow(cfg);
      const label = this.add.text(400, 540, '', { fontFamily: 'ui-monospace, monospace', fontSize: '26px', color: '#ffd166' }).setOrigin(0.5);

      const steps: [string, () => void][] = [
        ['pauseFollow()', () => ship.pauseFollow()],
        ['resumeFollow()', () => ship.resumeFollow()],
        ['setRotateToPath(true, 90): nose sideways', () => ship.setRotateToPath(true, 90)],
        ['setRotateToPath(true, 0)', () => ship.setRotateToPath(true, 0)],
        ['setPath(zigzag, { duration: 3500 })', () => ship.setPath(zig, { duration: 3500, rotateToPath: true, repeat: -1, yoyo: true, positionOnPath: true })],
        ['stopFollow()', () => ship.stopFollow()],
        ['setPath(loop) again', () => ship.setPath(loop, { ...cfg, positionOnPath: true })],
      ];
      let i = 0;
      this.time.addEvent({
        delay: 1800,
        loop: true,
        startAt: 900,
        callback: () => {
          const [name, run] = steps[i++ % steps.length]!;
          run();
          label.setText(`${name}   isFollowing: ${ship.isFollowing()}`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Control }));
  stage.say('follower.pauseFollow / resumeFollow / setPath / stopFollow');
  return stage.dispose;
};

export default mount;
