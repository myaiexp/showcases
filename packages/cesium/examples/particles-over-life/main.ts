// Colour and size over a particle's life: fire turning to smoke
import { Cartesian2, Cartesian3, CesiumWidget, Color, ConeEmitter, Matrix4, ParticleSystem, Transforms, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';
import { glow } from '../../shared/b-sprites.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits, shouldAnimate: true }));
  slateGlobe(widget, '#151b24');
  lookAt(widget, { lon: 0, lat: 0, height: 10, range: 50, pitch: -8 });

  const base = Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 0), undefined, new Matrix4());
  // Fire: starts bright and small, ends dark orange and big. Colour and scale are interpolated over each particle's life.
  const fire = widget.scene.primitives.add(
    new ParticleSystem({
      image: glow(48, '255,190,90'),
      modelMatrix: base,
      emitter: new ConeEmitter(CesiumMath.toRadians(10)),
      emissionRate: stage.preview ? 35 : 80,
      minimumSpeed: 3,
      maximumSpeed: 5,
      minimumParticleLife: 1,
      maximumParticleLife: 1.8,
      startColor: Color.fromCssColorString('#fff2c0').withAlpha(0.95),
      endColor: Color.fromCssColorString('#ff5a1f').withAlpha(0),
      startScale: 1,
      endScale: 3.2,
      imageSize: new Cartesian2(2.2, 2.2),
      sizeInMeters: true,
    }),
  );
  // Smoke: a second system above the fire, grey and growing for longer.
  const smoke = widget.scene.primitives.add(
    new ParticleSystem({
      image: glow(48, '200,200,210'),
      modelMatrix: base,
      emitterModelMatrix: Matrix4.fromTranslation(new Cartesian3(0, 0, 5)),
      emitter: new ConeEmitter(CesiumMath.toRadians(18)),
      emissionRate: stage.preview ? 12 : 25,
      minimumSpeed: 2,
      maximumSpeed: 3.5,
      minimumParticleLife: 2.5,
      maximumParticleLife: 4,
      startColor: Color.fromCssColorString('#6b6f78').withAlpha(0.5),
      endColor: Color.fromCssColorString('#2b2e34').withAlpha(0),
      startScale: 2,
      endScale: 7,
      imageSize: new Cartesian2(2.5, 2.5),
      sizeInMeters: true,
    }),
  );
  drift(stage, widget, 0.15);

  if (stage.bar) {
    slider(stage.bar, 'Fire endScale', [1, 8, 0.2], 3.2, (v) => (fire.endScale = v));
    slider(stage.bar, 'Smoke emission rate', [0, 60, 2], 25, (v) => (smoke.emissionRate = v));
    slider(stage.bar, 'Fire emission rate', [10, 200, 10], 80, (v) => (fire.emissionRate = v));
  }
  return () => stage.dispose();
};

export default mount;
