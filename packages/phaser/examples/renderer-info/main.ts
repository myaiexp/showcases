// Renderer info: type: Phaser.WEBGL and what the booted game reports about its renderer
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Info extends Phaser.Scene {
    create() {
      const r = this.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
      const gl = r.gl;
      const names: Record<number, string> = { [Phaser.AUTO]: 'AUTO', [Phaser.CANVAS]: 'CANVAS', [Phaser.WEBGL]: 'WEBGL', [Phaser.HEADLESS]: 'HEADLESS' };
      const rows = [
        ['config.renderType', `${this.game.config.renderType} (${names[this.game.config.renderType]})`],
        ['renderer.type', `${r.type} (${names[r.type]})`],
        ['renderer size', `${r.width} x ${r.height}`],
        ['drawing buffer', `${gl.drawingBufferWidth} x ${gl.drawingBufferHeight}`],
        ['GL version', String(gl.getParameter(gl.VERSION)).slice(0, 22)],
        ['canvas', `${this.game.canvas.width} x ${this.game.canvas.height}`],
      ];
      rows.forEach(([k = "", v = ""], i) => {
        this.add.text(40, 60 + i * 80, k, { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#8892a6' });
        this.add.text(370, 60 + i * 80, v, { fontFamily: 'ui-monospace, monospace', fontSize: '34px', color: '#7dffb0' });
      });
      const dot = this.add.circle(740, 60, 14, 0x7dd3fc);
      this.tweens.add({ targets: dot, y: 520, duration: 1600, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Info }));
  stage.say('type: Phaser.WEBGL picks the WebGL renderer; game.renderer.gl is its context');
  return stage.dispose;
};

export default mount;
