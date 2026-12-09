// A custom plugin whose draw hook paints the particles' centre of mass every frame
import type { Container, IContainerPlugin, IPlugin } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { freshEngine } from '../../shared/fresh-engine.ts';
import { createStage } from '../../shared/stage.ts';

/** Draws a line from every particle to their shared centre of mass. */
class CentroidInstance implements IContainerPlugin {
  readonly container: Container;

  constructor(container: Container) {
    this.container = container;
  }

  draw(context: OffscreenCanvasRenderingContext2D): void {
    const list = this.container.particles.filter(() => true);
    if (!list.length) return;
    const cx = list.reduce((s, p) => s + p.position.x, 0) / list.length;
    const cy = list.reduce((s, p) => s + p.position.y, 0) / list.length;
    context.save();
    context.strokeStyle = 'rgba(255, 200, 87, 0.12)';
    context.beginPath();
    for (const p of list) {
      context.moveTo(cx, cy);
      context.lineTo(p.position.x, p.position.y);
    }
    context.stroke();
    context.fillStyle = '#ffc857';
    context.beginPath();
    context.arc(cx, cy, 5, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }
}

/** The plugin itself: which option switches it on, and an instance per container. */
const centroidPlugin: IPlugin = {
  id: 'showcase-centroid',
  needsPlugin: (options) => !!(options as { centroid?: boolean } | undefined)?.centroid,
  loadOptions: () => {},
  getPlugin: (container) => Promise.resolve(new CentroidInstance(container)),
};

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The page's engine closed registration on its first load, so this example gets its own.
  const engine = await freshEngine();
  // addPlugin is only allowed inside a register() loader.
  await engine.pluginManager.register((e) => {
    e.pluginManager.addPlugin(centroidPlugin);
  });
  stage.own(
    await engine.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#0d0d12' },
        // The option the plugin's needsPlugin() looks for.
        centroid: true,
        particles: {
          number: { value: stage.preview ? 25 : 50 },
          paint: { fill: { enable: true, color: { value: '#e0e0ff' } } },
          size: { value: { min: 2, max: 4 } },
          move: { enable: true, speed: 1.5, outModes: 'bounce' },
        },
      },
    }),
  );

  stage.say("addPlugin({ id, needsPlugin, getPlugin }) with a draw() hook");
  return stage.dispose;
};

export default mount;
