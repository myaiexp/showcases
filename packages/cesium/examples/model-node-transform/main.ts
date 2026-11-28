// getNode() and ModelNode.matrix move an airliner's wings and tail
import { Cartesian3, CesiumWidget, JulianDate, Matrix3, Matrix4, Quaternion, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { airplane } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

/** Rotation of `angle` radians about `axis`, pivoting on `pivot` (glTF node space, Y up). */
function about(axis: Cartesian3, angle: number, pivot: Cartesian3): Matrix4 {
  const spin = Matrix4.fromRotation(Matrix3.fromQuaternion(Quaternion.fromAxisAngle(axis, angle)));
  const there = Matrix4.fromTranslation(pivot);
  const back = Matrix4.fromTranslation(Cartesian3.negate(pivot, new Cartesian3()));
  return Matrix4.multiply(there, Matrix4.multiply(spin, back, new Matrix4()), new Matrix4());
}

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 60, range: 60, pitch: -20, heading: 30 });

  const model = await addModel(stage, widget.scene, {
    url: airplane(),
    modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 60), undefined, new Matrix4()),
  });
  if (!model) return () => stage.dispose();

  // Names come from the glTF: fuselage, wings, tail, engines. Setting `matrix` replaces the node's own transform.
  const wings = model.getNode('wings')!;
  const tail = model.getNode('tail')!;
  const engines = model.getNode('engines')!;
  let swing = 1;
  stage.loop((_dt, t) => {
    wings.matrix = about(Cartesian3.UNIT_X, 0.25 * swing * Math.sin(t * 1.5), Cartesian3.ZERO);
    tail.matrix = about(Cartesian3.UNIT_Y, 0.5 * swing * Math.sin(t * 2.5), new Cartesian3(-13, 3.5, 0));
  });
  drift(stage, widget, 0.2);

  if (stage.bar) {
    slider(stage.bar, 'Swing', [0, 2, 0.1], swing, (v) => (swing = v));
    toggle(stage.bar, 'Engines shown', true, (v) => (engines.show = v));
  }
  return () => stage.dispose();
};

export default mount;
