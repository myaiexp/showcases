// Fireworks from ParticleBurst in looping systems
import { Cartesian2, Cartesian3, CesiumWidget, Color, Matrix4, ParticleBurst, ParticleSystem, SphereEmitter, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { drift, hue, lookAt, slateGlobe } from '../../shared/b-view.ts';
import { glow } from '../../shared/b-sprites.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits, shouldAnimate: true }));
  slateGlobe(widget, '#10161f');
  lookAt(widget, { lon: 0, lat: 0, height: 40, range: 150, pitch: -8 });

  const image = glow(32);
  // Three shells over a 3 s lifetime: each burst fires `minimum` to `maximum` particles at `time`.
  const shells: [number, number, number, number][] = [
    [0, 0, 0.05, 60],
    [1, 22, 0.35, 45],
    [2, -22, 0.7, 75],
  ];
  const made = shells.map(([time, east, hueAt, count]) =>
    widget.scene.primitives.add(
      new ParticleSystem({
        image,
        emitter: new SphereEmitter(1),
        modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(east / 111320, 0, 55), undefined, new Matrix4()),
        // emissionRate 0: only bursts emit. `lifetime` is the loop length.
        emissionRate: 0,
        bursts: [new ParticleBurst({ time, minimum: count, maximum: count + 20 })],
        loop: true,
        lifetime: 3,
        speed: 14,
        minimumParticleLife: 1.4,
        maximumParticleLife: 2,
        startColor: hue(hueAt * 10, 10, 1, 0.65),
        endColor: Color.fromCssColorString('#ff9a4a').withAlpha(0),
        startScale: 1.4,
        endScale: 0.2,
        imageSize: new Cartesian2(2, 2),
        sizeInMeters: true,
        updateCallback(particle, dt) {
          particle.velocity.z -= 5 * dt;
        },
      }),
    ),
  );
  drift(stage, widget, 0.05);

  if (stage.bar) slider(stage.bar, 'speed', [4, 30, 1], 14, (v) => made.forEach((s) => {
    s.minimumSpeed = v * 0.9;
    s.maximumSpeed = v * 1.1;
  }));
  return () => stage.dispose();
};

export default mount;
