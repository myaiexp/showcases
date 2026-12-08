// draw() is not pre-translated to pos, and update() must return true to be redrawn
import { Application, Renderable, type Renderer } from 'melonjs';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

class Radar extends Renderable {
  angle = 0;
  buggy = false;
  constructor(x: number, y: number, size: number) {
    super(x, y, size, size);
    // preDraw applies the anchor offset but not pos: zero it so pos is the top-left corner.
    this.anchorPoint.set(0, 0);
  }
  override update(dt: number): boolean {
    this.angle += dt * 0.003;
    return true; // "I changed, redraw me": nothing else would repaint a self-animating object
  }
  override draw(renderer: Renderer): void {
    renderer.lineWidth = 2; // a 1px line vanishes when the view is scaled down
    // The correct form reads this.pos; the buggy one draws at the parent's origin.
    const x = this.buggy ? 0 : this.pos.x;
    const y = this.buggy ? 0 : this.pos.y;
    const r = this.width / 2;
    renderer.setColor('#12302a');
    renderer.fillRect(x, y, this.width, this.height);
    renderer.setColor('#39d98a');
    renderer.strokeRect(x, y, this.width, this.height);
    renderer.strokeLine(x + r, y, x + r, y + this.height);
    renderer.strokeLine(x, y + r, x + this.width, y + r);
    for (let i = 0; i < 24; i++) {
      renderer.setGlobalAlpha(1 - i / 24);
      const a = this.angle - i * 0.05;
      renderer.strokeLine(x + r, y + r, x + r + Math.cos(a) * r, y + r + Math.sin(a) * r);
    }
    renderer.setGlobalAlpha(1);
  }
}

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const radar = new Radar(170, 55, 160);
  app.world.addChild(radar, 1);
  toggle(stage.bar, 'draw at (0, 0): the bug', false, (v) => (radar.buggy = v));
  stage.caption('update() returns true each frame; draw() offsets by this.pos');
});
