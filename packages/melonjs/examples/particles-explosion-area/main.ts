// A one-shot explosion emitter per click: sized to the source, removed when it is done
import { Application, ParticleEmitter, timer } from 'melonjs';
import { paintSoftDot } from '../../shared/art-props.ts';
import { button } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#10121a' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#10121a');

  const dot = paintSoftDot(40);
  let alive = 0;
  const explode = (cx: number, cy: number, radius: number) => {
    // The constructor centres the spawn area on the point it is given: pass the source's centre.
    const area = radius * 2;
    const boom = new ParticleEmitter(cx, cy, {
      image: dot, width: area, height: area, totalParticles: 70, angle: 0, angleVariation: Math.PI, speed: 5, speedVariation: 3,
      minLife: 400, maxLife: 900, minStartScale: 0.5, maxStartScale: 1.1, minEndScale: 0, maxEndScale: 0.2, gravity: 0.05,
      tintOverLife: ['#ffffff', '#ffd27a', '#ff6a2a', '#5a1a10'], textureAdditive: true,
      autoDestroyOnComplete: true, // gone when its particles have finished
      onComplete: () => {
        alive--;
        stage.caption(`emitters alive: ${alive}`);
      },
    });
    app.world.addChild(boom, 1);
    boom.burstParticles();
    alive++;
  };

  // On its own the card blows things up at random spots with random source sizes.
  let n = 0;
  timer.setInterval(() => {
    n++;
    explode(80 + ((n * 137) % 480), 90 + ((n * 71) % 190), 6 + (n % 4) * 14);
  }, 650);

  button(stage.bar, 'boom (small source)', () => explode(120 + Math.random() * 400, 100 + Math.random() * 160, 4));
  button(stage.bar, 'boom (large source)', () => explode(120 + Math.random() * 400, 100 + Math.random() * 160, 50));
  stage.caption('width/height = spawn area; autoDestroyOnComplete');
});
