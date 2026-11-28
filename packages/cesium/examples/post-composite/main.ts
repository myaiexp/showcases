// A PostProcessStageComposite chains a blur and a tint
import { CesiumWidget, PostProcessStage, PostProcessStageComposite, PostProcessStageLibrary } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { city } from '../../shared/b-city.ts';
import { drift } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  const towers = await city(stage, widget);
  if (!towers) return () => stage.dispose();

  let amount = 0.6;
  const tint = new PostProcessStage({
    name: 'showcase-dusk',
    fragmentShader: `
      uniform sampler2D colorTexture;
      in vec2 v_textureCoordinates;
      uniform float u_amount;
      void main() {
        vec3 c = texture(colorTexture, v_textureCoordinates).rgb;
        vec3 dusk = c * vec3(1.1, 0.8, 0.65) + vec3(0.06, 0.0, 0.1);
        float vignette = smoothstep(0.95, 0.3, length(v_textureCoordinates - 0.5));
        out_FragColor = vec4(mix(c, dusk, u_amount) * mix(0.6, 1.0, vignette), 1.0);
      }`,
    uniforms: { u_amount: () => amount },
  });
  // The composite runs its stages in order (blur first, then tint) and enables or disables them together.
  const composite = new PostProcessStageComposite({ name: 'showcase-soft-dusk', stages: [PostProcessStageLibrary.createBlurStage(), tint] });
  widget.scene.postProcessStages.add(composite);
  const blur = composite.get(0);
  blur.uniforms.delta = 0.5;
  blur.uniforms.sigma = 2;

  drift(stage, widget, 0.15);
  if (stage.preview) stage.every(2500, (i) => (composite.enabled = i % 2 === 0));

  if (stage.bar) {
    toggle(stage.bar, 'Composite enabled', true, (v) => (composite.enabled = v));
    slider(stage.bar, 'Tint amount', [0, 1, 0.05], amount, (v) => (amount = v));
    slider(stage.bar, 'Blur sigma', [0.5, 8, 0.5], 2, (v) => (blur.uniforms.sigma = v));
  }
  return () => stage.dispose();
};

export default mount;
