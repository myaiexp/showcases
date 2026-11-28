// QuaternionSpline against slerp between neighbouring key orientations
import { Cartesian3, CesiumWidget, Color, HeadingPitchRoll, Matrix3, Matrix4, Quaternion, QuaternionSpline, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { overlay } from '../../shared/b-overlay.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const AXES: [Cartesian3, Color][] = [[Cartesian3.UNIT_X, Color.RED], [Cartesian3.UNIT_Y, Color.LIME], [Cartesian3.UNIT_Z, Color.DODGERBLUE]];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 20, range: 360, pitch: -22, heading: 20 });
  const hud = overlay(stage);
  const draw = lines(widget.scene);

  // Key orientations from heading, pitch and roll (radians), reached at times 0..4 then back to the first.
  const keys = [[0, 0, 0], [1.4, 0.5, 0], [2.4, -0.4, 1.2], [3.6, 0.3, -0.8], [0, 0, 0]].map(([h, p, r]) =>
    Quaternion.fromHeadingPitchRoll(new HeadingPitchRoll(h, p, r)),
  );
  const times = [0, 1, 2, 3, 4];
  const spline = new QuaternionSpline({ times, points: keys });

  const draws = [-80, 80].map((east) => {
    const frame = Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(east / 111320, 0, 20), undefined, new Matrix4());
    const arrows = AXES.map(([, color]) => draw.add([Cartesian3.ZERO, Cartesian3.ZERO], color, 5, true));
    return {
      frame,
      show(q: Quaternion) {
        const rot = Matrix3.fromQuaternion(q);
        AXES.forEach(([axis], i) => {
          const tip = Matrix3.multiplyByVector(rot, Cartesian3.multiplyByScalar(axis, 60, new Cartesian3()), new Cartesian3());
          arrows[i]!.positions = [Matrix4.getTranslation(frame, new Cartesian3()), Matrix4.multiplyByPoint(frame, tip, new Cartesian3())];
        });
      },
    };
  });

  let speed = 0.6;
  stage.loop((_dt, t) => {
    const time = (t * speed) % 4;
    // Left: the spline, smooth through the keys. Right: slerp between the two keys either side of `time`.
    draws[0]!.show(spline.evaluate(time) as Quaternion);
    const i = Math.min(3, Math.floor(time));
    draws[1]!.show(Quaternion.slerp(keys[i]!, keys[i + 1]!, time - i, new Quaternion()));
    hud.text(`QuaternionSpline (left)\nQuaternion.slerp per key pair (right)\nt = ${time.toFixed(2)}`);
  });
  drift(stage, widget, 0.1);

  if (stage.bar) slider(stage.bar, 'Speed', [0.1, 2, 0.1], speed, (v) => (speed = v));
  return () => stage.dispose();
};

export default mount;
