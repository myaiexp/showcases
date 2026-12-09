// A shape drawer class with particleInit for per-particle data and getSidesCount
import type { Container, IShapeDrawData, IShapeDrawer, Particle } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { freshEngine } from '../../shared/fresh-engine.ts';
import { createStage } from '../../shared/stage.ts';

/** A many-pointed burst; each particle gets its own point count when it is created. */
class BurstDrawer implements IShapeDrawer {
  readonly #points = new WeakMap<Particle, number>();

  // Runs once per particle: a good place for random per-particle geometry.
  particleInit(_container: Container, particle: Particle): void {
    this.#points.set(particle, 5 + Math.floor(Math.random() * 8));
  }

  // Shapes with corners report them, for features such as the light interaction's shadows.
  getSidesCount(particle: Particle): number {
    return this.#points.get(particle) ?? 5;
  }

  draw({ context, particle, radius }: IShapeDrawData): void {
    const points = this.getSidesCount(particle);
    for (let i = 0; i <= points * 2; i++) {
      const r = i % 2 === 0 ? radius : radius * 0.45;
      const a = (Math.PI * i) / points;
      context.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    context.closePath();
  }

  particleDestroy(particle: Particle): void {
    this.#points.delete(particle);
  }
}

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The page's engine closed registration on its first load, so this example gets its own.
  const engine = await freshEngine();
  await engine.pluginManager.register((e) => {
    e.pluginManager.addShape(['burst'], () => Promise.resolve(new BurstDrawer()));
  });
  stage.own(
    await engine.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#100c08' },
        particles: {
          number: { value: stage.preview ? 18 : 40 },
          shape: { type: 'burst' },
          paint: { fill: { enable: true, color: { value: ['#ffbe0b', '#fb5607', '#ff006e', '#ffffff'] } } },
          size: { value: { min: 6, max: stage.preview ? 13 : 22 } },
          rotate: { value: { min: 0, max: 360 }, direction: 'random', animation: { enable: true, speed: 10 } },
          move: { enable: true, speed: 1, outModes: 'bounce' },
        },
      },
    }),
  );

  stage.say('class BurstDrawer implements IShapeDrawer');
  return stage.dispose;
};

export default mount;
