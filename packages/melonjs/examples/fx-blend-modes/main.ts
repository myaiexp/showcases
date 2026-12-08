// sprite.blendMode: the same gradient discs composited eleven different ways
import { Application, Sprite, timer, Tween } from 'melonjs';
import { makeCanvas, paintScene } from '../../shared/art-props.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

// Six ride fixed-function blend state; the rest capture the destination (costly per draw).
const MODES = ['normal', 'additive', 'multiply', 'screen', 'exclusion', 'overlay', 'difference', 'hard-light', 'soft-light', 'darken', 'lighten'] as const;

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#000000');
  app.world.addChild(new Sprite(320, 180, { image: paintScene(640, 360) }), 1);

  // Three coloured discs sliding across the backdrop.
  const [disc, g] = makeCanvas(140, 140);
  const grad = g.createRadialGradient(70, 70, 4, 70, 70, 68);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(1, '#2060ff');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(70, 70, 68, 0, Math.PI * 2);
  g.fill();
  const sprites = [0, 1, 2].map((i) => {
    const s = new Sprite(160 + i * 160, 180, { image: disc });
    s.tint.parseCSS(['#ff5050', '#50ff70', '#ffd040'][i] as string);
    app.world.addChild(s, 2);
    new Tween(s.pos).to({ y: 120 + (i % 2) * 120 }, { duration: 1800 + i * 300, yoyo: true, repeat: Infinity }).start();
    return s;
  });

  let mode = 0;
  const set = (m: string) => {
    for (const s of sprites) s.blendMode = m;
    stage.caption(`blendMode = '${m}'`);
  };
  set(MODES[0]);
  let manual = false;
  timer.setInterval(() => {
    if (!manual) set(MODES[++mode % MODES.length] as string);
  }, 1800);

  select(stage.bar, 'blendMode', MODES, 'normal', (m) => {
    manual = true;
    set(m);
  });
});
