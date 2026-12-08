// Rockets climb on a Trail, burst into ParticleEmitters and glow through a camera bloom
import { Application, BloomEffect, ParticleEmitter, Renderable, type Renderer, timer, Trail } from 'melonjs';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

/** Each shell's colours over a spark's life: white-hot, its hue, then a dim ember. */
const SHELLS = [
  ['#ffffff', '#ffe27a', '#ff9a2e', '#7a2a08'],
  ['#ffffff', '#9ef0ff', '#2ea8ff', '#0a2a6a'],
  ['#ffffff', '#ffb0f0', '#ff3fb4', '#4a0830'],
  ['#ffffff', '#c8ffb0', '#4dff6a', '#0a4a14'],
];

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#05060f' });
  await app.init();
  // The setting above only paints the page behind the canvas; the frame clears to this.
  app.renderer.backgroundColor.parseCSS('#05060f');

  // Bloom on the camera: every bright pixel of the frame bleeds light into its neighbours.
  const bloom = new BloomEffect(app.renderer, { threshold: 0.45, intensity: 1.3, radius: 3 });
  app.viewport.addPostEffect(bloom);

  // A soft white dot for the sparks: white, so tintOverLife gives it its colours.
  const dot = document.createElement('canvas');
  dot.width = dot.height = 16;
  const g = dot.getContext('2d')!;
  const grad = g.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.35, 'rgba(255,255,255,0.8)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 16, 16);

  /** A shell: climbs, slows under gravity, and bursts at the top of its arc. */
  class Rocket extends Renderable {
    vx: number;
    vy: number;
    trail: Trail;
    colours: string[];
    constructor(x: number, colours: string[]) {
      super(x, 360, 4, 4);
      this.colours = colours;
      this.vx = (Math.random() - 0.5) * 60;
      this.vy = -(320 + Math.random() * 90);
      this.alwaysUpdate = true;
      // The trail samples the rocket's pos every frame and fades each point out.
      this.trail = new Trail({ target: this, length: 24, width: 4, lifetime: 450, gradient: ['#ffffff', colours[2]!, '#00000000'] });
      this.trail.blendMode = 'additive';
      app.world.addChild(this.trail, 2);
    }

    override update(dt: number): boolean {
      const s = dt / 1000;
      this.pos.x += this.vx * s;
      this.pos.y += this.vy * s;
      this.vy += 220 * s;
      if (this.vy > -10) this.burst();
      return true;
    }

    override draw(renderer: Renderer): void {
      renderer.setColor('#fff7d0');
      renderer.fillEllipse(this.pos.x, this.pos.y, 2, 2);
    }

    burst(): void {
      const sparks = new ParticleEmitter(this.pos.x, this.pos.y, {
        width: 8,
        height: 8,
        image: dot,
        totalParticles: stage.preview ? 80 : 160,
        angle: 0,
        angleVariation: Math.PI * 2, // a full circle of sparks
        speed: 3.6,
        speedVariation: 1.6,
        minStartScale: 0.6,
        maxStartScale: 1.1,
        minEndScale: 0.2,
        maxEndScale: 0.4,
        gravity: 0.06,
        minLife: 900,
        maxLife: 1600,
        tintOverLife: this.colours,
        blendMode: 'additive',
        autoDestroyOnComplete: true, // the emitter removes itself once its last spark dies
      });
      app.world.addChild(sparks, 3);
      sparks.burstParticles();
      app.world.removeChild(this.trail);
      app.world.removeChild(this);
    }
  }

  // Engine timers pause with the game and die with it.
  let every = 700;
  const launch = (): void => {
    app.world.addChild(new Rocket(120 + Math.random() * 400, SHELLS[Math.floor(Math.random() * SHELLS.length)]!), 4);
  };
  launch();
  let id = timer.setInterval(launch, every);

  slider(stage.bar, 'launch every (ms)', [200, 1500, 50], every, (v) => {
    every = v;
    timer.clearInterval(id);
    id = timer.setInterval(launch, every);
  });
  slider(stage.bar, 'bloom threshold', [0, 1, 0.05], bloom.threshold, (v) => bloom.setThreshold(v));
  slider(stage.bar, 'bloom intensity', [0, 3, 0.1], bloom.intensity, (v) => bloom.setIntensity(v));
  stage.caption(stage.preview ? 'Trail, ParticleEmitter, BloomEffect' : 'Trail behind each rocket, a ParticleEmitter burst (tintOverLife, additive), BloomEffect on the camera');
});
