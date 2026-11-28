// A CustomShader with a time uniform: scrolling bands on a sphere
import { Cartesian3, CesiumWidget, CustomShader, LightingModel, Matrix4, Transforms, UniformType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { sphere } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 8, range: 26, pitch: -15 });

  // Uniforms are declared with a type and an initial value, then changed with setUniform().
  const shader = new CustomShader({
    lightingModel: LightingModel.UNLIT,
    uniforms: {
      u_time: { type: UniformType.FLOAT, value: 0 },
      u_bands: { type: UniformType.FLOAT, value: 6 },
    },
    fragmentShaderText: `
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        // positionMC is the vertex position in the model's own coordinates (the sphere is 5 m in radius).
        float h = fsInput.attributes.positionMC.y / 5.0;
        float band = 0.5 + 0.5 * sin(h * u_bands * 3.14159 - u_time * 3.0);
        material.diffuse = mix(vec3(0.05, 0.1, 0.35), vec3(0.2, 0.95, 0.85), band);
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

  if (stage.bar) slider(stage.bar, 'Bands', [1, 20, 1], 6, (v) => shader.setUniform('u_bands', v));
  return () => stage.dispose();
};

export default mount;
