// Transforms.eastNorthUpToFixedFrame triads and a turning HPR frame
import { Cartesian3, CesiumWidget, Color, HeadingPitchRoll, Matrix4, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { lines } from '../../shared/b-lines.ts';
import { drift, lookAt } from '../../shared/b-view.ts';

const places: [number, number][] = [[24.9, 60.2], [-74, 40.7], [139.7, 35.7], [151.2, -33.9], [18.4, -33.9], [-46.6, -23.5], [77.2, 28.6], [-0.1, 51.5]];
const AXES: [Cartesian3, Color][] = [[Cartesian3.UNIT_X, Color.RED], [Cartesian3.UNIT_Y, Color.LIME], [Cartesian3.UNIT_Z, Color.DODGERBLUE]];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  lookAt(widget, { lon: 20, lat: 20, range: 2.4e7, pitch: -60 });
  const draw = lines(widget.scene);

  // A frame matrix has the local east, north and up axes as columns and the place as its translation.
  const triad = (frame: Matrix4, length: number) =>
    AXES.map(([axis, color]) =>
      draw.add([Matrix4.getTranslation(frame, new Cartesian3()), Matrix4.multiplyByPoint(frame, Cartesian3.multiplyByScalar(axis, length, new Cartesian3()), new Cartesian3())], color, 4, true),
    );
  for (const [lon, lat] of places) triad(Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(lon, lat)), 1.2e6);

  // The big triad uses a HeadingPitchRoll: the same place, with the frame turned by three angles.
  const where = Cartesian3.fromDegrees(24.9, 20, 0);
  const moving = triad(Transforms.headingPitchRollToFixedFrame(where, new HeadingPitchRoll()), 3e6);
  let pitchScale = 0.6;
  stage.loop((_dt, t) => {
    const frame = Transforms.headingPitchRollToFixedFrame(where, new HeadingPitchRoll(t * 0.7, Math.sin(t * 0.5) * pitchScale, Math.cos(t * 0.4) * pitchScale), undefined, undefined, new Matrix4());
    AXES.forEach(([axis], i) => {
      moving[i]!.positions = [where, Matrix4.multiplyByPoint(frame, Cartesian3.multiplyByScalar(axis, 3e6, new Cartesian3()), new Cartesian3())];
    });
  });
  drift(stage, widget, 0.05);

  if (stage.bar) slider(stage.bar, 'Pitch and roll range', [0, 1.5, 0.1], pitchScale, (v) => (pitchScale = v));
  return () => stage.dispose();
};

export default mount;
