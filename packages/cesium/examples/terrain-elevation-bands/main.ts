// createElevationBandMaterial colours the globe by height
import {
  Cartesian3,
  Math as CesiumMath,
  CesiumWidget,
  Color,
  createElevationBandMaterial,
  HeadingPitchRange,
} from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { heightmapTerrain, mountains, RANGE } from '../../shared/a-terrain.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: heightmapTerrain(mountains), creditContainer: stage.credits }),
  );
  const scene = widget.scene;
  scene.globe.baseColor = Color.fromCssColorString('#16324f');
  const build = (snowline: number): void => {
    // layers run lowest to highest precedence; entries inside a layer blend between heights.
    scene.globe.material = createElevationBandMaterial({
      scene,
      layers: [
        {
          entries: [
            { height: 0, color: Color.fromCssColorString('#2d6a4f') },
            { height: 1500, color: Color.fromCssColorString('#b08968') },
            { height: 3000, color: Color.fromCssColorString('#7a7a7a') },
            { height: 5200, color: Color.WHITE },
          ],
          extendDownwards: true,
          extendUpwards: true,
        },
        // A thin, half-transparent red band marks a chosen height on top of the gradient.
        {
          entries: [
            { height: snowline - 40, color: new Color(1, 0.1, 0.1, 0.0) },
            { height: snowline, color: new Color(1, 0.1, 0.1, 0.8) },
            { height: snowline + 40, color: new Color(1, 0.1, 0.1, 0.0) },
          ],
        },
      ],
    });
  };
  build(2400);
  scene.globe.enableLighting = true;
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(RANGE.lon, RANGE.lat), new HeadingPitchRange(0, CesiumMath.toRadians(-25), 120000));
  stage.loop((dt) => widget.camera.rotateRight(dt * 0.1));
  if (stage.bar) slider(stage.bar, 'Marked height (m)', [200, 5000, 100], 2400, build);
  return () => stage.dispose();
};

export default mount;
