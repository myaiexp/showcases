// follow and setListener: a looping drone placed in world pixels, panning as its source moves
import { Application, audio, loader, Sprite, Text, timer, Tween } from 'melonjs';
import { paintOrb } from '../../shared/art-props.ts';
import { render, wavDataUri } from '../../shared/audio-wav.ts';
import { button, slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0f1a1f' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0f1a1f');

  audio.init('wav');
  // A short buzzing drone: spatial audio needs a buffered clip (a streamed one ignores position).
  const drone = render(1, (t) => (Math.sin(2 * Math.PI * 180 * t) * 0.3 + Math.sin(2 * Math.PI * 182 * t) * 0.3) * 0.8);
  await loader.preload([{ name: 'drone', type: 'audio', src: wavDataUri(drone) }], undefined, false);

  // The listener: a sprite in the middle. Everything is placed in world pixels, y down.
  const ear = new Sprite(320, 250, { image: paintOrb(34, 200) });
  app.world.addChild(ear, 2);
  const source = new Sprite(100, 250, { image: paintOrb(50, 20) });
  app.world.addChild(source, 2);
  app.world.addChild(new Text(320, 300, { font: 'sans-serif', size: 16, fillStyle: '#9cc', textAlign: 'center', textBaseline: 'middle', text: 'blue = listener, red = source' }), 1);
  const readout = new Text(320, 60, { font: 'monospace', size: 18, fillStyle: '#dff', textAlign: 'center', textBaseline: 'middle', text: 'press play' });
  app.world.addChild(readout, 1);

  new Tween(source.pos).to({ x: 540 }, { duration: 4000, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();

  let id = -1;
  button(stage.bar, 'play (follow)', () => {
    audio.setListener(ear); // the ear is tracked every frame, in absolute world pixels
    audio.stop('drone');
    // loop: true; follow keeps it on the source; stopWithTarget ends it if the source is destroyed.
    id = audio.play('drone', { loop: true, volume: 0.8, follow: source, stopWithTarget: true });
  });
  button(stage.bar, 'play at a point', () => {
    audio.setListener(ear);
    audio.stop('drone');
    id = audio.play('drone', { loop: true, volume: 0.8, at: { x: 560, y: 250 } });
  });
  button(stage.bar, 'unfollow', () => audio.unfollow(id));
  button(stage.bar, 'stop', () => {
    audio.stop('drone');
    audio.setListener(null);
  });
  // Placed sounds start from refDistance 240 px, maxDistance 10000, "inverse" falloff.
  slider(stage.bar, 'refDistance', [40, 600, 10], 240, (v) => audio.setSpatialDefaults({ refDistance: v }));

  timer.setInterval(() => {
    const dx = source.pos.x - ear.pos.x;
    readout.setText(`source ${dx < 0 ? 'left' : 'right'} of the ear by ${Math.abs(Math.round(dx))}px  playing: ${audio.playing('drone')}`);
  }, 150);
  stage.caption('audio.play(name, { follow }) + audio.setListener()');
});
