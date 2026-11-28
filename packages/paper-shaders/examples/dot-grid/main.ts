// Dot Grid: its 4 presets and every parameter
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
import { colour, heading, presets, select, slider } from '../../shared/panel.ts';

// The presets the React package ships (dotGridPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    sizing: patternSizing(),
    colorBack: '#000000',
    colorFill: '#ffffff',
    colorStroke: '#ffaa00',
    size: 2,
    gapX: 32,
    gapY: 32,
    strokeWidth: 0,
    sizeRange: 0,
    opacityRange: 0,
    shape: 'circle',
  },
  {
    name: 'Triangles',
    sizing: patternSizing(),
    colorBack: '#ffffff',
    colorFill: '#ffffff',
    colorStroke: '#808080',
    size: 5,
    gapX: 32,
    gapY: 32,
    strokeWidth: 1,
    sizeRange: 0,
    opacityRange: 0,
    shape: 'triangle',
  },
  {
    name: 'Tree line',
    sizing: patternSizing(),
    colorBack: '#f4fce7',
    colorFill: '#052e19',
    colorStroke: '#000000',
    size: 8,
    gapX: 20,
    gapY: 90,
    strokeWidth: 0,
    sizeRange: 1,
    opacityRange: 0.6,
    shape: 'circle',
  },
  {
    name: 'Wallpaper',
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
  },
];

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

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      dotGridFragmentShader,
      uniformsOf(first),
      undefined,
      0,
      0,
      stage.minPixelRatio,
      stage.maxPixelCount,
    ),
  );

  // Every control edits one field of `look` and pushes the whole uniform set again.
  const edit =
    <K extends keyof Look>(key: K) =>
    (value: Look[K]): void => {
      look[key] = value;
      shader.setUniforms(uniformsOf(look));
    };

  heading(stage.panel, 'Presets');
  const show = presets(stage.panel, PRESETS, (p) => {
    Object.assign(look, p);
    shader.setUniforms(uniformsOf(p));
    rows.colorBack.set(p.colorBack);
    rows.colorFill.set(p.colorFill);
    rows.colorStroke.set(p.colorStroke);
    rows.shape.set(p.shape);
    rows.size.set(p.size);
    rows.gapX.set(p.gapX);
    rows.gapY.set(p.gapY);
    rows.strokeWidth.set(p.strokeWidth);
    rows.sizeRange.set(p.sizeRange);
    rows.opacityRange.set(p.opacityRange);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    colorFill: colour(stage.panel, 'colorFill', first.colorFill, edit('colorFill')),
    colorStroke: colour(stage.panel, 'colorStroke', first.colorStroke, edit('colorStroke')),
    shape: select(stage.panel, 'shape', Object.keys(DotGridShapes) as Look['shape'][], first.shape, edit('shape')),
    size: slider(stage.panel, 'size', { min: 1, max: 100, step: 1, value: first.size }, edit('size')),
    gapX: slider(stage.panel, 'gapX', { min: 2, max: 500, step: 1, value: first.gapX }, edit('gapX')),
    gapY: slider(stage.panel, 'gapY', { min: 2, max: 500, step: 1, value: first.gapY }, edit('gapY')),
    strokeWidth: slider(stage.panel, 'strokeWidth', { min: 0, max: 50, step: 1, value: first.strokeWidth }, edit('strokeWidth')),
    sizeRange: slider(stage.panel, 'sizeRange', { min: 0, max: 1, value: first.sizeRange }, edit('sizeRange')),
    opacityRange: slider(stage.panel, 'opacityRange', { min: 0, max: 1, value: first.opacityRange }, edit('opacityRange')),
    scale: slider(stage.panel, 'scale', { min: 0.01, max: 6, value: first.sizing.u_scale }, (v) => {
      look.sizing = { ...look.sizing, u_scale: v };
      shader.setUniforms({ u_scale: v });
    }),
    rotation: slider(stage.panel, 'rotation', { min: 0, max: 360, step: 1, value: first.sizing.u_rotation }, (v) => {
      look.sizing = { ...look.sizing, u_rotation: v };
      shader.setUniforms({ u_rotation: v });
    }),
  };

  // A card has no buttons: it steps through the presets on its own, and turns the still picture so it never looks frozen.
  if (stage.preview) {
    let i = 0;
    stage.every(3500, () => show((i = (i + 1) % PRESETS.length)));
    stage.loop((t) => shader.setUniforms({ u_rotation: look.sizing.u_rotation + t * 12 }));
  }
  return () => stage.dispose();
};

export default mount;
