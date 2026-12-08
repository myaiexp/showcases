// lerp between two directions shortens the vector; slerp walks the arc
import { Application, Renderable, Sprite, Text, Tween, Vector2d, type Renderer } from 'melonjs';
import { discImage } from '../../shared/art-hero.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const CX = 240;
  const CY = 150;
  const R = 90;

  const from = new Vector2d(1, 0);
  const to = new Vector2d(-1, 0.25).normalize();
  const driver = { t: 0 };

  const tipA = new Sprite(0, 0, { image: discImage(7, '#ff6b6b') });
  const tipB = new Sprite(0, 0, { image: discImage(7, '#39d98a') });
  app.world.addChild(tipA, 3);
  app.world.addChild(tipB, 3);
  const readout = new Text(240, 24, { font: 'Arial', size: 16, fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', text: '' });
  app.world.addChild(readout, 5);

  const tick = (): void => {
    // from.clone() allocates from a pool; a scratch vector would be cheaper in a hot loop.
    const a = from.clone().lerp(to, driver.t);
    const b = from.clone().slerp(to, driver.t);
    tipA.setPosition(CX + a.x * R, CY + a.y * R);
    tipB.setPosition(CX + b.x * R, CY + b.y * R);
    readout.setText(`length  lerp ${a.length().toFixed(2)}   slerp ${b.length().toFixed(2)}`);
  };
  class Guide extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(): boolean {
      tick();
      return true;
    }
    override draw(renderer: Renderer): void {
      renderer.setColor('#34456a');
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        renderer.fillRect(CX + Math.cos(a) * R - 1, CY + Math.sin(a) * R - 1, 2, 2);
      }
    }
  }
  app.world.addChild(new Guide(), 1);
  new Tween(driver).to({ t: 1 }, { duration: 2200, yoyo: true, repeat: Infinity, repeatDelay: 300 }).easing(Tween.Easing.Linear.None).start();
  stage.caption('red: lerp (shrinks mid-turn); green: slerp (stays on the circle)');
});
