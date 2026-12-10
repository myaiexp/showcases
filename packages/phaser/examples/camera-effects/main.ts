// Every camera effect in turn, driven by a timer
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      // A 2400x1800 world drawn as a grid with a label every 400px.
      const world = this.add.graphics();
      world.fillStyle(0x16213a).fillRect(0, 0, 2400, 1800);
      world.lineStyle(2, 0x2b3a67);
      for (let x = 0; x <= 2400; x += 100) world.lineBetween(x, 0, x, 1800);
      for (let y = 0; y <= 1800; y += 100) world.lineBetween(0, y, 2400, y);
      world.lineStyle(8, 0x6fd3ff).strokeRect(0, 0, 2400, 1800);
      for (let x = 0; x < 2400; x += 400) for (let y = 0; y < 1800; y += 300) this.add.text(x + 10, y + 10, x + ',' + y, { fontFamily: 'monospace', fontSize: '18px', color: '#5b6b94' });
      this.cameras.main.centerOn(400, 300);
      const name = this.add.text(400, 40, '', { fontFamily: 'monospace', fontSize: '30px', color: '#ffffff', backgroundColor: '#000000aa', padding: { x: 12, y: 6 } });
      name.setOrigin(0.5).setScrollFactor(0).setDepth(10);
      const cam = this.cameras.main;

      const steps: [string, () => void][] = [
        ['flash(400)', () => cam.flash(400, 255, 255, 255)],
        ['shake(500, 0.02)', () => cam.shake(500, 0.02)],
        ['fadeOut(600) / fadeIn(600)', () => cam.fadeOut(600, 0, 0, 0)],
        ['pan(1000, 600, 1500)', () => cam.pan(1000, 600, 1500, 'Sine.easeInOut')],
        ['zoomTo(2, 1200)', () => cam.zoomTo(2, 1200, 'Cubic.easeOut')],
        ['rotateTo(0.5, false, 1200)', () => cam.rotateTo(0.5, false, 1200, 'Sine.easeInOut')],
        ['reset', () => { cam.resetFX(); cam.setZoom(1).setRotation(0).centerOn(400, 300); }],
      ];
      let i = 0;
      const next = () => {
        const [label, run] = steps[i++ % steps.length]!;
        name.setText(label);
        run();
      };
      cam.on(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => cam.fadeIn(600, 0, 0, 0));
      next();
      this.time.addEvent({ delay: 1900, loop: true, callback: next });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('camera.flash / shake / fadeOut / pan / zoomTo / rotateTo, one every 1.9 s');
  return stage.dispose;
};

export default mount;
