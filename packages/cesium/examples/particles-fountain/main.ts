// A fountain: ConeEmitter plus gravity in an updateCallback
import { Cartesian2, Cartesian3, CesiumWidget, Color, ConeEmitter, Matrix4, ParticleSystem, Transforms, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';
import { glow } from '../../shared/b-sprites.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits, shouldAnimate: true }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 8, range: 36, pitch: -12 });

  let gravity = 9.8;
  const system = widget.scene.primitives.add(
    new ParticleSystem({
      image: glow(32, '140,200,255'),
      // The particles live in the system's own frame (modelMatrix): x east, y north, z up.
      modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 0), undefined, new Matrix4()),
      emitter: new ConeEmitter(CesiumMath.toRadians(14)),
      emissionRate: stage.preview ? 40 : 90,
      speed: 18,
      minimumSpeed: 14,
      maximumSpeed: 20,
      minimumParticleLife: 2,
      maximumParticleLife: 3,
      startColor: Color.fromCssColorString('#8fd0ff').withAlpha(0.9),
      endColor: Color.fromCssColorString('#3a7bd5').withAlpha(0.1),
      startScale: 1.2,
      endScale: 0.6,
      imageSize: new Cartesian2(3.2, 3.2),
      sizeInMeters: true,
      // Called for every live particle each frame: here a constant pull down the local z axis.
      updateCallback(particle, dt) {
        particle.velocity.z -= gravity * dt;
      },
    }),
  );
  drift(stage, widget, 0.2);

  if (stage.bar) {
    slider(stage.bar, 'Gravity (m/s²)', [0, 20, 0.5], gravity, (v) => (gravity = v));
    slider(stage.bar, 'emissionRate', [10, 200, 10], 90, (v) => (system.emissionRate = v));
  }
  return () => stage.dispose();
};

export default mount;
