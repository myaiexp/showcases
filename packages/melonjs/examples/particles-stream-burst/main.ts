// ParticleEmitter: nothing shows until streamParticles() or burstParticles() is called
import { Application, ParticleEmitter, timer } from 'melonjs';
import { button, slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0d1220' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0d1220');

  // No image: white squares of textureSize px, coloured by tint. A fountain.
  const fountain = new ParticleEmitter(180, 320, {
    width: 6, height: 6, tint: '#5ac8ff', totalParticles: 90, textureSize: 6,
    angle: -Math.PI / 2, angleVariation: 0.3, speed: 18, speedVariation: 4, gravity: 0.5, minLife: 700, maxLife: 1500,
  });
  app.world.addChild(fountain, 1);
  fountain.streamParticles(); // continuous, until stopStream()

  // A burst: totalParticles launched at once, then the emitter sits idle until the next call.
  const popper = new ParticleEmitter(460, 200, {
    width: 20, height: 20, tint: '#ffd23f', totalParticles: 60, textureSize: 7,
    angle: 0, angleVariation: Math.PI, speed: 5, speedVariation: 2, gravity: 0.08, minLife: 400, maxLife: 900,
  });
  app.world.addChild(popper, 1);
  timer.setInterval(() => popper.burstParticles(), 1200);

  button(stage.bar, 'burst 120', () => popper.burstParticles(120));
  button(stage.bar, 'stop stream', () => fountain.stopStream());
  button(stage.bar, 'start stream', () => fountain.streamParticles());
  slider(stage.bar, 'fountain speed', [4, 30, 0.5], 18, (v) => fountain.reset({ speed: v }));
  stage.caption('streamParticles() / burstParticles()');
});
