// Capture one frame of the render tree and print it in the scene
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xff6b6b).fillRoundedRect(0, 0, 64, 64, 12);
      g.generateTexture('box', 64, 64);
      g.clear();
      g.fillStyle(0x334155).fillRect(0, 0, 32, 32).fillStyle(0x475569).fillRect(0, 0, 16, 16).fillRect(16, 16, 16, 16);
      g.generateTexture('check', 32, 32);
      g.destroy();

      this.add.tileSprite(570, 150, 400, 200, 'check').setAlpha(0.7);
      this.add.image(400, 520, 'box');
      this.add.graphics().fillStyle(0x6fd3ff).fillCircle(480, 520, 30);
      const blurred = this.add.image(560, 520, 'box').enableFilters();
      blurred.filters!.internal.addBlur(0, 2, 2, 1);

      const out = this.add
        .text(20, 20, 'capturing one frame…', { fontFamily: 'monospace', fontSize: '13px', color: '#c7d2e2', lineSpacing: 2 })
        .setDepth(5);
      const renderer = this.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
      // The manager records the next frame, then switches debug off by itself.
      this.time.delayedCall(300, () => renderer.renderNodes.setDebug(true));
      this.time.delayedCall(700, () => {
        const lines = renderer.renderNodes.debugToString().split('\n');
        out.setText(lines.slice(0, 32).join('\n') + (lines.length > 32 ? '\n… ' + (lines.length - 32) + ' more lines' : ''));
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say('renderer.renderNodes.setDebug(true) then debugToString(): the nodes that drew a frame');
  return stage.dispose;
};

export default mount;
