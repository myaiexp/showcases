// audio.tone and audio.noise: blips, chords, sweeps and a jingle sequenced with delay
import { Application, audio, Sprite, Text, Tween } from 'melonjs';
import { paintOrb } from '../../shared/art-props.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1a1630' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1a1630');

  const title = new Text(320, 60, { font: 'sans-serif', size: 22, fillStyle: '#e8e4ff', textAlign: 'center', textBaseline: 'middle', text: 'Press a button: sound starts on a gesture' });
  app.world.addChild(title, 1);
  const orb = new Sprite(320, 200, { image: paintOrb(120, 270) });
  app.world.addChild(orb, 1);

  // The orb pulses on every sound, so the view shows what was played.
  const pulse = { k: 1.5 };
  const hit = (label: string) => {
    title.setText(label);
    pulse.k = 1.5;
    new Tween(pulse).to({ k: 1 }, { duration: 350, easing: Tween.Easing.Quadratic.Out }).onUpdate(() => {
      orb.currentTransform.identity();
      orb.scale(pulse.k);
    }).start();
  };

  // One options object; duration is in seconds and required. gain defaults to 0.1.
  button(stage.bar, 'blip', () => {
    audio.tone({ freq: 660, duration: 0.12, gain: 0.25, wave: 'square' });
    hit("tone({ freq: 660, wave: 'square' })");
  });
  // pitchSlide multiplies the pitch by that factor over the note: a laser, a jump.
  button(stage.bar, 'laser slide', () => {
    audio.tone({ freq: 1400, duration: 0.3, gain: 0.2, wave: 'sawtooth', pitchSlide: 0.15 });
    hit('tone({ pitchSlide: 0.15 })');
  });
  // An array of frequencies layers partials in one note.
  button(stage.bar, 'chord', () => {
    audio.tone({ freq: [262, 330, 392, 523], duration: 0.9, gain: 0.15, attack: 0.05 });
    hit('tone({ freq: [262, 330, 392, 523] })');
  });
  // Noise: white, pink or brown, with a filter and an optional sweep.
  button(stage.bar, 'whoosh', () => {
    audio.noise({ duration: 0.8, gain: 0.3, type: 'pink', attack: 0.15, filter: { type: 'lowpass', frequency: 1800 }, filterSweep: 0.12 }); // a multiplier: the filter closes to 12% of 1800 Hz
    hit("noise({ type: 'pink', filter, filterSweep })");
  });
  button(stage.bar, 'hiss', () => {
    audio.noise({ duration: 0.5, gain: 0.2, filter: { type: 'lowpass', frequency: 800 } });
    hit("noise({ filter: { type: 'lowpass' } })");
  });
  // delay is seconds on the AUDIO clock: sample-accurate, unlike a setTimeout.
  button(stage.bar, 'jingle', () => {
    audio.tone({ freq: 392, duration: 0.12 });
    audio.tone({ freq: 587, duration: 0.18, delay: 0.11 });
    audio.tone({ freq: [784, 1176], duration: 0.75, delay: 0.23 });
    hit('tone({ delay }) x3 on the audio clock');
  });
  stage.caption('audio.tone / audio.noise: no files');
});
