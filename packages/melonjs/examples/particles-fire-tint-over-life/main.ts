// A campfire from three emitters: flame (tintOverLife, additive), sparks, smoke (normal blend)
import { Application, ParticleEmitter } from 'melonjs';
import { paintSoftDot } from '../../shared/art-props.ts';
import { slider } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0a0c12' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0a0c12');

  const dot = paintSoftDot(48);
  const x = 320;
  const y = 290;

  // Smoke first, so it draws under the flame: normal blending, dark, big and slow.
  const smoke = new ParticleEmitter(x, y - 40, {
    image: dot, width: 30, height: 10, tint: '#555a66', totalParticles: 40, angle: -Math.PI / 2, angleVariation: 0.3,
    speed: 2, minLife: 1400, maxLife: 2400, minStartScale: 0.6, maxStartScale: 1.0, minEndScale: 2.2, maxEndScale: 3.2,
    gravity: -0.01, textureAdditive: false,
  });
  // The flame: a white soft dot takes the tints as written. Opacity fades by itself.
  const flame = new ParticleEmitter(x, y, {
    image: dot, width: 36, height: 8, totalParticles: 110, angle: -Math.PI / 2, angleVariation: 0.25, speed: 3, speedVariation: 1,
    minLife: 500, maxLife: 950, minStartScale: 0.9, maxStartScale: 1.3, minEndScale: 0.1, maxEndScale: 0.3, gravity: -0.03,
    tintOverLife: ['#fff3b0', '#ffc455', '#ff8a26', '#e45414', '#a0280c'], textureAdditive: true,
  });
  // Sparks: few, small, quick and tossed wide.
  const sparks = new ParticleEmitter(x, y - 20, {
    width: 20, height: 6, tint: '#ffdd88', textureSize: 3, totalParticles: 18, angle: -Math.PI / 2, angleVariation: 0.7,
    speed: 7, speedVariation: 3, gravity: 0.12, minLife: 600, maxLife: 1400, textureAdditive: true,
  });
  for (const [e, z] of [[smoke, 1], [flame, 2], [sparks, 3]] as const) {
    app.world.addChild(e, z);
    e.streamParticles();
  }

  slider(stage.bar, 'flame speed', [1, 8, 0.25], 3, (v) => flame.reset({ speed: v }));
  stage.caption('tintOverLife: white hot to deep red');
});
