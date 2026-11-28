// Camera.setView jumps to a position with heading, pitch and roll
import { Cartesian3, CesiumWidget, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const camera = widget.camera;
  const pose = { heading: 0, pitch: -90, roll: 0, height: 4e6 };
  // setView places the camera at once (no animation); the angles are radians.
  const apply = (): void =>
    camera.setView({
      destination: Cartesian3.fromDegrees(12, 47, pose.height),
      orientation: {
        heading: CesiumMath.toRadians(pose.heading),
        pitch: CesiumMath.toRadians(pose.pitch),
        roll: CesiumMath.toRadians(pose.roll),
      },
    });
  apply();
  const presets = [
    { heading: 0, pitch: -90, roll: 0, height: 4e6 },
    { heading: 60, pitch: -40, roll: 0, height: 1.5e6 },
    { heading: 200, pitch: -25, roll: 0, height: 8e5 },
    { heading: 0, pitch: -60, roll: 25, height: 2e6 },
  ];
  stage.every(2000, (i) => {
    Object.assign(pose, presets[i % presets.length]);
    apply();
  });
  if (stage.bar) {
    const bar = stage.bar;
    const sl = (label: string, key: 'heading' | 'pitch' | 'roll', r: [number, number, number]): void => {
      slider(bar, label, r, pose[key], (v) => {
        pose[key] = v;
        apply();
      });
    };
    sl('Heading', 'heading', [0, 360, 5]);
    sl('Pitch', 'pitch', [-90, 0, 5]);
    sl('Roll', 'roll', [-45, 45, 5]);
    slider(bar, 'Height (km)', [500, 12000, 100], pose.height / 1000, (v) => {
      pose.height = v * 1000;
      apply();
    });
  }
  return () => stage.dispose();
};

export default mount;
