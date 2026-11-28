// The vanilla API in one call: element, fragment shader, uniforms, speed
import { ShaderMount, getShaderColorFromString, simplexNoiseFragmentShader, type SimplexNoiseUniforms } from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { note } from '../../shared/panel.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const colors = ['#4449cf', '#ffd1e0', '#f94446', '#ffd36b', '#ffffff'];

  const shader = new ShaderMount(
    stage.box, // parent: the canvas is created inside it and follows its size
    simplexNoiseFragmentShader, // any of the package's fragment shaders (a GLSL string)
    {
      u_colors: colors.map(getShaderColorFromString),
      u_colorsCount: colors.length,
      u_stepsPerColor: 2,
      u_softness: 0,
      ...patternSizing({ scale: 0.6 }),
    } satisfies SimplexNoiseUniforms, // every uniform the shader declares
    undefined, // WebGL context attributes
    0.5, // speed: 0 stops the loop, negative plays backwards
    0, // frame: the start time in ms
    stage.minPixelRatio, // render at least this many pixels per CSS pixel (default 2)
    stage.maxPixelCount, // never more pixels than this (default 1920 × 1080 × 4)
  );
  stage.own(shader);

  note(stage.panel, `The parent now carries data-paper-shader and a paperShaderMount property; the canvas is ${shader.canvasElement.width}×${shader.canvasElement.height} device pixels for a ${stage.box.clientWidth}×${stage.box.clientHeight} CSS box.`);
  return () => stage.dispose();
};

export default mount;
