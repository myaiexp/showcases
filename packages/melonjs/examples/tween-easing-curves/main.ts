// One Tween per pick: the easing is a (k) => k function, so the same function draws the plot
import { Application, Renderable, Sprite, Text, timer, Tween, type Renderer } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const FAMILIES = ['Linear', 'Quadratic', 'Cubic', 'Quartic', 'Quintic', 'Sinusoidal', 'Exponential', 'Circular', 'Elastic', 'Back', 'Bounce'] as const;
const DIRS = ['In', 'Out', 'InOut'] as const;
type Family = (typeof FAMILIES)[number];
type Dir = (typeof DIRS)[number];
type Fn = (k: number) => number;

class Plot extends Renderable {
  fn: Fn = (k) => k;
  constructor() {
    super(0, 0, 160, 160);
    this.anchorPoint.set(0, 0);
  }
  override draw(renderer: Renderer): void {
    renderer.setColor('#34456a');
    renderer.fillRect(40, 60, 160, 1);
    renderer.fillRect(40, 220, 160, 1);
    renderer.setColor('#4cc3ff');
    for (let i = 0; i <= 80; i++) renderer.fillRect(40 + i * 2, 220 - this.fn(i / 80) * 160 - 1, 2, 3);
  }
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');

  const plot = new Plot();
  app.world.addChild(plot, 1);
  const name = new Text(340, 40, { font: 'Arial', size: 20, fillStyle: '#ffffff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(name, 5);
  // The ball rides a vertical track at x = 340; the plot's y axis is the same distance.
  const ball = new Sprite(340, 220, { image: discImage(12, '#ffd34d') });
  app.world.addChild(ball, 3);

  let tween: Tween | null = null;
  const pick = (family: Family, dir: Dir): void => {
    tween?.stop();
    // Linear has a single curve called None; the others have In, Out and InOut.
    const fn = (family === 'Linear' ? Tween.Easing.Linear.None : Tween.Easing[family][dir]) as Fn;
    plot.fn = fn;
    name.setText(`Tween.Easing.${family}.${family === 'Linear' ? 'None' : dir}`);
    ball.pos.y = 220;
    tween = new Tween(ball.pos)
      .to({ y: 60 }, { duration: 1400, easing: fn, yoyo: true, repeat: Infinity, repeatDelay: 300 })
      .start();
  };
  let family: Family = 'Quadratic';
  let dir: Dir = 'Out';
  pick(family, dir);
  select(stage.bar, 'family', FAMILIES, family, (v) => pick((family = v), dir));
  select(stage.bar, 'direction', DIRS, dir, (v) => pick(family, (dir = v)));

  let i = 0;
  if (stage.preview) timer.setInterval(() => pick(FAMILIES[++i % FAMILIES.length] ?? 'Linear', 'Out'), 3200);
  stage.caption('Out arrives decisively; Back and Elastic leave the track');
});
