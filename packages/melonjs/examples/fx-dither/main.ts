// DitherEffect on the camera: levels per channel, or a palette of your own
import { Application, DitherEffect, Sprite, timer } from 'melonjs';
import { paintScene } from '../../shared/art-props.ts';
import { select, slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');

  const sun = new Sprite(320, 180, { image: paintScene(640, 360) });
  app.world.addChild(sun, 1);

  // A four-green palette, as a handheld screen would show it.
  const greens = [[0.06, 0.22, 0.06], [0.19, 0.38, 0.19], [0.55, 0.67, 0.06], [0.61, 0.74, 0.06]];
  const dither = new DitherEffect(app.renderer, { palette: greens, size: 3 });
  app.viewport.addPostEffect(dither);

  const modes = ['green palette', '4 levels', '2 levels'] as const;
  type Mode = (typeof modes)[number];
  const apply = (m: Mode) => {
    if (m === 'green palette') dither.setPalette(greens);
    else {
      dither.setPalette(null);
      dither.setLevels(m === '4 levels' ? 4 : 2);
    }
  };
  // The card cycles through the three looks.
  let manual = false;
  let step = 0;
  timer.setInterval(() => {
    if (!manual) apply(modes[++step % modes.length] as Mode);
  }, 2000);

  select(stage.bar, 'colours', modes, 'green palette', (m) => {
    manual = true;
    apply(m);
  });
  slider(stage.bar, 'pixel size', [1, 8, 1], 3, (v) => dither.setSize(v));
  slider(stage.bar, 'strength', [0, 1, 0.05], 1, (v) => dither.setStrength(v));
  stage.caption('DitherEffect { palette | levels, size }');
});
