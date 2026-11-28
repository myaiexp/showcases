// A vertex shader pushes a sphere's skin out in travelling waves
import { Cartesian3, CesiumWidget, CustomShader, JulianDate, LightingModel, Matrix4, Transforms, UniformType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { sphere } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 8, range: 30, pitch: -15 });

  const shader = new CustomShader({
    lightingModel: LightingModel.PBR,
    uniforms: {
      u_time: { type: UniformType.FLOAT, value: 0 },
      u_amplitude: { type: UniformType.FLOAT, value: 1 },
    },
    // The vertex shader works in model space: read vsInput, write vsOutput.positionMC.
    vertexShaderText: `
      void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
        vec3 p = vsInput.attributes.positionMC;
        float wave = sin(p.y * 1.6 + u_time * 2.5) * cos(p.x * 1.3 - u_time * 1.7);
        vsOutput.positionMC = p + vsInput.attributes.normalMC * wave * u_amplitude;
      }`,
    fragmentShaderText: `
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        material.diffuse = vec3(0.9, 0.45, 0.2);
        material.roughness = 0.35;
      }`,
  });
  const model = await addModel(stage, widget.scene, {
    url: sphere(),
    modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 8), undefined, new Matrix4()),
    customShader: shader,
  });
  if (!model) return () => stage.dispose();

  stage.loop((_dt, t) => shader.setUniform('u_time', t));
  drift(stage, widget, 0.2);

  if (stage.bar) slider(stage.bar, 'Amplitude (m)', [0, 3, 0.1], 1, (v) => shader.setUniform('u_amplitude', v));
  return () => stage.dispose();
};

export default mount;
