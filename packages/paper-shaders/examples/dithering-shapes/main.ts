// Dithering: shapes - 7 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  ditheringFragmentShader,
  DitheringShapes,
  DitheringTypes,
  type DitheringUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { objectSizing, patternSizing } from '../../shared/sizing.ts';

interface Look {
  speed: number;
  sizing: ShaderSizingUniforms;
  colorBack: string;
  colorFront: string;
  shape: keyof typeof DitheringShapes;
  type: keyof typeof DitheringTypes;
  size: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colorFront: getShaderColorFromString(p.colorFront),
    u_shape: DitheringShapes[p.shape],
    u_type: DitheringTypes[p.type],
    u_pxSize: p.size,
    ...p.sizing,
  }) satisfies DitheringUniforms;

const BASE: Look = {
  speed: 1,
  sizing: patternSizing({ scale: 0.6 }),
  colorBack: '#000000',
  colorFront: '#00b2ff',
  shape: 'sphere',
  type: '4x4',
  size: 2,
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'simplex', over: { shape: 'simplex' } },
  {
    label: 'warp',
    over: { sizing: objectSizing(), colorBack: '#301c2a', colorFront: '#56ae6c', shape: 'warp', size: 2.5 },
  },
  {
    label: 'dots',
    over: { sizing: patternSizing(), colorFront: '#008000', shape: 'dots', type: 'random', size: 9 },
  },
  {
    label: 'wave',
    over: { sizing: patternSizing({ scale: 1.2 }), colorBack: '#730d54', colorFront: '#00becc', shape: 'wave', size: 11 },
  },
  {
    label: 'ripple',
    over: { sizing: objectSizing(), colorBack: '#603520', colorFront: '#c67953', shape: 'ripple', type: '2x2', size: 3 },
  },
  {
    label: 'swirl',
    over: { sizing: objectSizing(), colorBack: '#00000000', colorFront: '#47a8e1', shape: 'swirl', type: '8x8' },
  },
  { label: 'sphere', over: {} },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [1, 3, 5];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'u_shape = DitheringShapes[shape]',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        ditheringFragmentShader,
        uniformsOf(look),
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
