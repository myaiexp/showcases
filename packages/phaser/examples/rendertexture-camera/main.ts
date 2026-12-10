// The RenderTexture's camera: same drawing, different scroll and zoom per texture
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    private zoomRt!: Phaser.GameObjects.RenderTexture;
    private panRt!: Phaser.GameObjects.RenderTexture;
    private pattern!: Phaser.GameObjects.Container;

    create() {
      this.pattern = this.add.container(0, 0).setVisible(false);
      for (let i = 0; i < 40; i++) {
        const a = i * 0.6;
        const c = Phaser.Display.Color.HSVToRGB((i % 10) / 10, 0.7, 1) as Phaser.Types.Display.ColorObject;
        this.pattern.add(this.add.circle(200 + Math.cos(a) * i * 8, 200 + Math.sin(a) * i * 8, 10 + (i % 4) * 3, Phaser.Display.Color.GetColor(c.r, c.g, c.b)));
      }
      this.zoomRt = this.add.renderTexture(210, 300, 360, 360);
      this.panRt = this.add.renderTexture(590, 300, 360, 360);
      this.add.rectangle(210, 300, 364, 364).setStrokeStyle(2, 0x475569);
      this.add.rectangle(590, 300, 364, 364).setStrokeStyle(2, 0x475569);
      const style = { fontFamily: 'monospace', fontSize: '20px', color: '#9aa4b2' };
      this.add.text(210, 510, 'camera.setZoom(...)', style).setOrigin(0.5);
      this.add.text(590, 510, 'camera.setScroll(...)', style).setOrigin(0.5);
    }

    override update(time: number) {
      const t = time / 1000;
      this.zoomRt.camera.setScroll(20, 20).setZoom(0.45 + (Math.sin(t) + 1) * 0.5);
      this.zoomRt.clear().fill(0x111827).draw(this.pattern).render();
      this.panRt.camera.setScroll(Math.cos(t) * 90, Math.sin(t) * 90).setZoom(0.9);
      this.panRt.clear().fill(0x111827).draw(this.pattern).render();
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('renderTexture.camera.setScroll / setZoom change how draw() places its objects');
  return stage.dispose;
};

export default mount;
