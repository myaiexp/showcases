// Master volume, per-clip mute, global mute, and what the browser can play
import { Application, audio, loader, Text, timer } from 'melonjs';
import { arpeggio, blip, wavDataUri } from '../../shared/audio-wav.ts';
import { button, slider, toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1a1826' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1a1826');

  const ok = audio.init('wav');
  await loader.preload(
    [
      { name: 'bed', type: 'audio', src: wavDataUri(arpeggio(4)) },
      { name: 'ping', type: 'audio', src: wavDataUri(blip(784, 0.3)) },
    ],
    undefined,
    false,
  );

  const text = new Text(320, 170, { font: 'monospace', size: 20, fillStyle: '#eeeaff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(text, 1);
  timer.setInterval(
    () =>
      text.setText(
        [
          `init('wav'): ${ok}   hasAudio(): ${audio.hasAudio()}`,
          `hasFormat('wav'): ${audio.hasFormat('wav')}   hasFormat('ogg'): ${audio.hasFormat('ogg')}`,
          `master volume: ${audio.getVolume().toFixed(2)}   muted(): ${audio.muted()}`,
        ].join('\n'),
      ),
    150,
  );

  // The play volume is the clip's own level; what is heard is that times the master.
  button(stage.bar, 'start bed (vol 0.7)', () => {
    audio.stop('bed');
    audio.play('bed', true, undefined, 0.7);
  });
  button(stage.bar, 'ping', () => audio.play('ping', false, undefined, 1));
  slider(stage.bar, 'master volume', [0, 1, 0.05], audio.getVolume(), (v) => audio.setVolume(v));
  // mute(name) addresses one clip (and all its instances); muteAll is everything, tones included.
  toggle(stage.bar, 'mute bed only', false, (on) => (on ? audio.mute('bed') : audio.unmute('bed')));
  toggle(stage.bar, 'muteAll', false, (on) => (on ? audio.muteAll() : audio.unmuteAll()));
  button(stage.bar, 'stop', () => audio.stop());
  stage.caption('setVolume, mute, muteAll, hasFormat');
});
