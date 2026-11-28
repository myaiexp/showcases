// CustomShaderMode.REPLACE_MATERIAL draws a crate's whole surface
import { Cartesian3, CesiumWidget, CustomShader, CustomShaderMode, JulianDate, Matrix4, Transforms, UniformType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { crate } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 3, range: 13, pitch: -25, heading: 35 });

  // REPLACE_MATERIAL skips the glTF material stage, so the base colour is ours alone; lighting still runs after.
  const shader = new CustomShader({
    mode: CustomShaderMode.REPLACE_MATERIAL,
    uniforms: {
      u_time: { type: UniformType.FLOAT, value: 0 },
      u_rings: { type: UniformType.FLOAT, value: 5 },
    },
    fragmentShaderText: `
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        vec2 uv = fsInput.attributes.texCoord_0 - 0.5;
        float d = length(uv);
        float rings = 0.5 + 0.5 * sin(d * u_rings * 12.566 - u_time * 3.0);
        vec3 a = vec3(1.0, 0.35, 0.45);
        vec3 b = vec3(0.1, 0.12, 0.3);
        material.diffuse = mix(b, a, smoothstep(0.35, 0.65, rings));
        material.roughness = 0.6;
        material.alpha = 1.0;
      }`,
  });
  const model = await addModel(stage, widget.scene, {
    url: crate(),
    scale: 1,
    modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 3), undefined, new Matrix4()),
    customShader: shader,
  });
  if (!model) return () => stage.dispose();

  stage.loop((_dt, t) => shader.setUniform('u_time', t));
  drift(stage, widget, 0.4);

  if (stage.bar) slider(stage.bar, 'Rings', [1, 12, 1], 5, (v) => shader.setUniform('u_rings', v));
  return () => stage.dispose();
};

export default mount;
