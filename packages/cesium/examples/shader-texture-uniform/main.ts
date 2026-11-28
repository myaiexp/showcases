// A SAMPLER_2D TextureUniform sampled in a custom shader
import { Cartesian3, CesiumWidget, CustomShader, LightingModel, Matrix4, TextureUniform, Transforms, UniformType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { sphere } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';
import { tiles } from '../../shared/b-sprites.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 8, range: 26, pitch: -15 });

  const shader = new CustomShader({
    lightingModel: LightingModel.UNLIT,
    uniforms: {
      // A TextureUniform loads from a url (here a data: URI of a canvas) or from a typed array.
      u_image: { type: UniformType.SAMPLER_2D, value: new TextureUniform({ url: tiles('#ffbe0b', '#3a86ff', 128, 4).toDataURL() }) },
      u_time: { type: UniformType.FLOAT, value: 0 },
      u_repeat: { type: UniformType.FLOAT, value: 2 },
    },
    fragmentShaderText: `
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        vec2 uv = fsInput.attributes.texCoord_0 * vec2(u_repeat * 2.0, u_repeat) + vec2(u_time * 0.15, 0.0);
        material.diffuse = texture(u_image, uv).rgb;
      }`,
  });
  const model = await addModel(stage, widget.scene, {
    url: sphere(),
    modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees(0, 0, 8), undefined, new Matrix4()),
    customShader: shader,
  });
  if (!model) return () => stage.dispose();

  stage.loop((_dt, t) => shader.setUniform('u_time', t));
  drift(stage, widget, 0.15);

  if (stage.bar) slider(stage.bar, 'Repeat', [1, 8, 1], 2, (v) => shader.setUniform('u_repeat', v));
  return () => stage.dispose();
};

export default mount;
