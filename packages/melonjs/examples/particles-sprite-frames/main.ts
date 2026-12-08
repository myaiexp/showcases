// A 4 x 1 sprite sheet of shards: an animated sequence, and random frames for debris
import { Application, ParticleEmitter, timer } from 'melonjs';
import { makeCanvas } from '../../shared/art-props.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#14101c' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#14101c');

  // Four 32px cells: a circle, a triangle, a square and a star, painted white (tint multiplies).
  const [sheet, g] = makeCanvas(128, 32);
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(16, 16, 12, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(48, 4);
  g.lineTo(60, 28);
  g.lineTo(36, 28);
  g.fill();
  g.fillRect(70, 6, 20, 20);
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 6 : 14;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    g.lineTo(112 + Math.cos(a) * r, 16 + Math.sin(a) * r);
  }
  g.fill();

  // Left: frames [0..3] is a sequence each particle walks once over its life.
  const sequence = new ParticleEmitter(170, 200, {
    image: sheet, framewidth: 32, frameheight: 32, frames: [0, 1, 2, 3], tint: '#7fe0ff', totalParticles: 40,
    angle: -Math.PI / 2, angleVariation: 0.5, speed: 5, gravity: 0.1, minLife: 900, maxLife: 1400, textureAdditive: false,
  });
  // Right: randomFrame picks one cell at birth and keeps it.
  const debris = new ParticleEmitter(470, 200, {
    image: sheet, framewidth: 32, frameheight: 32, randomFrame: true, tint: '#ffb86b', totalParticles: 50,
    angle: -Math.PI / 2, angleVariation: Math.PI, speed: 7, speedVariation: 2, gravity: 0.2, minLife: 800, maxLife: 1400,
    minRotation: -3, maxRotation: 3, textureAdditive: false,
  });
  app.world.addChild(sequence, 1);
  app.world.addChild(debris, 1);
  sequence.streamParticles();
  timer.setInterval(() => debris.burstParticles(), 1500);
  stage.caption('frames: [0, 1, 2, 3] | randomFrame: true');
});
