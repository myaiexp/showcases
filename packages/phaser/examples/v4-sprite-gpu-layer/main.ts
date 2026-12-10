// Thousands of animated quads from one SpriteGPULayer: the animation is stored in the member data
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

type Member = Phaser.Types.GameObjects.SpriteGPULayer.Member;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const count = stage.preview ? 2500 : 20000;

  class Demo extends Phaser.Scene {
    create() {
      const g = this.add.graphics();
      g.fillStyle(0xffffff).fillTriangle(8, 0, 16, 16, 0, 16);
      g.generateTexture('tri', 16, 16);
      g.destroy();

      const layer = this.add.spriteGPULayer('tri', count);
      const palette = [0xff6b6b, 0xffd166, 0x6fd3ff, 0x9be58a, 0xc08bff];
      // One object, reused for every member, as the docs advise for large layers.
      const m: Partial<Member> = {};
      for (let i = 0; i < count; i++) {
        const x = Math.random() * 800;
        const y = Math.random() * 600;
        const tint = palette[i % palette.length]!;
        m.x = { base: x, amplitude: 30 + Math.random() * 40, duration: 2000 + Math.random() * 3000, delay: Math.random() * 3000, ease: 'Sine.easeInOut', yoyo: true };
        m.y = { base: y, amplitude: 20 + Math.random() * 30, duration: 1500 + Math.random() * 3000, delay: Math.random() * 3000, ease: 'Sine.easeInOut', yoyo: true };
        m.rotation = { base: 0, amplitude: Math.PI * 2, duration: 2500 + Math.random() * 2500, ease: 'Linear', yoyo: false };
        m.scaleX = m.scaleY = { base: 0.6, amplitude: 0.8, duration: 1800 + Math.random() * 2000, delay: Math.random() * 2000, ease: 'Quad.easeInOut', yoyo: true };
        m.tintBlend = 1;
        m.tintTopLeft = m.tintTopRight = m.tintBottomLeft = m.tintBottomRight = tint;
        m.alpha = 0.85;
        layer.addMember(m as Member);
      }
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Demo }));
  stage.say(`add.spriteGPULayer('tri', size) with ${count} members, each animated on the GPU`);
  return stage.dispose;
};

export default mount;
