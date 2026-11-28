// Ambient occlusion darkens creases between towers
import { CesiumWidget, PostProcessStageLibrary } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { city } from '../../shared/b-city.ts';
import { drift } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  const towers = await city(stage, widget, 260);
  if (!towers) return () => stage.dispose();

  const ao = widget.scene.postProcessStages.ambientOcclusion;
  if (!PostProcessStageLibrary.isAmbientOcclusionSupported(widget.scene)) {
    const note = document.createElement('p');
    note.textContent = 'Ambient occlusion needs depth textures, which this browser does not offer.';
    stage.box.append(note);
    return () => stage.dispose();
  }
  ao.enabled = true;
  ao.uniforms.intensity = 4;
  ao.uniforms.bias = 0.1;
  ao.uniforms.lengthCap = 0.26;
  ao.uniforms.stepSize = 1.95;
  ao.uniforms.blurStepSize = 0.86;
  ao.uniforms.ambientOcclusionOnly = false;

  // Card: flip between the occlusion alone and the lit result so the effect is clear.
  if (stage.preview) stage.every(2500, (i) => (ao.uniforms.ambientOcclusionOnly = i % 2 === 1));
  drift(stage, widget, 0.12);

  if (stage.bar) {
    toggle(stage.bar, 'Enabled', true, (v) => (ao.enabled = v));
    toggle(stage.bar, 'ambientOcclusionOnly', false, (v) => (ao.uniforms.ambientOcclusionOnly = v));
    slider(stage.bar, 'intensity', [0, 10, 0.5], 4, (v) => (ao.uniforms.intensity = v));
    slider(stage.bar, 'bias', [0, 1, 0.05], 0.1, (v) => (ao.uniforms.bias = v));
    slider(stage.bar, 'lengthCap', [0.01, 1, 0.05], 0.26, (v) => (ao.uniforms.lengthCap = v));
    slider(stage.bar, 'stepSize', [0.5, 4, 0.25], 1.95, (v) => (ao.uniforms.stepSize = v));
  }
  return () => stage.dispose();
};

export default mount;
