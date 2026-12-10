// Texture frames: texture.add(name, 0, x, y, w, h) cuts frames; setFrame(name) switches them
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  class Frames extends Phaser.Scene {
    create() {
      // One 4-cell strip drawn on a canvas texture, then four frames cut from it.
      const tex = this.textures.createCanvas('strip', 256, 64)!;
      const c = tex.getContext();
      const colors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'];
      colors.forEach((col, i) => {
        c.fillStyle = col;
        c.fillRect(i * 64 + 4, 4, 56, 56);
        c.fillStyle = '#0f131a';
        c.font = 'bold 36px monospace';
        c.fillText(String(i + 1), i * 64 + 22, 44);
      });
      tex.refresh();
      colors.forEach((_c, i) => tex.add(`cell-${i}`, 0, i * 64, 0, 64, 64));

      const big = this.add.image(400, 210, 'strip', 'cell-0').setScale(3.2);
      const names = tex.getFrameNames();
      names.forEach((name, i) => {
        this.add.image(190 + i * 140, 470, 'strip', name).setScale(1.6);
        this.add.text(190 + i * 140, 540, name, { fontFamily: 'ui-monospace, monospace', fontSize: '24px', color: '#9aa6bd' }).setOrigin(0.5);
      });
      let i = 0;
      this.time.addEvent({
        delay: 700,
        loop: true,
        callback: () => {
          i = (i + 1) % names.length;
          big.setFrame(names[i]!);
          stage.say(`setFrame('${names[i]}')  of getFrameNames() = ${names.join(', ')}`);
        },
      });
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Frames }));
  stage.say('one texture, four frames');
  return stage.dispose;
};

export default mount;
