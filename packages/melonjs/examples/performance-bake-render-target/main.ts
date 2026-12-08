// Hand the sprite rt.canvas, never the CanvasRenderTarget wrapper
import { Application, CanvasRenderTarget, event, Renderable, Sprite, timer, type Renderer } from 'melonjs';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const COLS = 40;
const ROWS = 20;

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#161c28' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#161c28');
  const readout = stage.readout();
  // melonJS colour strings are hex, rgb() or names: hsl() is rejected, so build hex from channels.
  const hex = (v: number): string => Math.round(Math.min(255, v)).toString(16).padStart(2, '0');
  const color = (c: number, r: number): string => `#${hex(80 + c * 4)}${hex(90 + r * 7)}${hex(220 - c * 3 + r * 2)}`;

  // The slow way: 800 draw calls per frame.
  class Loose extends Renderable {
    constructor() {
      super(0, 0, 480, 270);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(): boolean {
      return true; // keep drawing, so the cost shows every frame
    }
    override draw(renderer: Renderer): void {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          renderer.setColor(color(c, r));
          renderer.fillRect(c * 12 + 1, r * 12 + 10, 10, 10);
        }
      }
    }
  }

  // The fast way: paint once into a render target, then use its canvas as a texture.
  const rt = new CanvasRenderTarget(480, 270, { context: '2d' });
  const ctx = rt.context as CanvasRenderingContext2D;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      ctx.fillStyle = color(c, r);
      ctx.fillRect(c * 12 + 1, r * 12 + 10, 10, 10);
    }
  }
  const baked = new Sprite(240, 135, { image: rt.canvas });
  class Spin extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.anchorPoint.set(0, 0);
      this.alwaysUpdate = true;
    }
    override update(): boolean {
      return true;
    }
  }

  const loose = new Loose();
  let isBaked = false;
  const show = (on: boolean): void => {
    isBaked = on;
    if (on) {
      app.world.removeChildNow(loose, true);
      app.world.addChild(baked, 1);
    } else {
      app.world.removeChildNow(baked, true);
      app.world.addChild(loose, 1);
    }
  };
  app.world.addChild(new Spin(), 0); // keeps frames coming in baked mode as well
  show(false);

  let t0 = 0;
  let total = 0;
  let frames = 0;
  const before = (): void => {
    t0 = timer.getTime();
  };
  const after = (): void => {
    total += timer.getTime() - t0;
    frames++;
  };
  event.on(event.GAME_BEFORE_DRAW, before);
  event.on(event.GAME_AFTER_DRAW, after);
  stage.onDispose(() => {
    event.off(event.GAME_BEFORE_DRAW, before);
    event.off(event.GAME_AFTER_DRAW, after);
  });
  timer.setInterval(
    () => {
      if (readout) readout.textContent = `${isBaked ? 'baked sprite' : '800 fillRect calls'}\ndraw pass: ${(frames ? total / frames : 0).toFixed(2)} ms average`;
      total = 0;
      frames = 0;
    },
    1000,
    false,
  );
  toggle(stage.bar, 'baked into a CanvasRenderTarget', false, show);
  if (stage.preview) timer.setInterval(() => show(!isBaked), 2200, false);
  stage.caption('the same 800 rectangles, loose and then baked');
});
