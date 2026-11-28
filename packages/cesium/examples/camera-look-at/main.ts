// Camera.lookAt keeps a target fixed in view while heading
import { Cartesian3, CesiumWidget, HeadingPitchRange, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits }));
  const target = Cartesian3.fromDegrees(139.7, 35.7, 0);
  widget.entities.add({ position: target, point: { pixelSize: 12 }, label: { text: 'target' } });

  let range = 2.5e6;
  let pitch = -45;
  let auto = true;
  let heading = 0;
  const look = (): void =>
    widget.camera.lookAt(target, new HeadingPitchRange(CesiumMath.toRadians(heading), CesiumMath.toRadians(pitch), range));
  look();
  // lookAt leaves the camera locked to the target's frame, so orbiting is just changing heading.
  stage.loop((dt) => {
    if (!auto) return;
    heading = (heading + dt * 30) % 360;
    look();
  });
  if (stage.bar) {
    slider(stage.bar, 'Heading', [0, 360, 5], 0, (v) => {
      auto = false;
      heading = v;
      look();
    });
    slider(stage.bar, 'Pitch', [-90, 0, 5], pitch, (v) => {
      pitch = v;
      look();
    });
    slider(stage.bar, 'Range (km)', [300, 8000, 100], range / 1000, (v) => {
      range = v * 1000;
      look();
    });
  }
  return () => stage.dispose();
};

export default mount;
