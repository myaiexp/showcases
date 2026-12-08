// A tint multiplies the colours, so it can only darken; blendMode changes the composite
import { Application, Sprite, Text, timer } from 'melonjs';
import { heroSheet, HERO_FRAME } from '../../shared/art-hero.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const MODES = ['normal', 'additive', 'multiply', 'screen'] as const;

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#4a5a7a');
  const sheet = heroSheet();

  const make = (x: number, label: string): Sprite => {
    const s = new Sprite(x, 120, { image: sheet, framewidth: HERO_FRAME, frameheight: HERO_FRAME });
    s.addAnimation('idle', [4, 5], 450);
    s.setCurrentAnimation('idle');
    s.scale(3, 3);
    app.world.addChild(s, 1);
    app.world.addChild(new Text(x, 200, { font: 'Arial', size: 16, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: label }), 2);
    return s;
  };
  make(60, 'plain');
  make(150, 'setTint').setTint('#ff8000');
  make(240, 'alpha 0.4').alpha = 0.4;
  make(330, 'flipX(true)').flipX(true);
  const blended = make(420, 'blendMode');

  const apply = (m: (typeof MODES)[number]): void => {
    blended.blendMode = m;
  };
  select(stage.bar, 'blendMode', MODES, 'normal', apply);
  let i = 0;
  if (stage.preview) timer.setInterval(() => apply(MODES[++i % MODES.length] ?? 'normal'), 1300);
  stage.caption('the last sprite cycles its blendMode');
});
