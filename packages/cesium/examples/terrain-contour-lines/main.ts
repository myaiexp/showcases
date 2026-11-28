// The ElevationContour globe material draws contour lines at a spacing
import { Cartesian3, Math as CesiumMath, CesiumWidget, Color, HeadingPitchRange, Material } from 'cesium';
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
  const globe = widget.scene.globe;
  globe.baseColor = Color.fromCssColorString('#12372a');
  globe.enableLighting = true;
  // spacing is metres between lines, width is in pixels.
  const material = Material.fromType('ElevationContour', { spacing: 250, width: 1.5, color: Color.fromCssColorString('#ffd166') });
  globe.material = material;
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(RANGE.lon, RANGE.lat), new HeadingPitchRange(0, CesiumMath.toRadians(-25), 120000));
  stage.loop((dt, t) => {
    widget.camera.rotateRight(dt * 0.1);
    if (stage.preview) material.uniforms.spacing = 200 + 300 * (0.5 + 0.5 * Math.sin(t * 0.6));
  });
  if (stage.bar) {
    slider(stage.bar, 'spacing (m)', [50, 1000, 25], 250, (v) => (material.uniforms.spacing = v));
    slider(stage.bar, 'width (px)', [0.5, 6, 0.5], 1.5, (v) => (material.uniforms.width = v));
  }
  return () => stage.dispose();
};

export default mount;
