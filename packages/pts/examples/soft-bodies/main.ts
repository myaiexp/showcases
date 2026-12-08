// A physics World of soft polygon Bodies and round Particles that fall, collide and can be dragged
import { Body, CanvasSpace, Color, Geom, Num, Particle, Polygon, Pt, World } from 'pts';
import type { Mount } from '@/types.ts';
import { createGhost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag any shape or ball: it is pinned to the pointer while you hold it.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#10131f', retina: true }));
  const form = space.getForm();

  const hex = (hue: number, l = 0.72): string => Color.oklch(l, 0.15, hue).toMode('rgb', true).hex;
  const hues = new WeakMap<object, number>();
  let world: World;
  let grabbed: Particle | null = null;
  let spawned = 0;

  // A soft polygon: its vertices are Particles joined by edge constraints (stiff 0 to 1).
  const spawnBody = (x: number, y: number): void => {
    const sides = 3 + Math.floor(Num.random() * 5);
    const size = (stage.preview ? 16 : 24) + Num.random() * 14;
    const body = Body.fromGroup(Polygon.fromCenter([x, y], size, sides), 0.25 + Num.random() * 0.7);
    hues.set(body, (spawned++ * 47) % 360);
    world.add(body);
    if (world.bodyCount > (stage.preview ? 6 : 9)) world.removeBody(0);
  };

  const spawnBall = (x: number, y: number): void => {
    const p = new Particle(x, y).size(4 + Num.random() * 6);
    hues.set(p, (spawned++ * 47 + 180) % 360);
    world.add(p);
    if (world.particleCount > (stage.preview ? 24 : 44)) world.removeParticle(0);
  };

  // The particle nearest the pointer, among the free particles and every body vertex.
  const nearest = (at: Pt): Particle | null => {
    let best: Particle | null = null;
    let bd = 70;
    const all: Particle[] = [];
    for (let i = 0; i < world.particleCount; i++) all.push(world.particle(i)!);
    for (let i = 0; i < world.bodyCount; i++) all.push(...(world.body(i)! as unknown as Particle[]));
    for (const p of all) {
      const d = p.$subtract(at).magnitude();
      if (d < bd) [best, bd] = [p, d];
    }
    return best;
  };

  space.add({
    start: () => {
      Num.seed('soft-bodies');
      world = new World(space.innerBound, 0.995, 700);
      world.drawBodies((b) => {
        const h = hues.get(b) ?? 0;
        form.fillOnly(hex(h, 0.55) + 'cc').polygon(b);
        form.strokeOnly(hex(h, 0.85), 2, 'round').polygon(b);
        form.fillOnly(hex(h, 0.9)).points(b, 2.5, 'circle');
      });
      world.drawParticles((p) => {
        form.fillOnly(hex(hues.get(p) ?? 0)).point(p, p.radius, 'circle');
      });
      for (let i = 0; i < 4; i++) spawnBody(space.width * (0.2 + i * 0.2), space.height * 0.2);
      for (let i = 0; i < 14; i++) spawnBall(Num.random() * space.width, Num.random() * space.height * 0.4);
    },

    animate: (_time, ftime) => {
      if (!world) return;
      if (grabbed) grabbed.position = space.pointer;
      world.update(ftime);
      if (grabbed) form.strokeOnly('#fff', 1.5).point(grabbed, 10, 'circle');
    },

    action: (type) => {
      if (type === 'down' && !grabbed) {
        grabbed = nearest(space.pointer);
        if (grabbed) grabbed.lock = true;
      } else if ((type === 'up' || type === 'drop') && grabbed) {
        grabbed.lock = false;
        grabbed = null;
      }
    },
  });

  space.bindMouse().bindTouch().play();
  stage.every(stage.preview ? 1300 : 1000, () => {
    if (!world) return;
    spawnBody(space.width * (0.15 + Num.random() * 0.7), -20 + 30);
    if (Num.random() < 0.6) spawnBall(space.width * (0.1 + Num.random() * 0.8), 10);
  });

  // The ghost picks up a shape, swings it up and flings it, over and over.
  const ghost = createGhost(stage, space);
  stage.play(async () => {
    await stage.wait(1500);
    while (!stage.disposed) {
      const b = world.bodyCount ? world.body(Math.floor(Num.random() * world.bodyCount)) : undefined;
      if (b) {
        const c = Geom.centroid(b);
        const to: [number, number] = [Num.clamp(c.x + (Num.random() - 0.5) * 300, 40, space.width - 40), Math.max(40, c.y - 150)];
        await ghost.drag([[c.x, c.y], [c.x, c.y - 60], to], 900);
      }
      await stage.wait(1800);
    }
  });

  stage.slider('Gravity', { min: 0, max: 1500, step: 50, value: 700, onInput: (v) => world && (world.gravity = new Pt(0, v)) });
  stage.slider('Friction', { min: 0.9, max: 1, step: 0.005, value: 0.995, onInput: (v) => world && (world.friction = v) });
  stage.say(stage.preview ? 'World, Body.fromGroup' : 'World.add(Body.fromGroup(...)) and world.update(ftime); drag with particle.position');
  return stage.dispose;
};

export default mount;
