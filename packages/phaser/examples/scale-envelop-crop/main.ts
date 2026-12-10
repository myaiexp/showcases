// Scale.ENVELOP: cover the parent and crop the overflow; scale.getViewPort(camera) tells what stays visible
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  stage.root.style.width = '55%';

  class Cover extends Phaser.Scene {
    private text!: Phaser.GameObjects.Text;
    create() {
      const g = this.add.graphics();
      g.fillStyle(0x16202e).fillRect(0, 0, 800, 600);
      g.lineStyle(10, 0xef476f).strokeRect(5, 5, 790, 590);
      g.lineStyle(3, 0x3d5a80).lineBetween(0, 0, 800, 600).lineBetween(800, 0, 0, 600);
      g.lineStyle(6, 0xffd166).strokeCircle(400, 300, 200);
      this.add.text(20, 20, 'left edge', { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#ef476f' });
      this.add.text(780, 580, 'right edge', { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#ef476f' }).setOrigin(1, 1);
      this.text = this.add.text(400, 300, '', { fontFamily: 'ui-monospace, monospace', fontSize: '28px', color: '#e6e9ef', align: 'center' }).setOrigin(0.5);
      const dot = this.add.circle(60, 90, 16, 0x06d6a0);
      this.tweens.add({ targets: dot, x: 740, duration: 2400, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    override update() {
      const view = this.scale.getViewPort(this.cameras.main);
      const d = this.scale.displaySize;
      this.text.setText(`canvas ${Math.round(d.width)} x ${Math.round(d.height)} css px\nvisible: x ${Math.round(view.x)} .. ${Math.round(view.right)}`);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scale: { ...stage.config.scale, mode: Phaser.Scale.ENVELOP }, scene: Cover }));
  stage.say('scale: { mode: Phaser.Scale.ENVELOP } covers the box; the overflow is cropped');
  return stage.dispose;
};

export default mount;
