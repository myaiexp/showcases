// Scene.verticalExaggeration stretches terrain upward
import { Cartesian3, Math as CesiumMath, CesiumWidget, HeadingPitchRange } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { heightmapTerrain, mountains, RANGE, reliefMaterial } from '../../shared/a-terrain.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: heightmapTerrain(mountains), creditContainer: stage.credits }),
  );
  // Computed terrain has no normals, so lighting cannot show relief: tint the globe by height instead.
  widget.scene.globe.material = reliefMaterial(widget.scene);
  const scene = widget.scene;
  scene.globe.enableLighting = true;
  // lookAt aims the camera at the range from 130 km away.
  widget.camera.lookAt(Cartesian3.fromDegrees(RANGE.lon, RANGE.lat), new HeadingPitchRange(0, CesiumMath.toRadians(-18), 130000));
  // 1 is true scale; the relative height is the height that stays put while everything else stretches.
  scene.verticalExaggeration = 1;
  scene.verticalExaggerationRelativeHeight = 0;
  if (stage.preview) stage.loop((_dt, t) => (scene.verticalExaggeration = 1 + 3 * (0.5 + 0.5 * Math.sin(t * 0.9))));
  if (stage.bar) {
    slider(stage.bar, 'verticalExaggeration', [0.5, 8, 0.1], 1, (v) => (scene.verticalExaggeration = v));
    slider(stage.bar, 'relativeHeight (m)', [0, 4000, 100], 0, (v) => (scene.verticalExaggerationRelativeHeight = v));
  }
  return () => stage.dispose();
};

export default mount;
