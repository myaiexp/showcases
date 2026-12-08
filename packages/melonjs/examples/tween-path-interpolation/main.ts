// to({ x: [a, b, c] }) is a path; the interpolation option shapes the corners
import { Application, Renderable, Sprite, timer, Tween, type Renderer } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const MODES = ['Linear', 'Bezier', 'CatmullRom'] as const;
type Mode = (typeof MODES)[number];
const XS = [60, 160, 260, 360, 440, 300, 120];
const YS = [200, 60, 180, 60, 150, 200, 110];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  class Marks extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
    }
    override draw(renderer: Renderer): void {
      renderer.setColor('#ff6b6b');
      XS.forEach((x, i) => renderer.fillRect(x - 3, (YS[i] ?? 0) - 3, 6, 6));
    }
  }
  app.world.addChild(new Marks(), 1);
  const ball = new Sprite(XS[0] ?? 0, YS[0] ?? 0, { image: discImage(11, '#ffd34d') });
  app.world.addChild(ball, 3);

  let tween: Tween | null = null;
  const run = (mode: Mode): void => {
    tween?.stop();
    ball.setPosition(XS[0] ?? 0, YS[0] ?? 0);
    // Each start() builds the path afresh from the current value, so a replay is the same path.
    tween = new Tween(ball.pos)
      .to({ x: XS, y: YS }, { duration: 4200, interpolation: Tween.Interpolation[mode], yoyo: true, repeat: Infinity, easing: Tween.Easing.Linear.None })
      .start();
  };
  run('CatmullRom');
  select(stage.bar, 'interpolation', MODES, 'CatmullRom', run);
  let i = 0;
  if (stage.preview) timer.setInterval(() => run(MODES[++i % MODES.length] ?? 'Linear'), 4800);
  stage.caption('red points are the path; the ball takes it with the chosen interpolation');
});
