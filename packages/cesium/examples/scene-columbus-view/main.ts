// Columbus view: a flat map with 3D content standing on it
import { Cartesian3, CesiumWidget, Color, Math as CesiumMath, SceneMode } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true, sceneMode: SceneMode.COLUMBUS_VIEW }),
  );
  for (let i = 0; i < 10; i++) {
    widget.entities.add({
      position: Cartesian3.fromDegrees(-10 + i * 4.5, 40 + (i % 3) * 4),
      cylinder: { length: 600000 + (i % 4) * 300000, topRadius: 150000, bottomRadius: 150000, material: Color.fromHsl(i / 10, 0.8, 0.55) },
    });
  }
  const camera = widget.camera;
  let pitch = -40;
  const view = (heading: number): void =>
    camera.setView({ destination: Cartesian3.fromDegrees(10, 22, 6e6), orientation: { heading: CesiumMath.toRadians(heading), pitch: CesiumMath.toRadians(pitch), roll: 0 } });
  view(0);
  let heading = 0;
  stage.loop((dt) => {
    if (stage.preview) view((heading += dt * 12));
  });
  if (stage.bar) slider(stage.bar, 'Pitch', [-90, -10, 5], pitch, (v) => {
    pitch = v;
    view(heading);
  });
  return () => stage.dispose();
};

export default mount;
