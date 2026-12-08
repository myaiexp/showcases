// referenceSpace: the same moving emitter, once welded to its cloud and once leaving it behind
import { Application, ParticleEmitter, Text, Tween } from 'melonjs';
import { paintSoftDot } from '../../shared/art-props.ts';
import { select } from '../../shared/controls.ts';
import { melonExample } from '../../shared/frame.ts';

export default melonExample(import.meta.url, async (stage) => {
  const app = new Application(640, 360, { ...stage.settings, backgroundColor: '#0e1420' });
  await app.init();
  app.renderer.backgroundColor.parseCSS('#0e1420');

  const dot = paintSoftDot(32);
  const make = (y: number, tint: string, referenceSpace: 'local' | 'world') => {
    const emitter = new ParticleEmitter(60, y, {
      image: dot, width: 6, height: 6, tint, totalParticles: 70, angle: Math.PI / 2, angleVariation: 0.5, speed: 1.2,
      minLife: 900, maxLife: 1500, minEndScale: 0.1, maxEndScale: 0.3, textureAdditive: true, referenceSpace,
    });
    app.world.addChild(emitter, 1);
    emitter.streamParticles();
    // Sweep the emitter across the view. The cloud either rides along or stays where it was born.
    new Tween(emitter.pos).to({ x: 560 }, { duration: 2600, yoyo: true, repeat: Infinity, easing: Tween.Easing.Sinusoidal.InOut }).start();
    return emitter;
  };
  const top = make(110, '#ffb347', 'local');
  const bottom = make(260, '#58c8ff', 'world');
  app.world.addChild(new Text(20, 20, { font: 'sans-serif', size: 15, fillStyle: '#ffb347', textBaseline: 'top', text: "referenceSpace: 'local' (default): the cloud rides along" }), 2);
  app.world.addChild(new Text(20, 200, { font: 'sans-serif', size: 15, fillStyle: '#58c8ff', textBaseline: 'top', text: "referenceSpace: 'world': a trail left behind" }), 2);

  // Changing it at run time re-bases live particles, so nothing jumps.
  select(stage.bar, 'top emitter', ['local', 'world'] as const, 'local', (v) => (top.referenceSpace = v));
  select(stage.bar, 'bottom emitter', ['local', 'world'] as const, 'world', (v) => (bottom.referenceSpace = v));
  stage.caption("ParticleEmitter { referenceSpace: 'local' | 'world' }");
});
