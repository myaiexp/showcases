// Audio from code: sound.decodeAudio(key, wavBytes), then sound.play(key, { detune }) per key
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { pluckWav } from '../../shared/pluck-wav.ts';

const SEMITONES = [0, 2, 4, 5, 7, 9, 11, 12];
const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the keys, or press Play a scale.' });
  let press: (i: number) => void = () => {};

  class Keys extends Phaser.Scene {
    private ready = false;
    create() {
      const status = this.add.text(400, 60, 'decoding…', { fontFamily: 'ui-monospace, monospace', fontSize: '22px', color: '#9aa6bd' }).setOrigin(0.5);
      this.sound.once(Phaser.Sound.Events.DECODED, () => {
        this.ready = true;
        status.setText("sound.play('pluck', { detune: semitones * 100 })");
      });
      // Audio made in code: no file, no fetch. decodeAudio turns the WAV bytes into a cache entry.
      (this.sound as Phaser.Sound.WebAudioSoundManager).decodeAudio('pluck', pluckWav());

      const keys = SEMITONES.map((semi, i) => {
        const x = 100 + i * 85;
        const key = this.add.rectangle(x, 340, 76, 300, 0xf4f1ea).setStrokeStyle(3, 0x0f131a);
        this.add.text(x, 460, NAMES[i]!, { fontFamily: 'ui-monospace, monospace', fontSize: '30px', color: '#0f131a' }).setOrigin(0.5);
        key.setInteractive({ useHandCursor: true });
        key.on('pointerdown', () => press(i));
        key.on('pointerover', (p: Phaser.Input.Pointer) => p.isDown && press(i));
        return key;
      });
      press = (i: number) => {
        if (!this.ready) return;
        this.sound.play('pluck', { detune: SEMITONES[i]! * 100, volume: 0.6 });
        keys[i]!.setFillStyle(Phaser.Display.Color.HSVToRGB(i / 8, 0.5, 1).color);
        this.time.delayedCall(220, () => keys[i]!.setFillStyle(0xf4f1ea));
      };
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, audio: {}, scene: Keys }));
  stage.button('Play a scale', {
    onClick: () =>
      stage.play(async () => {
        for (let i = 0; i < SEMITONES.length; i++) {
          press(i);
          await stage.wait(260);
        }
      }),
  });
  stage.say('sound.decodeAudio + sound.play with detune');
  return stage.dispose;
};

export default mount;
