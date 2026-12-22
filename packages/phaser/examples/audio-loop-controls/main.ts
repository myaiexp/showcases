// A retained sound: sound.add(key, { loop }), then volume, rate, detune, pan, seek, pause/resume/stop, mute
import * as Phaser from 'phaser';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ARP, loopWav } from '../../shared/pluck-wav.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press Play, then move the sliders. Sound starts after the first click on the page.' });
  let music: Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound | Phaser.Sound.NoAudioSound | null = null;

  class Groove extends Phaser.Scene {
    private bar!: Phaser.GameObjects.Rectangle;
    private cells: Phaser.GameObjects.Rectangle[] = [];
    private state!: Phaser.GameObjects.Text;
    create() {
      this.state = this.add.text(400, 60, 'decoding…', { fontFamily: 'ui-monospace, monospace', fontSize: '32px', color: '#e6e9ef' }).setOrigin(0.5);
      this.cells = ARP.map((semi, i) => this.add.rectangle(100 + i * 85, 340 - (semi + 5) * 8, 70, 40 + (semi + 5) * 8, 0x2a3a52).setOrigin(0.5, 1).setY(400));
      this.add.rectangle(400, 470, 680, 24).setStrokeStyle(3, 0xffffff, 0.5);
      this.bar = this.add.rectangle(60, 470, 0, 24, 0x06d6a0).setOrigin(0, 0.5);
      this.sound.once(Phaser.Sound.Events.DECODED, () => {
        music = this.sound.add('loop', { loop: true, volume: 0.6 });
        this.state.setText('ready: press Play');
      });
      (this.sound as Phaser.Sound.WebAudioSoundManager).decodeAudio('loop', loopWav());
    }
    override update() {
      if (!music) return;
      const label = music.isPlaying ? 'playing' : music.isPaused ? 'paused' : 'stopped';
      this.state.setText(`${label}   vol ${music.volume.toFixed(2)}  rate ${music.rate.toFixed(2)}  detune ${music.detune}  pan ${music.pan.toFixed(1)}`);
      const frac = music.isPlaying || music.isPaused ? music.seek / music.duration : 0;
      this.bar.width = 680 * Phaser.Math.Clamp(frac, 0, 1);
      const step = Math.min(ARP.length - 1, Math.floor(frac * ARP.length));
      this.cells.forEach((c, i) => c.setFillStyle(i === step && (music?.isPlaying ?? false) ? 0xffd166 : 0x2a3a52));
    }
  }

  stage.own(new Phaser.Game({ ...stage.config, audio: {}, scene: Groove }));
  stage.button('Play', { onClick: () => music?.play() });
  stage.button('Pause', { onClick: () => music?.pause() });
  stage.button('Resume', { onClick: () => music?.resume() });
  stage.button('Stop', { onClick: () => music?.stop() });
  stage.slider('volume', { min: 0, max: 1, step: 0.05, value: 0.6, onInput: (v) => music?.setVolume(v) });
  stage.slider('rate', { min: 0.5, max: 2, step: 0.05, value: 1, onInput: (v) => music?.setRate(v) });
  stage.slider('detune', { min: -1200, max: 1200, step: 50, value: 0, onInput: (v) => music?.setDetune(v) });
  stage.slider('pan', { min: -1, max: 1, step: 0.1, value: 0, onInput: (v) => music?.setPan(v) });
  stage.toggle('mute', { checked: false, onChange: (m) => music?.setMute(m) });
  stage.say('sound.add("loop", { loop: true }); setVolume / setRate / setDetune / setPan / seek');
  return stage.dispose;
};

export default mount;
