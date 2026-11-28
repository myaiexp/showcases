// Camera.lookAtTransform moves the camera in a local east-north-up frame
import { Cartesian3, CesiumWidget, HeadingPitchRange, Matrix4, Math as CesiumMath, Transforms } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const centre = Cartesian3.fromDegrees(-122.4, 37.8, 0);
  // Ring of boxes standing in the local frame, so the orbit is easy to read.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 2 * Math.PI;
    widget.entities.add({
      position: Cartesian3.fromDegrees(-122.4 + 0.12 * Math.cos(a), 37.8 + 0.12 * Math.sin(a), 0),
      box: { dimensions: new Cartesian3(3000, 3000, 12000 + 6000 * (i % 3)) },
    });
  }
  // eastNorthUpToFixedFrame builds the matrix of a local frame at the point: x east, y north, z up.
  const frame = Transforms.eastNorthUpToFixedFrame(centre);
  let range = 40000;
  let heading = 0;
  const place = (): void => {
    widget.camera.lookAtTransform(frame, new HeadingPitchRange(CesiumMath.toRadians(heading), CesiumMath.toRadians(-30), range));
  };
  place();
  stage.loop((dt) => {
    heading += dt * 0.4;
    // Inside lookAtTransform the camera's own rotate methods move in the local frame.
    widget.camera.rotateRight(dt * 0.4);
  });
  stage.onDispose(() => widget.camera.lookAtTransform(Matrix4.IDENTITY));
  if (stage.bar) slider(stage.bar, 'Range (km)', [10, 120, 5], range / 1000, (v) => {
    range = v * 1000;
    place();
  });
  return () => stage.dispose();
};

export default mount;
