// load.spritesheet({ frameWidth, frameHeight }) and load.atlas(key, image, atlasJSON) with named frames
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { drawUrl } from './data-url.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);

  // 6 frames of 64 x 64: a ring that grows.
  const sheetUrl = drawUrl(384, 64, (c) => {
    for (let i = 0; i < 6; i++) {
      c.strokeStyle = `hsl(${i * 50} 80% 60%)`;
      c.lineWidth = 6;
      c.beginPath();
      c.arc(i * 64 + 32, 32, 6 + i * 4.5, 0, Math.PI * 2);
      c.stroke();
    }
  });
  // An atlas image with frames of different sizes, described by a JSON object.
  const atlasUrl = drawUrl(256, 64, (c) => {
    c.fillStyle = '#ef476f';
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = '#ffd166';
    c.fillRect(64, 8, 96, 48);
    c.fillStyle = '#06d6a0';
    c.beginPath();
    c.moveTo(160, 64);
    c.lineTo(208, 0);
    c.lineTo(256, 64);
    c.fill();
  });
  const atlasJson = {
    frames: {
      'square-1': { frame: { x: 0, y: 0, w: 64, h: 64 }, sourceSize: { w: 64, h: 64 }, spriteSourceSize: { x: 0, y: 0, w: 64, h: 64 } },
      'bar-1': { frame: { x: 64, y: 8, w: 96, h: 48 }, sourceSize: { w: 96, h: 48 }, spriteSourceSize: { x: 0, y: 0, w: 96, h: 48 } },
      'peak-1': { frame: { x: 160, y: 0, w: 96, h: 64 }, sourceSize: { w: 96, h: 64 }, spriteSourceSize: { x: 0, y: 0, w: 96, h: 64 } },
    },
    meta: { image: 'atlas', size: { w: 256, h: 64 }, scale: 1 },
  };

  class Loads extends Phaser.Scene {
    preload() {
      this.load.spritesheet('rings', sheetUrl, { frameWidth: 64, frameHeight: 64 });
      this.load.atlas('shapes', atlasUrl, atlasJson);
    }
    create() {
      this.anims.create({ key: 'grow', frames: this.anims.generateFrameNumbers('rings', { start: 0, end: 5 }), frameRate: 6, repeat: -1, yoyo: true });
      this.add.sprite(200, 190, 'rings').setScale(2.6).play('grow');
      this.add.text(200, 340, "load.spritesheet('rings', url, { frameWidth: 64, frameHeight: 64 })", { fontFamily: 'ui-monospace, monospace', fontSize: '16px', color: '#9aa6bd', wordWrap: { width: 340 }, align: 'center' }).setOrigin(0.5, 0);

      const names = this.textures.get('shapes').getFrameNames();
      const label = this.add.text(600, 340, '', { fontFamily: 'ui-monospace, monospace', fontSize: '20px', color: '#ffd166', align: 'center' }).setOrigin(0.5, 0);
      const shape = this.add.image(600, 190, 'shapes', names[0]).setScale(1.8);
      let i = 0;
      this.time.addEvent({
        delay: 900,
        loop: true,
        callback: () => {
          i = (i + 1) % names.length;
          shape.setFrame(names[i]!);
          label.setText(`atlas frame '${names[i]}'`);
        },
      });
      label.setText(`atlas frame '${names[0]}'`);
      this.add.text(400, 450, `frames in the atlas: ${names.join(', ')}`, { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#e6e9ef' }).setOrigin(0.5);
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, scene: Loads }));
  stage.say('load.spritesheet and load.atlas(key, image, jsonObject) in preload()');
  return stage.dispose;
};

export default mount;
