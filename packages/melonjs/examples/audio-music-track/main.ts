// playTrack: one current music track, replaced by the next, paused apart from the effects
import { Application, audio, loader, Text, timer } from 'melonjs';
import { arpeggio, blip, wavDataUri } from '../../shared/audio-wav.ts';
import { button, slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#14202a' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#14202a');

  audio.init('wav');
  // Two music beds (the second is the first an octave up) and one effect.
  const up = arpeggio(4).map((s, i, a) => a[(i * 2) % a.length] as number);
  await loader.preload(
    [
      { name: 'calm', type: 'audio', src: wavDataUri(arpeggio(4)) },
      { name: 'tense', type: 'audio', src: wavDataUri(up) },
      { name: 'ding', type: 'audio', src: wavDataUri(blip(1046, 0.4)) },
    ],
    undefined,
    false,
  );

  const text = new Text(320, 160, { font: 'monospace', size: 22, fillStyle: '#dff1ff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(text, 1);
  const show = () => text.setText(`current track: ${audio.getCurrentTrack() ?? 'none'}\nplaying: ${audio.playing('calm') || audio.playing('tense')}`);
  timer.setInterval(show, 150);

  // playTrack always loops, records the name, and stops the track it replaces.
  button(stage.bar, 'track: calm', () => audio.playTrack('calm', 0.5));
  button(stage.bar, 'track: tense', () => audio.playTrack('tense', 0.5));
  // Pause and resume act on the track alone: an effect played from the same file keeps going.
  button(stage.bar, 'pause track', () => audio.pauseTrack());
  button(stage.bar, 'resume track', () => audio.resumeTrack());
  button(stage.bar, 'ding (effect)', () => audio.play('ding', false, undefined, 0.7));
  button(stage.bar, 'stop track', () => audio.stopTrack());
  // To end a track on an event, fade it; a fade to zero is silence, not a stop.
  button(stage.bar, 'fade out', () => {
    const name = audio.getCurrentTrack();
    if (name) audio.fade(name, 0.5, 0, 1200);
  });
  slider(stage.bar, 'master volume', [0, 1, 0.05], audio.getVolume(), (v) => audio.setVolume(v));
  stage.caption('playTrack / pauseTrack / resumeTrack / stopTrack');
});
