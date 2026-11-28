// A moving emitterModelMatrix leaves a smoke trail
import { Cartesian2, Cartesian3, CesiumWidget, CircleEmitter, Color, HeadingPitchRoll, Matrix4, ParticleSystem, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { airplane } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { lookAt, slateGlobe } from '../../shared/b-view.ts';
import { glow } from '../../shared/b-sprites.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits, shouldAnimate: true }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 60, range: 420, pitch: -50 });

  const origin = Cartesian3.fromDegrees(0, 0, 60);
  const frame = Transforms.eastNorthUpToFixedFrame(origin, undefined, new Matrix4());
  // The system's modelMatrix stays put: particles, once emitted, stay where they were left.
  const trail = widget.scene.primitives.add(
    new ParticleSystem({
      image: glow(32, '230,230,240'),
      modelMatrix: frame,
      emitter: new CircleEmitter(1.5),
      emissionRate: stage.preview ? 30 : 60,
      minimumSpeed: 0.3,
      maximumSpeed: 1.2,
      minimumParticleLife: 3,
      maximumParticleLife: 4,
      startColor: Color.WHITE.withAlpha(0.7),
      endColor: Color.fromCssColorString('#8fa0b8').withAlpha(0),
      startScale: 1,
      endScale: 5,
      imageSize: new Cartesian2(5, 5),
      sizeInMeters: true,
    }),
  );
  const jet = await addModel(stage, widget.scene, { url: airplane(), modelMatrix: frame, scale: 1 });
  if (!jet) return () => stage.dispose();

  // Each frame the jet's matrix and the emitter's offset (in the system's frame) follow the same circle.
  let radius = 120;
  stage.loop((_dt, t) => {
    const a = t * 0.6;
    const offset = new Cartesian3(radius * Math.cos(a), radius * Math.sin(a), 0);
    trail.emitterModelMatrix = Matrix4.fromTranslation(offset);
    // The same point in world coordinates places the jet, nose along its direction of travel.
    const position = Matrix4.multiplyByPoint(frame, offset, new Cartesian3());
    Transforms.headingPitchRollToFixedFrame(position, new HeadingPitchRoll(-(a + Math.PI / 2), 0, 0), undefined, undefined, jet.modelMatrix);
  });

  if (stage.bar) slider(stage.bar, 'Circle radius (m)', [40, 200, 10], radius, (v) => (radius = v));
  return () => stage.dispose();
};

export default mount;
