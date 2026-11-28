// Dot Orbit: steps per colour - 4 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  dotOrbitFragmentShader,
  getShaderNoiseTexture,
  type DotOrbitUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';
import { loadImage } from '../../shared/images.ts';

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colors: string[];
  colorBack: string;
  stepsPerColor: number;
  size: number;
  sizeRange: number;
  spreading: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colors: p.colors.map(getShaderColorFromString),
    u_colorsCount: p.colors.length,
    u_size: p.size,
    u_sizeRange: p.sizeRange,
    u_spreading: p.spreading,
    u_stepsPerColor: p.stepsPerColor,
    ...p.sizing,
  }) satisfies Omit<DotOrbitUniforms, 'u_noiseTexture'>;

const BASE: Look = {
  speed: 1.5,
  sizing: patternSizing(),
  colorBack: '#000000',
  colors: ['#ffc96b', '#ff6200', '#ff2f00', '#421100', '#1a0000'],
  stepsPerColor: 4,
  size: 1,
  sizeRange: 0,
  spreading: 1,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'steps 1', over: { stepsPerColor: 1 } },
  { label: 'steps 2', over: { stepsPerColor: 2 } },
  { label: 'steps 3', over: { stepsPerColor: 3 } },
  { label: 'steps 4', over: {} },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 3];

const mount: Mount = async (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'stepsPerColor = 1, 2, 3, 4 (1 to 4)',
  });
  const noise = await loadImage(getShaderNoiseTexture()!.src);
  if (ctx.signal.aborted) {
    stage.dispose();
    return () => {};
  }

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        dotOrbitFragmentShader,
        { ...uniformsOf(look), u_noiseTexture: noise },
        undefined,
        look.speed,
        0,
        stage.minPixelRatio,
        stage.maxPixelCount,
      ),
    ),
  );
  return () => stage.dispose();
};

export default mount;
