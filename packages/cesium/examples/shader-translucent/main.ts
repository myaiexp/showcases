// translucencyMode TRANSLUCENT: a fresnel-like alpha ghost
import { Cartesian3, CesiumWidget, CustomShader, CustomShaderTranslucencyMode, LightingModel, Matrix4, Transforms, UniformType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { airplane } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 60, range: 80, pitch: -20, heading: 40 });

  const shader = new CustomShader({
    // The model's material is opaque, so ask for translucent rendering explicitly.
    translucencyMode: CustomShaderTranslucencyMode.TRANSLUCENT,
    lightingModel: LightingModel.UNLIT,
    uniforms: {
      u_edge: { type: UniformType.FLOAT, value: 2 },
      u_time: { type: UniformType.FLOAT, value: 0 },
    },
    fragmentShaderText: `
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        // normalEC and positionEC are in eye space: the angle to the viewer decides the opacity.
        float facing = abs(dot(normalize(fsInput.attributes.normalEC), normalize(-fsInput.attributes.positionEC)));
        float rim = pow(1.0 - facing, u_edge);
        float scan = 0.5 + 0.5 * sin(fsInput.attributes.positionMC.x * 0.6 - u_time * 4.0);
        material.diffuse = mix(vec3(0.2, 0.7, 1.0), vec3(0.9, 1.0, 1.0), rim);
        material.alpha = clamp(0.15 + rim * 0.85 + scan * 0.25, 0.0, 1.0);
      }`,
  });
  const model = await addModel(stage, widget.scene, {
    url: airplane(),
    modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 60), undefined, new Matrix4()),
    customShader: shader,
  });
  if (!model) return () => stage.dispose();

  stage.loop((_dt, t) => shader.setUniform('u_time', t));
  drift(stage, widget, 0.3);

  if (stage.bar) slider(stage.bar, 'Rim sharpness', [0.5, 6, 0.5], 2, (v) => shader.setUniform('u_edge', v));
  return () => stage.dispose();
};

export default mount;
