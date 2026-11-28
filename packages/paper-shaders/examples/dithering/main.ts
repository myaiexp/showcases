// Dithering: its 6 presets and every parameter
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
import { colour, heading, presets, select, slider } from '../../shared/panel.ts';

// The presets the React package ships (ditheringPresets): each prop of the wrapper, plus its sizing.
const PRESETS: (Look & { name: string })[] = [
  {
    name: 'Default',
    speed: 1,
    sizing: patternSizing({ scale: 0.6 }),
    colorBack: '#000000',
    colorFront: '#00b2ff',
    shape: 'sphere',
    type: '4x4',
    size: 2,
  },
  {
    name: 'Warp',
    speed: 1,
    sizing: objectSizing(),
    colorBack: '#301c2a',
    colorFront: '#56ae6c',
    shape: 'warp',
    type: '4x4',
    size: 2.5,
  },
  {
    name: 'Sine Wave',
    speed: 1,
    sizing: patternSizing({ scale: 1.2 }),
    colorBack: '#730d54',
    colorFront: '#00becc',
    shape: 'wave',
    type: '4x4',
    size: 11,
  },
  {
    name: 'Ripple',
    speed: 1,
    sizing: objectSizing(),
    colorBack: '#603520',
    colorFront: '#c67953',
    shape: 'ripple',
    type: '2x2',
    size: 3,
  },
  {
    name: 'Bugs',
    speed: 1,
    sizing: patternSizing(),
    colorBack: '#000000',
    colorFront: '#008000',
    shape: 'dots',
    type: 'random',
    size: 9,
  },
  {
    name: 'Swirl',
    speed: 1,
    sizing: objectSizing(),
    colorBack: '#00000000',
    colorFront: '#47a8e1',
    shape: 'swirl',
    type: '8x8',
    size: 2,
  },
];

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

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx);
  const first = PRESETS[0]!;
  const look: Look = { ...first };

  // ShaderMount(parent, fragmentShader, uniforms, webGlContextAttributes, speed, frame, minPixelRatio, maxPixelCount)
  const shader = stage.own(
    new ShaderMount(
      stage.box,
      ditheringFragmentShader,
      uniformsOf(first),
      undefined,
      first.speed,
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
    shader.setSpeed(p.speed);
    rows.colorBack.set(p.colorBack);
    rows.colorFront.set(p.colorFront);
    rows.shape.set(p.shape);
    rows.type.set(p.type);
    rows.size.set(p.size);
    rows.scale.set(p.sizing.u_scale);
    rows.rotation.set(p.sizing.u_rotation);
    rows.speed.set(p.speed);
  });

  heading(stage.panel, 'Parameters');
  const rows = {
    colorBack: colour(stage.panel, 'colorBack', first.colorBack, edit('colorBack')),
    colorFront: colour(stage.panel, 'colorFront', first.colorFront, edit('colorFront')),
    shape: select(stage.panel, 'shape', Object.keys(DitheringShapes) as Look['shape'][], first.shape, edit('shape')),
    type: select(stage.panel, 'type', Object.keys(DitheringTypes) as Look['type'][], first.type, edit('type')),
    size: slider(stage.panel, 'size', { min: 1, max: 20, step: 0.5, value: first.size }, edit('size')),
    scale: slider(stage.panel, 'scale', { min: 0.01, max: 6, value: first.sizing.u_scale }, (v) => {
      look.sizing = { ...look.sizing, u_scale: v };
      shader.setUniforms({ u_scale: v });
    }),
    rotation: slider(stage.panel, 'rotation', { min: 0, max: 360, step: 1, value: first.sizing.u_rotation }, (v) => {
      look.sizing = { ...look.sizing, u_rotation: v };
      shader.setUniforms({ u_rotation: v });
    }),
    speed: slider(stage.panel, 'speed', { min: -2, max: 3, value: first.speed }, (v) => {
      look.speed = v;
      shader.setSpeed(v);
    }),
  };

  // A card has no buttons: it steps through the presets on its own.
  if (stage.preview) {
    let i = 0;
    stage.every(3500, () => show((i = (i + 1) % PRESETS.length)));
  }
  return () => stage.dispose();
};

export default mount;
