// One audio file with three named regions: play(name, { sprite }) picks one
import { Application, audio, Sprite, Text, Tween } from 'melonjs';
import { paintOrb } from '../../shared/art-props.ts';
import { effectsSheet, wavDataUri } from '../../shared/audio-wav.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#1b1424' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#1b1424');

  audio.init('wav');
  const sheet = effectsSheet();
  // sprite: { name: [startMs, lengthMs] } on the sound's descriptor. The guide shows it inside
  // loader.preload, but the installed Asset type has no sprite field, so audio.load takes it here.
  await new Promise<void>((resolve, reject) => {
    audio.load({ name: 'sfx', src: wavDataUri(sheet.samples), sprite: sheet.regions }, () => resolve(), () => reject(new Error('sfx failed to load')));
  });

  const label = new Text(320, 70, { font: 'sans-serif', size: 22, fillStyle: '#f0e6ff', textAlign: 'center', textBaseline: 'middle', text: 'sfx: ' + Object.keys(sheet.regions).join(', ') });
  app.world.addChild(label, 1);
  const orbs = Object.keys(sheet.regions).map((name, i) => {
    const orb = new Sprite(160 + i * 160, 220, { image: paintOrb(100, 40 + i * 110) });
    app.world.addChild(orb, 1);
    return [name, orb] as const;
  });

  // play(name, { sprite }) returns an id; duration(name, id) is that region's length.
  for (const [name, orb] of orbs) {
    button(stage.bar, name, () => {
      const id = audio.play('sfx', { sprite: name, volume: 0.7 });
      label.setText(`play('sfx', { sprite: '${name}' })  ${audio.duration('sfx', id).toFixed(2)}s`);
      const k = { s: 1.4 };
      new Tween(k).to({ s: 1 }, { duration: 300 }).onUpdate(() => {
        orb.currentTransform.identity();
        orb.scale(k.s);
      }).start();
    });
  }
  stage.caption('sprite: { blip: [0, 400], thump: [500, 400], hiss: [1000, 400] }');
});
