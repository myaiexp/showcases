// ElevationRamp globe material: height to colour through a painted strip
import { Cartesian3, Math as CesiumMath, CesiumWidget, HeadingPitchRange, Material } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { heightmapTerrain, mountains, RANGE } from '../../shared/a-terrain.ts';
import { paint } from '../../shared/a-paint.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(
    new CesiumWidget(stage.container, { baseLayer: false, terrainProvider: heightmapTerrain(mountains), creditContainer: stage.credits }),
  );
  const globe = widget.scene.globe;
  // The ramp image is read left to right: the leftmost pixel is minimumHeight, the rightmost maximumHeight.
  const ramp = paint(256, 1, (g, w) => {
    const grad = g.createLinearGradient(0, 0, w, 0);
    for (const [at, c] of [[0, '#08306b'], [0.25, '#2ca25f'], [0.5, '#f7e65c'], [0.75, '#d94801'], [1, '#ffffff']] as const) grad.addColorStop(at, c);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, 1);
  });
  const material = Material.fromType('ElevationRamp', { image: ramp, minimumHeight: 0, maximumHeight: 5200 });
  globe.material = material;
  // lookAt aims the camera at the subject, so rotateRight below circles it (from a plain setView it
  // would circle the Earth's centre and carry the subject out of view).
  widget.camera.lookAt(Cartesian3.fromDegrees(RANGE.lon, RANGE.lat), new HeadingPitchRange(0, CesiumMath.toRadians(-25), 120000));
  stage.loop((dt, t) => {
    widget.camera.rotateRight(dt * 0.1);
    if (stage.preview) material.uniforms.maximumHeight = 3000 + 2500 * (0.5 + 0.5 * Math.sin(t * 0.7));
  });
  if (stage.bar) slider(stage.bar, 'maximumHeight (m)', [1000, 8000, 100], 5200, (v) => (material.uniforms.maximumHeight = v));
  return () => stage.dispose();
};

export default mount;
