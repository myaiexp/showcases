// Arrow keys scroll the camera with acceleration; Q and E zoom
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the game, then use the arrow keys to move and Q / E to zoom.' });

  class Demo extends Phaser.Scene {
    private control: Phaser.Cameras.Controls.SmoothedKeyControl | null = null;

    create() {
      // A 2400x1800 world drawn as a grid with a label every 400px.
      const world = this.add.graphics();
      world.fillStyle(0x16213a).fillRect(0, 0, 2400, 1800);
      world.lineStyle(2, 0x2b3a67);
      for (let x = 0; x <= 2400; x += 100) world.lineBetween(x, 0, x, 1800);
      for (let y = 0; y <= 1800; y += 100) world.lineBetween(0, y, 2400, y);
      world.lineStyle(8, 0x6fd3ff).strokeRect(0, 0, 2400, 1800);
      for (let x = 0; x < 2400; x += 400) for (let y = 0; y < 1800; y += 300) this.add.text(x + 10, y + 10, x + ',' + y, { fontFamily: 'monospace', fontSize: '18px', color: '#5b6b94' });
      const cam = this.cameras.main.setBounds(0, 0, 2400, 1800);
      if (stage.preview) {
        // Cards have no keyboard: pan between world corners on a loop instead.
        const spots = [[400, 300], [1900, 400], [1800, 1400], [500, 1300]] as const;
        let i = 0;
        const go = () => cam.pan(spots[i % 4]![0], spots[i++ % 4]![1], 2200, 'Sine.easeInOut');
        go();
        this.time.addEvent({ delay: 2600, loop: true, callback: go });
        return;
      }
      const cursors = this.input.keyboard!.createCursorKeys();
      this.control = new Phaser.Cameras.Controls.SmoothedKeyControl({
        camera: cam,
        left: cursors.left,
        right: cursors.right,
        up: cursors.up,
        down: cursors.down,
        zoomIn: this.input.keyboard!.addKey('Q'),
        zoomOut: this.input.keyboard!.addKey('E'),
        zoomSpeed: 0.02,
        acceleration: 0.06,
        drag: 0.0005,
        maxSpeed: 1.0,
      });
    }

    override update(_time: number, delta: number) {
      this.control?.update(delta);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('new Phaser.Cameras.Controls.SmoothedKeyControl({ camera, left, right, up, down, zoomIn, zoomOut })');
  return stage.dispose;
};

export default mount;
