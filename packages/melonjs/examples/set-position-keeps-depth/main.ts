// pos is a 3D vector: set(x, y) defaults z to 0, setPosition(x, y) leaves it alone
import { Application, Sprite, timer } from 'melonjs';
import { blockImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

class Mover extends Sprite {
  t = 0;
  readonly keepDepth: boolean;
  constructor(x: number, y: number, color: string, keepDepth: boolean) {
    super(x, y, { image: blockImage(70, 70, color) });
    this.keepDepth = keepDepth;
  }
  override update(dt: number): boolean {
    this.t += dt * 0.002;
    const x = 120 + (this.keepDepth ? 240 : 0) + Math.sin(this.t) * 40;
    const y = 135 + Math.cos(this.t) * 30;
    if (this.keepDepth) this.setPosition(x, y); // z untouched
    else this.pos.set(x, y); // z becomes 0
    return true;
  }
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();

  const a = new Mover(120, 135, '#ff6b6b', false);
  const b = new Mover(360, 135, '#4cc3ff', true);
  // The depth each one is given here is the z argument.
  app.world.addChild(a, 7);
  app.world.addChild(b, 9);
  timer.setInterval(() => {
    const text = `pos.set(x, y)      depth: ${a.depth}\nsetPosition(x, y)  depth: ${b.depth}`;
    if (readout) readout.textContent = text;
  }, 200);
  stage.caption('red uses pos.set, blue uses setPosition; both were added with a z');
});
