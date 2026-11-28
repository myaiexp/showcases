// Dot Grid: shapes - 4 panes side by side, one thing differs
import {
  ShaderMount,
  getShaderColorFromString,
  dotGridFragmentShader,
  DotGridShapes,
  type DotGridUniforms,
  type ShaderSizingUniforms,
} from '@paper-design/shaders';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { patternSizing } from '../../shared/sizing.ts';

interface Look {
  sizing: ShaderSizingUniforms;
  colorBack: string;
  colorFill: string;
  colorStroke: string;
  shape: keyof typeof DotGridShapes;
  size: number;
  gapX: number;
  gapY: number;
  strokeWidth: number;
  sizeRange: number;
  opacityRange: number;
}

// How the wrapper's props become uniforms: colours through getShaderColorFromString, enums through the maps.
const uniformsOf = (p: Look) =>
  ({
    u_colorBack: getShaderColorFromString(p.colorBack),
    u_colorFill: getShaderColorFromString(p.colorFill),
    u_colorStroke: getShaderColorFromString(p.colorStroke),
    u_dotSize: p.size,
    u_gapX: p.gapX,
    u_gapY: p.gapY,
    u_strokeWidth: p.strokeWidth,
    u_sizeRange: p.sizeRange,
    u_opacityRange: p.opacityRange,
    u_shape: DotGridShapes[p.shape],
    ...p.sizing,
  }) satisfies DotGridUniforms;

const BASE: Look = {
  sizing: patternSizing(),
  colorBack: '#204030',
  colorFill: '#000000',
  colorStroke: '#bd955b',
  size: 9,
  gapX: 32,
  gapY: 32,
  strokeWidth: 1,
  sizeRange: 0,
  opacityRange: 0,
  shape: 'diamond',
};

const VARIANTS: { label: string; over: Partial<Look> }[] = [
  { label: 'circle', over: { shape: 'circle' } },
  { label: 'diamond', over: {} },
  { label: 'square', over: { shape: 'square' } },
  { label: 'triangle', over: { shape: 'triangle' } },
];
// A card shows only these, so it never holds more than three WebGL contexts.
const CARD = [0, 1, 3];

const mount: Mount = (el, ctx) => {
  const variants = ctx.preview ? CARD.map((i) => VARIANTS[i]!) : VARIANTS;
  const stage = createStage(el, ctx, {
    panes: variants.map((v) => v.label),
    hint: 'u_shape = DotGridShapes[shape]',
  });

  // One ShaderMount per pane: the same uniforms, with the variant's own values on top.
  const looks = variants.map((v): Look => ({ ...BASE, ...v.over }));
  const shaders = looks.map((look, i) =>
    stage.own(
      new ShaderMount(
        stage.panes[i]!.box,
        dotGridFragmentShader,
        uniformsOf(look),
        undefined,
        0,
        0,
        stage.minPixelRatio,
        stage.maxPixelCount,
      ),
    ),
  );

  // The picture is still, so a card turns every pane slowly to stay alive.
  if (stage.preview) {
    stage.loop((t) => shaders.forEach((s, i) => s.setUniforms({ u_rotation: looks[i]!.sizing.u_rotation + t * 12 })));
  }
  return () => stage.dispose();
};

export default mount;
