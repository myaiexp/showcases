// Depth of field with a focal distance that racks back and forth
import { CesiumWidget, PostProcessStageLibrary } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { city } from '../../shared/b-city.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  const towers = await city(stage, widget, 240);
  if (!towers) return () => stage.dispose();

  // createDepthOfFieldStage() is a composite that you add to the scene's stage collection.
  const dof = widget.scene.postProcessStages.add(PostProcessStageLibrary.createDepthOfFieldStage());
  dof.uniforms.focalDistance = 240;
  dof.uniforms.delta = 1.5;
  dof.uniforms.sigma = 3;
  dof.uniforms.stepSize = 1.5;

  let auto = true;
  stage.loop((_dt, t) => {
    if (auto) dof.uniforms.focalDistance = 240 + 130 * Math.sin(t * 0.8);
  });

  if (stage.bar) {
    toggle(stage.bar, 'Rack focus', true, (v) => (auto = v));
    slider(stage.bar, 'focalDistance (m)', [80, 700, 10], 240, (v) => {
      auto = false;
      dof.uniforms.focalDistance = v;
    });
    slider(stage.bar, 'sigma', [0.5, 8, 0.5], 3, (v) => (dof.uniforms.sigma = v));
    toggle(stage.bar, 'Enabled', true, (v) => (dof.enabled = v));
  }
  return () => stage.dispose();
};

export default mount;
