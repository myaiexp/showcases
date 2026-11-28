// A lens-flare stage: the sun over the Earth's limb
import { buildModuleUrl, Cartesian3, CesiumWidget, JulianDate, PostProcessStageLibrary, Math as CesiumMath } from 'cesium';
import type { Mount } from '@/types.ts';
import { naturalEarth } from '../../shared/setup.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: naturalEarth(), creditContainer: stage.credits, shouldAnimate: false }));
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T06:00:00Z');
  widget.scene.globe.enableLighting = true;
  // At 06:00 UTC the sun stands over longitude 90 east: face east from a point a quarter turn away, so it is dead ahead.
  widget.camera.setView({
    destination: Cartesian3.fromDegrees(-10, 0, 1.5e7),
    orientation: { heading: CesiumMath.toRadians(90), pitch: CesiumMath.toRadians(-10), roll: 0 },
  });

  const flare = widget.scene.postProcessStages.add(PostProcessStageLibrary.createLensFlareStage());
  flare.uniforms.dirtTexture = buildModuleUrl('Assets/Textures/LensFlare/DirtMask.jpg');
  flare.uniforms.starTexture = buildModuleUrl('Assets/Textures/LensFlare/StarBurst.jpg');
  flare.uniforms.intensity = 5;
  flare.uniforms.distortion = 10;
  flare.uniforms.ghostDispersal = 0.4;
  flare.uniforms.haloWidth = 0.4;
  flare.uniforms.dirtAmount = 0.4;
  flare.uniforms.earthRadius = 6378137;

  // Pan the view slowly back and forth so the flare slides across the lens.
  stage.loop((dt, t) => widget.camera.lookRight(Math.cos(t * 0.5) * dt * 0.05));

  if (stage.bar) {
    toggle(stage.bar, 'Lens flare', true, (v) => (flare.enabled = v));
    slider(stage.bar, 'intensity', [0, 10, 0.5], 5, (v) => (flare.uniforms.intensity = v));
    slider(stage.bar, 'ghostDispersal', [0, 1, 0.05], 0.4, (v) => (flare.uniforms.ghostDispersal = v));
    slider(stage.bar, 'haloWidth', [0, 1, 0.05], 0.4, (v) => (flare.uniforms.haloWidth = v));
    slider(stage.bar, 'dirtAmount', [0, 1, 0.05], 0.4, (v) => (flare.uniforms.dirtAmount = v));
  }
  return () => stage.dispose();
};

export default mount;
