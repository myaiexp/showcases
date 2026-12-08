// An arcade attract loop: two Stages swapped by fade, mask and pixelate transitions
import { Application, Polygon, Renderable, type Renderer, ScanlineEffect, Stage, state, Text, timer, Tween } from 'melonjs';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

const SCORES = [
  ['MEL', 98250],
  ['ONJ', 87400],
  ['ASE', 71120],
  ['CRT', 55300],
  ['SAT', 41870],
] as const;

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(480, 270, { ...stage.settings, backgroundColor: '#000000' });
  await app.init();

  // A CRT look on the default camera, which every stage here shares.
  app.viewport.addPostEffect(new ScanlineEffect(app.renderer, { opacity: 0.35, curvature: 0.04, vignetteStrength: 0.45 }));

  /** A field of stars streaming left: something moving behind both screens. */
  class Stars extends Renderable {
    stars = Array.from({ length: 70 }, () => ({ x: Math.random() * 480, y: Math.random() * 270, v: 20 + Math.random() * 90 }));
    constructor() {
      super(0, 0, 480, 270);
      this.anchorPoint.set(0, 0);
    }
    override update(dt: number): boolean {
      for (const s of this.stars) s.x = (s.x - (s.v * dt) / 1000 + 480) % 480;
      return true;
    }
    override draw(renderer: Renderer): void {
      for (const s of this.stars) {
        renderer.setColor(s.v > 80 ? '#ffffff' : '#6b7aa8');
        renderer.fillRect(s.x, s.y, s.v > 80 ? 2 : 1, 1);
      }
    }
  }

  class TitleScreen extends Stage {
    tweens: Tween[] = [];
    override onResetEvent(app: Application): void {
      app.world.addChild(new Stars(), 0);
      // A Gradient as fillStyle: the ramp runs down one line of the label's own bake.
      const ramp = app.renderer.createLinearGradient(0, 0, 0, 56);
      ramp.addColorStop(0, '#fff6a8');
      ramp.addColorStop(0.5, '#ff9d2e');
      ramp.addColorStop(1, '#ff2e7a');
      const title = new Text(240, 104, { font: 'Arial Black, Arial', size: 50, fillStyle: ramp, strokeStyle: '#2a0a3a', lineWidth: 6, textAlign: 'center', textBaseline: 'middle', text: 'MELON ARCADE' });
      app.world.addChild(title, 2);
      const start = new Text(240, 190, { font: 'Courier New, monospace', size: 18, fillStyle: '#7ef9ff', textAlign: 'center', text: 'INSERT COIN' });
      app.world.addChild(start, 2);
      // Blink with a yoyo tween on alpha.
      this.tweens = [new Tween(start).to({ alpha: 0.1 }, { duration: 450, yoyo: true, repeat: Infinity }).start()];
    }
    // Running tweens outlive the stage that made them: stop them before their targets go.
    override onDestroyEvent(): void {
      for (const t of this.tweens) t.stop();
    }
  }

  class ScoreScreen extends Stage {
    tweens: Tween[] = [];
    override onResetEvent(app: Application): void {
      this.tweens = [];
      app.world.addChild(new Stars(), 0);
      app.world.addChild(new Text(240, 34, { font: 'Courier New, monospace', size: 22, fillStyle: '#ff2e7a', textAlign: 'center', text: 'HIGH SCORES' }), 2);
      SCORES.forEach(([name, score], i) => {
        // Left-aligned, so a typewriter reveal does not slide the line sideways.
        const line = new Text(150, 78 + i * 32, { font: 'Courier New, monospace', size: 20, fillStyle: i === 0 ? '#fff6a8' : '#ffffff', textAlign: 'left', text: `${i + 1}. ${name}  ${String(score).padStart(6, '0')}` });
        line.visibleRatio = 0;
        app.world.addChild(line, 2);
        this.tweens.push(new Tween(line).to({ visibleRatio: 1 }, { duration: 700, delay: 250 + i * 300 }).start());
      });
    }
    override onDestroyEvent(): void {
      for (const t of this.tweens) t.stop();
    }
  }

  state.set(state.MENU, new TitleScreen());
  state.set(state.SCORE, new ScoreScreen());

  // A five-pointed star, unit-sized and centred on the origin, for the mask transition.
  const star = new Polygon(
    0,
    0,
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 0.22 : 0.5;
      return { x: Math.cos(a) * r, y: Math.sin(a) * r };
    }) as [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }],
  );
  type Kind = 'fade' | 'mask' | 'pixelate' | 'cycle';
  let kind: Kind = 'cycle';
  let turn = 0;
  const setTransition = (k: Exclude<Kind, 'cycle'>): void => {
    // state.transition is global and sticky: it applies to every later state.change.
    if (k === 'fade') state.transition('fade', '#ffffff', 250);
    if (k === 'mask') state.transition('mask', '#000000', 450, star);
    if (k === 'pixelate') state.transition('pixelate', '#000000', 400);
  };

  state.change(state.MENU);
  timer.setInterval(() => {
    const kinds = ['fade', 'mask', 'pixelate'] as const;
    setTransition(kind === 'cycle' ? kinds[turn++ % 3]! : kind);
    state.change(state.isCurrent(state.MENU) ? state.SCORE : state.MENU);
  }, 3200);

  select(stage.bar, 'transition', ['cycle', 'fade', 'mask', 'pixelate'] as const, kind, (v) => (kind = v));
  stage.caption(stage.preview ? 'Stages and state.transition' : 'Two Stages swapped by state.change; state.transition fade / mask (a star Polygon) / pixelate; ScanlineEffect on the camera');
});
