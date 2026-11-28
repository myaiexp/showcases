// A varying carries a height from the vertex to the fragment shader
import { Cartesian3, CesiumWidget, CustomShader, JulianDate, Matrix4, Transforms, UniformType, VaryingType } from 'cesium';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';
import { tower } from '../../shared/models.ts';
import { addModel } from '../../shared/b-model.ts';
import { drift, lookAt, slateGlobe } from '../../shared/b-view.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  const widget = stage.own(new CesiumWidget(stage.container, { baseLayer: false, creditContainer: stage.credits }));
  // Fix the clock at noon so models are sunlit whatever time it really is.
  widget.clock.currentTime = JulianDate.fromIso8601('2026-06-21T12:00:00Z');
  slateGlobe(widget);
  lookAt(widget, { lon: 0, lat: 0, height: 40, range: 190, pitch: -18 });

  const shader = new CustomShader({
    uniforms: {
      u_time: { type: UniformType.FLOAT, value: 0 },
      u_height: { type: UniformType.FLOAT, value: 80 },
    },
    // Declared here, the varying appears in both shaders: assigned in one, read in the other.
    varyings: { v_height: VaryingType.FLOAT },
    vertexShaderText: `
      void vertexMain(VertexInput vsInput, inout czm_modelVertexOutput vsOutput) {
        v_height = vsInput.attributes.positionMC.y / u_height;
      }`,
    fragmentShaderText: `
      void fragmentMain(FragmentInput fsInput, inout czm_modelMaterial material) {
        float glow = smoothstep(0.08, 0.0, abs(fract(v_height - u_time * 0.2) - 0.5) - 0.42);
        vec3 ramp = mix(vec3(0.1, 0.2, 0.5), vec3(1.0, 0.6, 0.2), clamp(v_height, 0.0, 1.0));
        material.diffuse = ramp + vec3(glow);
      }`,
  });
  const heights = [60, 100, 80];
  const models = await Promise.all(
    heights.map((h, i) =>
      addModel(stage, widget.scene, {
        url: tower(h),
        modelMatrix: Transforms.eastNorthUpToFixedFrame(Cartesian3.fromDegrees((i - 1) * 0.0004, 0, 0), undefined, new Matrix4()),
        customShader: shader,
      }),
    ),
  );
  if (models.some((m) => !m)) return () => stage.dispose();

  stage.loop((_dt, t) => shader.setUniform('u_time', t));
  drift(stage, widget, 0.2);

  if (stage.bar) slider(stage.bar, 'Ramp height (m)', [40, 160, 5], 80, (v) => shader.setUniform('u_height', v));
  return () => stage.dispose();
};

export default mount;
