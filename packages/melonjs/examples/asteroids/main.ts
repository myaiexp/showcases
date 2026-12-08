// A small asteroids game: pooled bullets, polygon bodies, particle bursts, camera shake
import { Application, createPool, input, ParticleEmitter, Renderable, Trail, Vector2d } from 'melonjs';
import { toggle } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';
import { Bullet, H, Rock, Ship, W } from './actors.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(W, H, { ...stage.settings, backgroundColor: '#04060c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#04060c');

  const ship = new Ship();
  app.world.addChild(ship, 5);
  // The exhaust: a Trail fed by hand, only while the engine burns.
  const exhaust = new Trail({ width: 5, lifetime: 260, gradient: ['#ffffff', '#ff8a26', '#ff000000'] });
  exhaust.blendMode = 'additive';
  app.world.addChild(exhaust, 4);

  // Bullets come from a pool: removing one from the world hands it back to the pool.
  const bullets = createPool((x: number, y: number, angle: number) => {
    const instance = new Bullet();
    instance.launch(x, y, angle);
    return { instance, reset: (x: number, y: number, a: number) => instance.launch(x, y, a) };
  });

  const spawnRock = (x: number, y: number, radius: number): void => {
    const a = Math.random() * Math.PI * 2;
    const speed = (24 / radius) * (0.6 + Math.random() * 0.6);
    app.world.addChild(new Rock(x - radius, y - radius, radius, new Vector2d(Math.cos(a) * speed, Math.sin(a) * speed)), 2);
  };
  const rocks = (): Rock[] => app.world.getChildren().filter((c): c is Rock => c instanceof Rock && !c.hit);
  for (let i = 0; i < 5; i++) spawnRock(Math.random() * W, Math.random() < 0.5 ? 20 : H - 20, 24);

  const burst = (x: number, y: number, radius: number): void => {
    const debris = new ParticleEmitter(x, y, {
      width: radius,
      height: radius,
      totalParticles: Math.round(radius * 2),
      angleVariation: Math.PI * 2,
      speed: 2,
      speedVariation: 1.5,
      minLife: 300,
      maxLife: 800,
      textureSize: 3,
      tintOverLife: ['#ffffff', '#ffd27a', '#7a3a10'],
      blendMode: 'additive',
      autoDestroyOnComplete: true,
    });
    app.world.addChild(debris, 6);
    debris.burstParticles();
  };

  input.bindKey(input.KEY.LEFT, 'left');
  input.bindKey(input.KEY.RIGHT, 'right');
  input.bindKey(input.KEY.UP, 'thrust');
  input.bindKey(input.KEY.SPACE, 'fire');

  let autopilot = stage.preview;
  let cooldown = 0;
  let clock = 0;

  /** The game loop's per-frame rules, as a renderable that only updates. */
  class Rules extends Renderable {
    constructor() {
      super(0, 0, 1, 1);
      this.alwaysUpdate = true;
    }
    override update(dt: number): boolean {
      clock += dt;
      let turn = (input.isKeyPressed('right') ? 1 : 0) - (input.isKeyPressed('left') ? 1 : 0);
      let thrust = input.isKeyPressed('thrust');
      let fire = input.isKeyPressed('fire');
      if (autopilot) {
        // Aim at the nearest rock, ease forward now and then, and keep firing.
        const target = rocks().sort((a, b) => a.pos.distance(ship.pos) - b.pos.distance(ship.pos))[0];
        if (target) {
          const want = Math.atan2(target.pos.y + target.radius - ship.pos.y, target.pos.x + target.radius - ship.pos.x);
          const diff = Math.atan2(Math.sin(want - ship.angle), Math.cos(want - ship.angle));
          turn = Math.max(-1, Math.min(1, diff * 3));
          fire = Math.abs(diff) < 0.3;
        }
        thrust = Math.sin(clock / 900) > 0.7;
      }
      ship.steer(turn, thrust, dt);
      if (thrust) exhaust.addPoint(ship.pos.x - Math.cos(ship.angle) * 8, ship.pos.y - Math.sin(ship.angle) * 8);

      cooldown -= dt;
      if (fire && cooldown <= 0) {
        app.world.addChild(bullets.get(ship.nose.x, ship.nose.y, ship.angle), 3);
        cooldown = 220;
      }

      for (const b of app.world.getChildren()) {
        if (!(b instanceof Bullet)) continue;
        if (b.target) {
          const rock = b.target;
          const cx = rock.pos.x + rock.radius;
          const cy = rock.pos.y + rock.radius;
          burst(cx, cy, rock.radius);
          app.viewport.shake(rock.radius / 6, 160);
          app.world.removeChild(rock);
          if (rock.radius > 10) {
            spawnRock(cx, cy, rock.radius / 2);
            spawnRock(cx, cy, rock.radius / 2);
          }
          app.world.removeChild(b);
        } else if (b.life <= 0) {
          app.world.removeChild(b);
        }
      }
      // Keep the field busy: a new big rock drifts in from an edge when it thins out.
      if (rocks().length < 4) spawnRock(Math.random() < 0.5 ? -20 : W + 20, Math.random() * H, 24);
      return true;
    }
  }
  app.world.addChild(new Rules(), 0);

  toggle(stage.bar, 'autopilot', autopilot, (v) => (autopilot = v));
  stage.caption(stage.preview ? 'createPool, polygon bodies, shake' : 'Click the game: ← → turn, ↑ thrust, Space fire (or turn on autopilot)');
});
