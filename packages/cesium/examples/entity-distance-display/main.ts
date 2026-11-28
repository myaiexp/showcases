// distanceDisplayCondition: labels near the camera, boxes far away
import { Cartesian3, CesiumWidget, Color, DistanceDisplayCondition } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: true }));
  // Each graphic shows only while the camera is between the two distances (metres) from it.
  for (let i = 0; i < 5; i++) {
    const position = Cartesian3.fromDegrees(8 + i * 1.2, 46 + (i % 2) * 0.8);
    widget.entities.add({
      position,
      label: { text: `near ${i + 1}`, font: '18px sans-serif', distanceDisplayCondition: new DistanceDisplayCondition(0, 1.2e6), fillColor: Color.WHITE },
      point: { pixelSize: 8, color: Color.WHITE, distanceDisplayCondition: new DistanceDisplayCondition(0, 1.2e6) },
    });
    widget.entities.add({
      position,
      box: {
        dimensions: new Cartesian3(60000, 60000, 120000),
        material: Color.fromHsl(0.1 + i * 0.12, 0.8, 0.55),
        distanceDisplayCondition: new DistanceDisplayCondition(1.2e6, 1e7),
      },
    });
  }
  let height = 1.6e6;
  const go = (): void => widget.camera.setView({ destination: Cartesian3.fromDegrees(10, 40, height), orientation: { heading: 0, pitch: -0.9, roll: 0 } });
  go();
  stage.loop((_dt, t) => {
    if (stage.preview) {
      height = 0.6e6 + 1.6e6 * (0.5 + 0.5 * Math.sin(t * 0.6));
      go();
    }
  });
  if (stage.bar) slider(stage.bar, 'Camera height (km)', [300, 4000, 50], height / 1000, (v) => {
    height = v * 1000;
    go();
  });
  return () => stage.dispose();
};

export default mount;
