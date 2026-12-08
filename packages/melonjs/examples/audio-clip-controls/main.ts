// A clip made in code, preloaded as an audio asset, then driven: loop, rate, seek, fade
import { Application, audio, loader, Text, timer } from 'melonjs';
import { arpeggio, wavDataUri } from '../../shared/audio-wav.ts';
import { button, slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#101c24' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#101c24');

  // Rule 1: audio.init(format) BEFORE preloading any audio. It returns false with no audio backend.
  const ok = audio.init('wav');
  // Rule 2: src is a prefix for files, but a data:audio URI is used verbatim.
  await loader.preload([{ name: 'arp', type: 'audio', src: wavDataUri(arpeggio(4)) }], undefined, false);

  const readout = stage.readout();
  const text = new Text(320, 180, { font: 'monospace', size: 20, fillStyle: '#d6ecf5', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(text, 1);
  let id = -1;
  const show = () => {
    const lines = [
      `audio.hasAudio(): ${audio.hasAudio()}   init: ${ok}`,
      `state: ${audio.state('arp')}   duration: ${audio.duration('arp').toFixed(2)}s`,
      `playing: ${audio.playing('arp')}   position: ${audio.playing('arp') ? audio.seek('arp').toFixed(2) : '-'}s`,
      `rate: ${audio.playing('arp') ? audio.rate('arp').toFixed(2) : '-'}`,
    ];
    text.setText(lines.join('\n'));
    if (readout) readout.textContent = lines.join('\n');
  };
  timer.setInterval(show, 120);

  // play(name, loop, onend, volume) returns the instance id; keep it to address that voice.
  button(stage.bar, 'play loop', () => {
    audio.stop('arp');
    id = audio.play('arp', true, undefined, 0.6);
  });
  button(stage.bar, 'play once', () => {
    audio.stop('arp');
    id = audio.play('arp', false, () => stage.caption('onend fired'), 0.6);
  });
  button(stage.bar, 'pause', () => audio.pause('arp', id));
  button(stage.bar, 'resume', () => audio.resume('arp', id));
  button(stage.bar, 'stop', () => audio.stop('arp'));
  // fade(name, from, to, ms, id?) ramps the voice's own volume; a fade to 0 is silence, not a stop.
  button(stage.bar, 'fade out', () => audio.fade('arp', 0.6, 0, 1500, id));
  button(stage.bar, 'fade in', () => audio.fade('arp', 0, 0.6, 1500, id));
  slider(stage.bar, 'rate', [0.5, 2, 0.05], 1, (v) => audio.rate('arp', v, id));
  slider(stage.bar, 'seek (s)', [0, 4, 0.1], 0, (v) => audio.seek('arp', v, id));
  stage.caption('audio.play / stop / pause / rate / seek / fade');
});
