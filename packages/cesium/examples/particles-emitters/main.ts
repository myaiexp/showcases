// Circle, Cone, Box and Sphere emitters side by side
import { BoxEmitter, Cartesian2, Cartesian3, CesiumWidget, CircleEmitter, Color, ConeEmitter, Matrix4, ParticleEmitter, ParticleSystem, SphereEmitter, Transforms, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { drift, hue, lookAt, slateGlobe } from '../../shared/b-view.ts';
import { glow } from '../../shared/b-sprites.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits, shouldAnimate: true }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 5, range: 60, pitch: -18 });

  // CircleEmitter: out of a disc, along its normal. ConeEmitter: a cone. BoxEmitter: out of a box's faces.
  // SphereEmitter: radially from a ball.
  const emitters: [string, ParticleEmitter][] = [
    ['circle', new CircleEmitter(2.5)],
    ['cone', new ConeEmitter(CesiumMath.toRadians(25))],
    ['box', new BoxEmitter(new Cartesian3(4, 4, 1))],
    ['sphere', new SphereEmitter(2)],
  ];
  const image = glow(32);
  const systems = emitters.map(([, emitter], i) => {
    const east = (i - 1.5) * 12;
    return widget.scene.primitives.add(
      new ParticleSystem({
        image,
        emitter,
        modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(east / 111320, 0, 0), undefined, new Matrix4()),
        emitterModelMatrix: Matrix4.fromTranslation(new Cartesian3(0, 0, 3)),
        emissionRate: stage.preview ? 18 : 40,
        speed: 5,
        minimumParticleLife: 1.5,
        maximumParticleLife: 2.5,
        startColor: hue(i, 4, 0.9, 0.6, 0.9),
        endColor: Color.WHITE.withAlpha(0),
        startScale: 1,
        endScale: 0.3,
        imageSize: new Cartesian2(1.1, 1.1),
        sizeInMeters: true,
      }),
    );
  });
  drift(stage, widget, 0.12);

  if (stage.bar) slider(stage.bar, 'speed', [0, 12, 0.5], 5, (v) => systems.forEach((s) => {
    s.minimumSpeed = v * 0.8;
    s.maximumSpeed = v * 1.2;
  }));
  return () => stage.dispose();
};

export default mount;
