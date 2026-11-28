// PointGraphics: outline, scaleByDistance and translucencyByDistance
import { Cartesian3, CesiumWidget, Color, NearFarScalar } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  // A grid of points over Europe. Near the camera they grow to 3x; far away they shrink and fade.
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 6; j++) {
      widget.entities.add({
        position: Cartesian3.fromDegrees(-8 + i * 5, 36 + j * 4),
        point: {
          pixelSize: 9,
          color: Color.fromHsl(i / 8, 0.85, 0.6),
          outlineColor: Color.WHITE,
          outlineWidth: 2,
          scaleByDistance: new NearFarScalar(1.5e6, 3, 8e6, 0.5),
          translucencyByDistance: new NearFarScalar(2e6, 1, 1.2e7, 0.2),
        },
      });
    }
  }
  let height = 3e6;
  const go = (): void => widget.camera.setView({ destination: Cartesian3.fromDegrees(12, 46, height) });
  go();
  stage.loop((_dt, t) => {
    if (stage.preview) {
      height = 3e6 + 3e6 * Math.sin(t * 0.5);
      go();
    }
  });
  if (stage.bar) slider(stage.bar, 'Camera height (km)', [800, 12000, 100], height / 1000, (v) => {
    height = v * 1000;
    go();
  });
  return () => stage.dispose();
};

export default mount;
